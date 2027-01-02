#!/usr/bin/env python3
"""Cloud automation for @Dipeshkyd YouTube -> Zero-Skip MD Notes + GitHub + Telegram.

Runs in GitHub Actions (schedule: daily 9:00 PM IST / 15:30 UTC, or workflow_dispatch).
Zero local machine dependency: detects new uploads via RSS (with yt-dlp fallback),
compares against Dipeshkyd/README.md, extracts transcript + screenshots + GitHub repo info,
generates Devanagari-Hindi + English-tech .md guides via Gemini API, commits guides,
and delivers self-contained .md files to Telegram.
"""

from __future__ import annotations

import base64
import json
import mimetypes
import os
import re
import subprocess
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import uuid
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CHANNEL_ID = os.environ.get("YT_CHANNEL_ID", "UCyf1KP1w4XVNKHAGmeEhx1w").strip()
CHANNEL_HANDLE = "@Dipeshkyd"
CHANNEL_URL = "https://www.youtube.com/@Dipeshkyd"
AUTO_DETECT_AFTER = "2026-12-20"

REPO = os.environ.get("GITHUB_REPOSITORY", "Satyenderparihar/projects-manager").strip()
BRANCH = "main"
NOTES_ROOT = Path("video-link-to-notes/video-link-to-notes-everything-notes")
DIPESH_DIR = NOTES_ROOT / "05_Earning_Creator_Channels" / "Dipeshkyd"
DIPESH_RESOURCE_HUB_NAME = "01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools"
DIPESH_NOTES_SUBDIR = "02_dipeshkyd_video_notes"
DIPESH_NOTES_DIR = DIPESH_DIR / DIPESH_NOTES_SUBDIR
SKILL_PATH = Path("video-link-to-notes/video-link-to-notes-everything-skill/SKILL.md")

TG_BOT_TOKEN = os.environ.get("TG_BOT_TOKEN", "").strip()
TG_CHAT_ID = os.environ.get("TG_CHAT_ID", "762020493").strip()
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()


def log(msg: str) -> None:
    print(f"[{datetime.now(timezone.utc).strftime('%H:%M:%S UTC')}] {msg}", flush=True)


def set_github_output(name: str, value: str) -> None:
    out_file = os.environ.get("GITHUB_OUTPUT", "").strip()
    if out_file:
        with open(out_file, "a", encoding="utf-8") as f:
            f.write(f"{name}={value}\n")


def tg_send_message(text: str) -> None:
    if not TG_BOT_TOKEN or not TG_CHAT_ID:
        log("Telegram credentials not set; skipping message.")
        return
    url = f"https://api.telegram.org/bot{TG_BOT_TOKEN}/sendMessage"
    payload = json.dumps({
        "chat_id": TG_CHAT_ID,
        "text": text[:4000],
        "disable_web_page_preview": True,
    }).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            resp.read()
    except Exception as e:
        log(f"Telegram sendMessage warning: {e}")


def tg_send_document(file_path: Path, caption: str) -> None:
    if not TG_BOT_TOKEN or not TG_CHAT_ID:
        log("Telegram credentials not set; skipping document upload.")
        return
    boundary = f"----GHActionsBoundary{uuid.uuid4().hex}"
    body = bytearray()
    for k, v in (("chat_id", TG_CHAT_ID), ("caption", caption[:1000])):
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8"))
        body.extend(v.encode("utf-8"))
        body.extend(b"\r\n")
    mime_type = mimetypes.guess_type(str(file_path))[0] or "text/markdown"
    body.extend(f"--{boundary}\r\n".encode("utf-8"))
    body.extend(f'Content-Disposition: form-data; name="document"; filename="{file_path.name}"\r\n'.encode("utf-8"))
    body.extend(f"Content-Type: {mime_type}\r\n\r\n".encode("utf-8"))
    body.extend(file_path.read_bytes())
    body.extend(b"\r\n")
    body.extend(f"--{boundary}--\r\n".encode("utf-8"))
    url = f"https://api.telegram.org/bot{TG_BOT_TOKEN}/sendDocument"
    req = urllib.request.Request(url, data=bytes(body), headers={"Content-Type": f"multipart/form-data; boundary={boundary}"}, method="POST")
    with urllib.request.urlopen(req, timeout=120) as resp:
        resp.read()


def fetch_channel_entries() -> list[dict[str, str]]:
    """Fetch chronological channel entries via YouTube RSS with yt-dlp fallback."""
    feed_url = f"https://www.youtube.com/feeds/videos.xml?channel_id={urllib.parse.quote(CHANNEL_ID)}"
    try:
        req = urllib.request.Request(feed_url, headers={"User-Agent": "Mozilla/5.0 (compatible; ProjectsManagerBot/1.0)"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            root = ET.fromstring(resp.read())
        ns = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
        entries: list[dict[str, str]] = []
        for ent in root.findall("atom:entry", ns):
            vid = (ent.findtext("yt:videoId", "", ns) or "").strip()
            if not vid:
                continue
            title = (ent.findtext("atom:title", "", ns) or f"Video {vid}").strip()
            pub_raw = (ent.findtext("atom:published", "", ns) or "").strip()
            entries.append({
                "video_id": vid,
                "title": title,
                "published": pub_raw[:10] if len(pub_raw) >= 10 else "",
                "url": f"https://youtu.be/{vid}",
            })
        entries.reverse()
        log(f"Fetched {len(entries)} entries via YouTube RSS.")
        return entries
    except Exception as rss_err:
        log(f"RSS failed ({rss_err}); falling back to yt-dlp playlist scan...")
        r = subprocess.run(
            ["yt-dlp", "--flat-playlist", "--playlist-end", "15", "--dump-single-json", f"{CHANNEL_URL}/videos"],
            capture_output=True, text=True, timeout=60
        )
        if r.returncode != 0:
            raise RuntimeError(f"yt-dlp channel scan failed: {r.stderr[:400]}")
        data = json.loads(r.stdout)
        entries = []
        for it in reversed(data.get("entries") or []):
            vid = (it.get("id") or "").strip()
            if not vid:
                continue
            raw_d = str(it.get("upload_date") or "")
            pub = f"{raw_d[:4]}-{raw_d[4:6]}-{raw_d[6:8]}" if len(raw_d) == 8 else ""
            entries.append({
                "video_id": vid,
                "title": (it.get("title") or f"Video {vid}").strip(),
                "published": pub,
                "url": f"https://youtu.be/{vid}",
            })
        log(f"Fetched {len(entries)} entries via yt-dlp fallback.")
        return entries


def existing_dipeshkyd_video_ids() -> set[str]:
    ids: set[str] = set()
    readme = DIPESH_DIR / "README.md"
    if readme.exists():
        txt = readme.read_text(encoding="utf-8", errors="ignore")
        ids.update(re.findall(r"(?:youtu\.be/|youtube\.com/(?:watch\?v=|shorts/))([A-Za-z0-9_-]{11})", txt))
    for md in DIPESH_DIR.rglob("*.md"):
        if md.name == "README.md" or DIPESH_RESOURCE_HUB_NAME in md.parts:
            continue
        txt = md.read_text(encoding="utf-8", errors="ignore")[:4000]
        ids.update(re.findall(r"(?:youtu\.be/|youtube\.com/(?:watch\?v=|shorts/))([A-Za-z0-9_-]{11})", txt))
    return ids


def slugify_title(title: str, video_id: str) -> str:
    clean = re.sub(r"[^a-z0-9]+", "_", title.lower()).strip("_")
    words = [w for w in clean.split("_") if w]
    short = "_".join(words[:7]) or f"dipeshkyd_{video_id.lower()}"
    if not short.endswith("_guide"):
        short = f"{short}_guide"
    return short[:64].rstrip("_")


def fetch_transcript_lines(video_id: str) -> list[str]:
    try:
        from youtube_transcript_api import YouTubeTranscriptApi
        api = YouTubeTranscriptApi()
        fetched = None
        for langs in (["hi", "en"], ["en"], ["hi"]):
            try:
                fetched = api.fetch(video_id, languages=langs)
                break
            except Exception:
                pass
        if fetched is None:
            tlist = api.list(video_id)
            fetched = next(iter(tlist)).fetch()
        lines: list[str] = []
        for item in fetched:
            st = getattr(item, "start", None) if not isinstance(item, dict) else item.get("start", 0)
            txt = getattr(item, "text", None) if not isinstance(item, dict) else item.get("text", "")
            mm, ss = divmod(int(float(st or 0)), 60)
            lines.append(f"[{mm:02d}:{ss:02d}] {str(txt).strip()}")
        if lines:
            return lines
    except Exception as e:
        log(f"youtube_transcript_api fallback for {video_id}: {e}")

    # Fallback: yt-dlp auto-subtitles (.vtt)
    with tempfile.TemporaryDirectory() as tmpd:
        sub_tmpl = str(Path(tmpd) / "sub")
        subprocess.run(
            [
                "yt-dlp",
                "--write-auto-sub",
                "--write-sub",
                "--sub-lang", "hi,en",
                "--skip-download",
                "--sleep-requests", "2",
                "-o", sub_tmpl,
                f"https://youtu.be/{video_id}",
            ],
            capture_output=True, text=True, timeout=60,
        )
        vtts = sorted(Path(tmpd).glob("*.vtt"))
        if vtts:
            raw_vtt = vtts[0].read_text(encoding="utf-8", errors="ignore")
            out: list[str] = []
            cur_ts = "00:00"
            seen_txt: set[str] = set()
            for ln in raw_vtt.splitlines():
                m_ts = re.match(r"^(?:\d{2}:)?(\d{2}:\d{2})\.\d{3}\s*-->", ln.strip())
                if m_ts:
                    cur_ts = m_ts.group(1)
                    continue
                if not ln.strip() or ln.startswith(("WEBVTT", "Kind:", "Language:")):
                    continue
                clean = re.sub(r"<[^>]+>", "", ln).strip()
                if clean and clean not in seen_txt:
                    seen_txt.add(clean)
                    out.append(f"[{cur_ts}] {clean}")
            if out:
                return out
    return ["[00:00] Transcript unavailable via API/VTT — refer to screenshots & description."]


def extract_screenshots(video_url: str, duration: int, chapters: list[dict[str, Any]], shot_dir: Path) -> list[Path]:
    shot_dir.mkdir(parents=True, exist_ok=True)
    timestamps: list[tuple[int, str]] = []
    if chapters:
        for i, ch in enumerate(chapters[:12], 1):
            st = int(ch.get("start_time") or 0)
            et = int(ch.get("end_time") or duration or st + 10)
            pick = min(max(st + 6, (st + et) // 2), max(1, duration - 3))
            lbl = re.sub(r"[^a-z0-9]+", "_", str(ch.get("title") or f"step_{i}").lower()).strip("_")[:28]
            timestamps.append((pick, f"scene_{i:02d}_{lbl}"))
    else:
        count = min(10, max(5, duration // 45)) if duration else 6
        step = max(10, (duration or 120) // (count + 1))
        for i in range(1, count + 1):
            timestamps.append((min(i * step, max(1, (duration or 120) - 3)), f"scene_{i:02d}_frame"))

    with tempfile.TemporaryDirectory() as tmpd:
        vid_file = Path(tmpd) / "video.mp4"
        r = subprocess.run(
            ["yt-dlp", "--extractor-args", "youtube:player_client=android_vr,tv,web", "-f", "bestvideo[height<=1080][ext=mp4]/best[height<=1080]", "-o", str(vid_file), "--force-overwrites", video_url],
            capture_output=True, text=True, timeout=180,
        )
        if r.returncode != 0 or not vid_file.exists():
            log(f"yt-dlp download failed ({r.returncode}); trying fallback best format...")
            r2 = subprocess.run(
                ["yt-dlp", "--extractor-args", "youtube:player_client=android,web", "-f", "best[height<=1080]/best", "-o", str(vid_file), "--force-overwrites", video_url],
                capture_output=True, text=True, timeout=180,
            )
            if r2.returncode != 0 or not vid_file.exists():
                log(f"yt-dlp video stream unavailable on runner ({r2.stderr[-400:]}); downloading thumbnail fallback...")
                vid_m = re.search(r"([A-Za-z0-9_-]{11})$", video_url)
                vid_id = vid_m.group(1) if vid_m else ""
                if vid_id:
                    for idx_t, name_t in enumerate(("maxresdefault.jpg", "sddefault.jpg", "hqdefault.jpg"), 1):
                        tu = f"https://i.ytimg.com/vi/{vid_id}/{name_t}"
                        out_p = shot_dir / f"scene_{idx_t:02d}_thumb.jpg"
                        try:
                            urllib.request.urlretrieve(tu, out_p)
                            if out_p.exists() and out_p.stat().st_size > 4000:
                                return [out_p]
                        except Exception:
                            pass
                return []

        def _grab(item: tuple[int, str]) -> Path | None:
            ts, slug = item
            out_png = shot_dir / f"{slug}.png"
            rr = subprocess.run(["ffmpeg", "-ss", str(ts), "-i", str(vid_file), "-frames:v", "1", str(out_png), "-y"], capture_output=True, text=True, timeout=45)
            return out_png if rr.returncode == 0 and out_png.exists() and out_png.stat().st_size > 2000 else None

        with ThreadPoolExecutor(max_workers=4) as ex:
            results = [p for p in ex.map(_grab, timestamps) if p is not None]
    return results


def verify_github_repos(description: str) -> str:
    repos = sorted(set(re.findall(r"https?://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:[/?#\s.]|$)", description)))
    notes: list[str] = []
    for full_name in repos[:5]:
        try:
            req = urllib.request.Request(f"https://api.github.com/repos/{full_name}", headers={"User-Agent": "ProjectsManagerBot"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                d = json.loads(resp.read().decode())
            lic = (d.get("license") or {}).get("spdx_id") or "N/A"
            notes.append(f"- `{full_name}`: {d.get('stargazers_count', 0)} stars, license `{lic}` — {d.get('description') or ''}")
        except Exception:
            pass
    return "\n".join(notes)


def extract_external_github_repos(text: str) -> list[str]:
    skip_owners = {"satyenderparihar", "topics", "features", "sponsors", "apps", "orgs", "settings", "marketplace"}
    repos: list[str] = []
    seen: set[str] = set()
    for m in re.finditer(r"https?://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?(?=[/?#\s),!?;:\]`'\"<>]|$)", text or "", re.I):
        o, r = m.group(1), m.group(2).rstrip(".,")
        if r.lower().endswith(".git"):
            r = r[:-4]
        if not r or o.lower() in skip_owners:
            continue
        slug = f"{o}/{r}"
        if slug.lower() not in seen:
            seen.add(slug.lower())
            repos.append(slug)
    return repos


def archive_external_repos(repos: list[str]) -> None:
    archive_repo = os.environ.get("GITHUB_ARCHIVE_REPO", "Satyenderparihar/all-repos").strip()
    if not repos or not archive_repo:
        return
    for owner_repo in repos:
        try:
            subprocess.run(
                ["gh", "workflow", "run", "archive-external-repo.yml", "--repo", archive_repo, "-f", f"repo_url=https://github.com/{owner_repo}.git"],
                capture_output=True, text=True, timeout=20,
            )
        except Exception as e:
            log(f"Archive dispatch skipped ({owner_repo}): {e}")


def generate_guide_with_gemini(
    info: dict[str, Any],
    transcript_text: str,
    shot_files: list[Path],
    slug: str,
    gh_info: str,
) -> str:
    skill_text = SKILL_PATH.read_text(encoding="utf-8", errors="ignore") if SKILL_PATH.exists() else ""
    raw_base = f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/{DIPESH_DIR.as_posix()}/{DIPESH_NOTES_SUBDIR}/{slug}/screenshots"
    shot_list = "\n".join(f"- `![{p.stem}]({raw_base}/{p.name})`" for p in shot_files)

    raw_date = str(info.get("upload_date") or "")
    upload_iso = f"{raw_date[:4]}-{raw_date[4:6]}-{raw_date[6:8]}" if len(raw_date) == 8 else datetime.now(timezone.utc).strftime("%Y-%m-%d")
    vid = info.get("id", "")

    prompt = f"""Follow these SKILL.md rules strictly to produce a gold-standard, zero-skip Markdown guide in clear Devanagari Hindi (keeping technical terms, tool names, commands, URLs, and symbols in English):

=== SKILL.md ===
{skill_text[:4500]}

=== VIDEO METADATA ===
- Title: {info.get('title')}
- Channel: Dipeshkyd (`@Dipeshkyd`, https://www.youtube.com/@Dipeshkyd)
- Upload Date: `{upload_iso}`
- Duration: `{info.get('duration_string')}`
- Resolution: `{info.get('width')}x{info.get('height')}`
- Source URL: https://youtu.be/{vid}
- Full Transcript file link: `[full_transcript.txt](full_transcript.txt)`

=== CHAPTERS ===
{json.dumps(info.get('chapters') or [], ensure_ascii=False)}

=== DESCRIPTION ===
{info.get('description') or ''}

=== VERIFIED GITHUB REPOS ===
{gh_info or 'None found'}

=== SCREENSHOT MARKDOWN URLS TO EMBED INLINE IN STEPS ===
{shot_list}

=== FULL TRANSCRIPT ===
{transcript_text[:28000]}

IMPORTANT OUTPUT RULES:
1. Return ONLY valid Markdown (no outer ```markdown fence).
2. Include top metadata table with Channel `[Dipeshkyd](https://www.youtube.com/@Dipeshkyd) (`@Dipeshkyd`)`, Upload Date `{upload_iso}`, Source URL, Duration, Resolution, and `full_transcript.txt`.
3. Include: ⚡ 1-Minute Quick Summary (TL;DR), ⏱️ Timestamp Index with `?t=` links, 🧰 Overview & Tools Table + Mermaid `flowchart LR` diagram, 📖 Step-by-Step Guide (embedding ALL screenshot URLs above inline at matching steps + explaining spoken content & on-screen steps in clear Devanagari Hindi with technical words in English), ⌨️ Quick Command/Prompt Cheat Sheet, 📋 Actionable Setup Checklist, ⚠️ Common Mistakes & Pro Tips, 🔑 Glossary, ❓ FAQ, and 💰 Cost Breakdown table.
"""

    parts: list[dict[str, Any]] = [{"text": prompt}]
    # Attach up to 6 evenly spaced screenshots so Gemini sees exact UI/commands on screen
    if shot_files:
        step = max(1, len(shot_files) // 6)
        for p in shot_files[::step][:6]:
            if p.stat().st_size < 1_500_000:
                parts.append({
                    "inline_data": {
                        "mime_type": "image/jpeg" if p.suffix.lower() in (".jpg", ".jpeg") else "image/png",
                        "data": base64.b64encode(p.read_bytes()).decode("ascii"),
                    }
                })

    body = json.dumps({
        "contents": [{"parts": parts}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 8192},
    }).encode("utf-8")

    last_err = ""
    for model in ("gemini-3.8-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-3-flash-preview"):
        api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={urllib.parse.quote(GEMINI_API_KEY)}"
        req = urllib.request.Request(api_url, data=body, headers={"Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            cands = data.get("candidates") or []
            if cands:
                txt = "".join(pt.get("text", "") for pt in (cands[0].get("content") or {}).get("parts") or []).strip()
                txt = re.sub(r"^```(?:markdown|md)?\s*\n", "", txt)
                txt = re.sub(r"\n```\s*$", "", txt).strip()
                if txt:
                    log(f"Generated guide via {model} ({len(txt)} chars).")
                    return txt + "\n"
        except Exception as e:
            last_err = f"{model}: {e}"
            log(f"Gemini call failed for {model}: {e}")
    raise RuntimeError(f"All Gemini models failed: {last_err}")


def main() -> int:
    if not DIPESH_DIR.exists():
        raise RuntimeError(f"Missing directory: {DIPESH_DIR}")

    entries = fetch_channel_entries()
    known_ids = existing_dipeshkyd_video_ids()
    new_entries = [
        e for e in entries
        if e["video_id"] not in known_ids and (not e.get("published") or e["published"] >= AUTO_DETECT_AFTER)
    ]

    if not new_entries:
        log(f"No new @Dipeshkyd uploads found (checked {len(entries)} entries against {len(known_ids)} existing IDs).")
        set_github_output("published", "false")
        return 0

    log(f"Found {len(new_entries)} new upload(s): {[e['video_id'] for e in new_entries]}")

    if not GEMINI_API_KEY:
        msg_lines = ["🔔 *New @Dipeshkyd Upload Detected!*\n"]
        for e in new_entries:
            msg_lines.append(f"• {e['title']} ({e['published']})\n  🔗 {e['url']}")
        msg_lines.append(
            "\n⚠️ GitHub Repo Secret `GEMINI_API_KEY` abhi set nahi hai (`Satyenderparihar/projects-manager`). "
            "Google AI Studio se free key add karte hi auto-notes + GitHub + Telegram delivery bina phone/PC ke chalne lagegi!"
        )
        tg_send_message("\n".join(msg_lines))
        set_github_output("published", "false")
        return 0

    published_any = False
    for ent in new_entries:
        vid = ent["video_id"]
        vurl = ent["url"]
        log(f"Processing {vid}: {ent['title']}")
        r_meta = subprocess.run(
            ["yt-dlp", "--extractor-args", "youtube:player_client=android_vr,tv,web", "--dump-json", "--no-playlist", vurl],
            capture_output=True, text=True, timeout=60,
        )
        if r_meta.returncode == 0 and r_meta.stdout.strip():
            info = json.loads(r_meta.stdout.splitlines()[0])
        else:
            log(f"yt-dlp full metadata warning for {vid}: {r_meta.stderr[-600:]}; using YouTube watch HTML fallback")
            info = {
                "id": vid,
                "title": ent.get("title") or f"Dipeshkyd {vid}",
                "upload_date": (ent.get("published") or "").replace("-", ""),
                "duration": 0,
                "duration_string": "—",
                "width": 1920,
                "height": 1080,
                "chapters": [],
                "description": "",
            }
            try:
                req_w = urllib.request.Request(f"https://www.youtube.com/watch?v={vid}", headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9"})
                w_html = urllib.request.urlopen(req_w, timeout=20).read().decode("utf-8", errors="ignore")
                m_pr = re.search(r"ytInitialPlayerResponse\s*=\s*(\{.+?\})\s*;", w_html)
                if m_pr:
                    pr = json.loads(m_pr.group(1))
                    vd = pr.get("videoDetails") or {}
                    mf = (pr.get("microformat") or {}).get("playerMicroformatRenderer") or {}
                    info["title"] = vd.get("title") or info["title"]
                    info["description"] = vd.get("shortDescription") or ""
                    dur_s = int(vd.get("lengthSeconds") or 0)
                    info["duration"] = dur_s
                    if dur_s:
                        mm, ss = divmod(dur_s, 60)
                        info["duration_string"] = f"{mm:02d}:{ss:02d}"
                    pdate = (mf.get("publishDate") or mf.get("uploadDate") or "").replace("-", "")[:8]
                    if len(pdate) == 8:
                        info["upload_date"] = pdate
            except Exception as we:
                log(f"Watch HTML fallback note for {vid}: {we}")

        slug = slugify_title(info.get("title") or ent["title"], vid)
        DIPESH_NOTES_DIR.mkdir(parents=True, exist_ok=True)
        guide_dir = DIPESH_NOTES_DIR / slug
        guide_dir.mkdir(parents=True, exist_ok=True)

        t_lines = fetch_transcript_lines(vid)
        transcript_text = "\n".join(t_lines) + "\n"
        (guide_dir / "full_transcript.txt").write_text(transcript_text, encoding="utf-8")

        shots = extract_screenshots(vurl, int(info.get("duration") or 0), info.get("chapters") or [], guide_dir / "screenshots")
        gh_info = verify_github_repos(info.get("description") or "")
        md_content = generate_guide_with_gemini(info, transcript_text, shots, slug, gh_info)
        ext_repos = extract_external_github_repos(md_content + "\n" + (info.get("description") or ""))
        if ext_repos:
            archive_external_repos(ext_repos)
        md_path = guide_dir / f"{slug}.md"
        md_path.write_text(md_content, encoding="utf-8")

        # Build Telegram self-contained .md copy appending full transcript cleanly
        with tempfile.NamedTemporaryFile("w", suffix=f"_{slug}.md", encoding="utf-8", delete=False) as tf:
            tf_path = Path(tf.name)
            tg_body = md_content.rstrip()
            if "Full Verbatim Transcript" not in tg_body:
                tg_body += (
                    "\n\n---\n\n## 📝 Full Verbatim Transcript\n\n"
                    "<details>\n<summary>Tap to expand complete timestamped transcript</summary>\n\n```text\n"
                    + transcript_text.strip()
                    + "\n```\n\n</details>\n"
                )
            tf.write(tg_body + "\n")
        try:
            rename_path = tf_path.with_name(f"{slug}.md")
            tf_path.rename(rename_path)
            tf_path = rename_path
            blog_url = f"https://satyenderparihar.github.io/projects-manager/{DIPESH_DIR.as_posix()}/{DIPESH_NOTES_SUBDIR}/{slug}/"
            gh_url = f"https://github.com/{REPO}/blob/{BRANCH}/{DIPESH_DIR.as_posix()}/{DIPESH_NOTES_SUBDIR}/{slug}/{slug}.md"
            cap = (
                f"🚀 Genius Trading Wallah · [Cloud Auto-YT @Dipeshkyd]\n"
                f"📄 {slug}.md\n"
                f"Includes: {len(shots)} screenshots + full transcript\n"
                f"▶️ Blog: {blog_url}\n"
                f"📄 GitHub MD: {gh_url}"
            )
            tg_send_document(tf_path, cap)
        finally:
            tf_path.unlink(missing_ok=True)
        published_any = True

    set_github_output("published", "true" if published_any else "false")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
