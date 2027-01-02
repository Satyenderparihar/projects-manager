#!/usr/bin/env python3
"""
Telegram bot bridge for the `video-link-to-notes-everything` skill.

Uses pure Python 3 standard library (no extra pip packages needed for the bot).
Invokes `agy --print` with the exact SKILL.md instructions so Telegram gets
the same comprehensive notes, screenshots, transcript, and .md guide as chat.
"""

from __future__ import annotations

import base64
import html
import json
import mimetypes
import os
import queue
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Optional

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

URL_RE = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)
LOCAL_VIDEO_RE = re.compile(
    r"((?:/sdcard|/storage/emulated/0|/data/[^\s]+)\S*\.(?:mp4|mov|mkv|webm|avi|m4v))",
    re.IGNORECASE,
)


def extract_all_sources(text: str) -> list[tuple[str, str]]:
    """Extract all unique URLs and local video paths in appearance order (no limit)."""
    found: list[tuple[int, str, str]] = []
    seen: set[str] = set()
    for m in URL_RE.finditer(text):
        src = m.group(0).rstrip(".,);]")
        if src and src not in seen:
            seen.add(src)
            found.append((m.start(), src, "url"))
    for m in LOCAL_VIDEO_RE.finditer(text):
        src = m.group(1)
        if src and src not in seen:
            seen.add(src)
            found.append((m.start(), src, "local_file"))
    found.sort(key=lambda x: x[0])
    return [(src, stype) for _, src, stype in found]


def strip_sources_from_text(text: str, sources: list[tuple[str, str]]) -> str:
    """Remove all extracted URLs/paths so leftover text becomes user_note."""
    note = URL_RE.sub(" ", text)
    note = LOCAL_VIDEO_RE.sub(" ", note)
    return re.sub(r"\s+", " ", note).strip()

TELEGRAM_MAX_LEN = 4000
TELEGRAM_MAX_PHOTO_BYTES = 10 * 1024 * 1024
TELEGRAM_MAX_FILE_BYTES = 50 * 1024 * 1024
TELEGRAM_DOWNLOAD_LIMIT_BYTES = 20 * 1024 * 1024


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


load_dotenv(ENV_FILE)

BOT_TOKEN = os.environ.get("BOT_TOKEN", "").strip()
SKILL_PATH = Path(
    os.environ.get(
        "SKILL_PATH",
        "/data/user/0/ai.antigem/files/home/projects/projects-manager/video-link-to-notes/video-link-to-notes-everything-skill/SKILL.md",
    )
)
ALLOWED_USER_IDS = {
    s.strip()
    for s in os.environ.get("ALLOWED_USER_IDS", "").split(",")
    if s.strip()
}
ALLOWED_CHAT_IDS = [
    int(s.strip())
    for s in os.environ.get("ALLOWED_CHAT_IDS", "").split(",")
    if s.strip().lstrip("-").isdigit()
]
YT_WATCH_INTERVAL_SECONDS = max(
    60, int(os.environ.get("YT_WATCH_INTERVAL_SECONDS", "300"))
)
JOB_TIMEOUT_SECONDS = int(os.environ.get("JOB_TIMEOUT_SECONDS", "1800"))
MAX_CONCURRENT_JOBS = max(1, int(os.environ.get("MAX_CONCURRENT_JOBS", "1")))
AGY_MODEL = os.environ.get("AGY_MODEL", "").strip()
OUTPUT_ROOT = Path(os.environ.get("OUTPUT_ROOT", str(BASE_DIR / "output"))).resolve()
MAX_PHOTOS = max(0, int(os.environ.get("MAX_PHOTOS", "0")))
GITHUB_ASSETS_REPO = os.environ.get(
    "GITHUB_ASSETS_REPO", "Satyenderparihar/projects-manager"
).strip()
GITHUB_ASSETS_BRANCH = os.environ.get("GITHUB_ASSETS_BRANCH", "main").strip()
GITHUB_ASSETS_SUBDIR = os.environ.get(
    "GITHUB_ASSETS_SUBDIR", "video-link-to-notes/video-link-to-notes-everything-notes"
).strip().strip("/")
GITHUB_ARCHIVE_REPO = os.environ.get(
    "GITHUB_ARCHIVE_REPO", "Satyenderparihar/all-repos"
).strip()
ASSETS_REPO_DIR = BASE_DIR / ".assets_repo"
_ASSETS_LOCK = threading.Lock()
RETENTION_DAYS = max(1, int(os.environ.get("RETENTION_DAYS", "15")))
TMPDIR = Path(os.environ.get("TMPDIR", str(BASE_DIR / "tmp"))).resolve()

OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
TMPDIR.mkdir(parents=True, exist_ok=True)


def redact(text: str) -> str:
    if BOT_TOKEN:
        return text.replace(BOT_TOKEN, "<REDACTED_TOKEN>")
    return text


def log(msg: str) -> None:
    ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{ts}] {redact(msg)}", flush=True)


class TelegramAPI:
    def __init__(self, token: str) -> None:
        self.token = token
        self.base_url = f"https://api.telegram.org/bot{token}"
        self.file_url = f"https://api.telegram.org/file/bot{token}"

    def call(
        self,
        method: str,
        params: Optional[dict[str, Any]] = None,
        timeout: int = 40,
    ) -> dict[str, Any]:
        url = f"{self.base_url}/{method}"
        data = None
        headers = {}
        if params is not None:
            data = json.dumps(params).encode("utf-8")
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            url,
            data=data,
            headers=headers,
            method="POST" if data else "GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            body = ""
            try:
                body = e.read().decode("utf-8", errors="ignore")
            except Exception:
                pass
            raise RuntimeError(
                f"Telegram HTTP {e.code} on {method}: {redact(body[:400])}"
            ) from None
        except Exception as e:
            raise RuntimeError(
                f"Telegram error on {method}: {redact(str(e))}"
            ) from None

    def upload(
        self,
        method: str,
        fields: dict[str, Any],
        file_field: str,
        file_path: Path,
        timeout: int = 120,
    ) -> dict[str, Any]:
        boundary = f"----AntiGemBoundary{uuid.uuid4().hex}"
        body = bytearray()

        for k, v in fields.items():
            if v is None:
                continue
            body.extend(f"--{boundary}\r\n".encode("utf-8"))
            body.extend(
                f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8")
            )
            body.extend(str(v).encode("utf-8"))
            body.extend(b"\r\n")

        mime_type = (
            mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        )
        filename = file_path.name.replace('"', "_")
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            f'Content-Disposition: form-data; name="{file_field}"; filename="{filename}"\r\n'.encode(
                "utf-8"
            )
        )
        body.extend(f"Content-Type: {mime_type}\r\n\r\n".encode("utf-8"))
        body.extend(file_path.read_bytes())
        body.extend(b"\r\n")
        body.extend(f"--{boundary}--\r\n".encode("utf-8"))

        url = f"{self.base_url}/{method}"
        req = urllib.request.Request(
            url,
            data=bytes(body),
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = ""
            try:
                err_body = e.read().decode("utf-8", errors="ignore")
            except Exception:
                pass
            raise RuntimeError(
                f"Telegram upload HTTP {e.code} on {method}: {redact(err_body[:400])}"
            ) from None
        except Exception as e:
            raise RuntimeError(
                f"Telegram upload error on {method}: {redact(str(e))}"
            ) from None

    def send_chat_action(self, chat_id: int, action: str = "typing") -> None:
        try:
            self.call("sendChatAction", {"chat_id": chat_id, "action": action}, timeout=10)
        except Exception:
            pass

    def send_message(
        self,
        chat_id: int,
        text: str,
        reply_to_message_id: Optional[int] = None,
        parse_mode: Optional[str] = "Markdown",
        disable_web_page_preview: bool = True,
    ) -> Optional[dict[str, Any]]:
        payload: dict[str, Any] = {
            "chat_id": chat_id,
            "text": text,
            "disable_web_page_preview": disable_web_page_preview,
        }
        if reply_to_message_id:
            payload["reply_to_message_id"] = reply_to_message_id
        if parse_mode:
            payload["parse_mode"] = parse_mode
        try:
            return self.call("sendMessage", payload)
        except RuntimeError as e:
            low = str(e).lower()
            if "replied" in low or "reply message" in low:
                payload.pop("reply_to_message_id", None)
                try:
                    return self.call("sendMessage", payload)
                except RuntimeError as e2:
                    if parse_mode and "parse" in str(e2).lower():
                        payload.pop("parse_mode", None)
                        return self.call("sendMessage", payload)
                    raise
            if parse_mode and "parse" in low:
                payload.pop("parse_mode", None)
                return self.call("sendMessage", payload)
            raise

    def edit_message(
        self,
        chat_id: int,
        message_id: int,
        text: str,
        parse_mode: Optional[str] = None,
    ) -> None:
        if not message_id:
            return
        payload: dict[str, Any] = {
            "chat_id": chat_id,
            "message_id": message_id,
            "text": text[:TELEGRAM_MAX_LEN],
            "disable_web_page_preview": True,
        }
        if parse_mode:
            payload["parse_mode"] = parse_mode
        try:
            self.call("editMessageText", payload, timeout=15)
        except RuntimeError as e:
            low = str(e).lower()
            if "not modified" in low:
                return
            if parse_mode and "parse" in low:
                payload.pop("parse_mode", None)
                try:
                    self.call("editMessageText", payload, timeout=15)
                except Exception:
                    pass
            else:
                log(f"editMessageText skipped: {e}")

    def send_long_message(
        self,
        chat_id: int,
        text: str,
        reply_to_message_id: Optional[int] = None,
    ) -> None:
        text = text.strip()
        if not text:
            return
        chunks = split_text_smart(text, 3400)
        for idx, chunk in enumerate(chunks):
            reply_id = reply_to_message_id if idx == 0 else None
            html_chunk = md_to_telegram_html(chunk)
            if len(html_chunk) <= TELEGRAM_MAX_LEN:
                try:
                    self.send_message(
                        chat_id,
                        html_chunk,
                        reply_to_message_id=reply_id,
                        parse_mode="HTML",
                    )
                    continue
                except RuntimeError as e:
                    if "parse" not in str(e).lower() and "entity" not in str(e).lower():
                        raise
                    log(f"HTML parse fallback to plain text: {e}")
            self.send_message(
                chat_id,
                chunk[:TELEGRAM_MAX_LEN],
                reply_to_message_id=reply_id,
                parse_mode=None,
            )

    def send_photo(self, chat_id: int, photo_path: Path, caption: str = "") -> None:
        fields: dict[str, Any] = {"chat_id": chat_id}
        if caption:
            fields["caption"] = caption[:1000]
        self.upload("sendPhoto", fields, "photo", photo_path, timeout=120)

    def send_media_group(
        self,
        chat_id: int,
        items: list[tuple[Path, str]],
        timeout: int = 180,
    ) -> dict[str, Any]:
        """Send 2–10 photos as a single clean Telegram album."""
        if not items:
            return {}
        boundary = f"----AntiGemBoundary{uuid.uuid4().hex}"
        body = bytearray()
        media_spec: list[dict[str, Any]] = []
        for idx, (photo_path, caption) in enumerate(items):
            attach_name = f"photo_{idx}"
            entry: dict[str, Any] = {
                "type": "photo",
                "media": f"attach://{attach_name}",
            }
            if caption:
                entry["caption"] = caption[:1000]
            media_spec.append(entry)

        def add_field(name: str, value: str) -> None:
            body.extend(f"--{boundary}\r\n".encode("utf-8"))
            body.extend(
                f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode("utf-8")
            )
            body.extend(value.encode("utf-8"))
            body.extend(b"\r\n")

        add_field("chat_id", str(chat_id))
        add_field("media", json.dumps(media_spec, ensure_ascii=False))

        for idx, (photo_path, _caption) in enumerate(items):
            attach_name = f"photo_{idx}"
            mime_type = mimetypes.guess_type(str(photo_path))[0] or "image/png"
            filename = photo_path.name.replace('"', "_")
            body.extend(f"--{boundary}\r\n".encode("utf-8"))
            body.extend(
                f'Content-Disposition: form-data; name="{attach_name}"; filename="{filename}"\r\n'.encode(
                    "utf-8"
                )
            )
            body.extend(f"Content-Type: {mime_type}\r\n\r\n".encode("utf-8"))
            body.extend(photo_path.read_bytes())
            body.extend(b"\r\n")

        body.extend(f"--{boundary}--\r\n".encode("utf-8"))
        url = f"{self.base_url}/sendMediaGroup"
        req = urllib.request.Request(
            url,
            data=bytes(body),
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = ""
            try:
                err_body = e.read().decode("utf-8", errors="ignore")
            except Exception:
                pass
            raise RuntimeError(
                f"Telegram upload HTTP {e.code} on sendMediaGroup: {redact(err_body[:400])}"
            ) from None
        except Exception as e:
            raise RuntimeError(
                f"Telegram upload error on sendMediaGroup: {redact(str(e))}"
            ) from None

    def send_document(self, chat_id: int, doc_path: Path, caption: str = "") -> None:
        fields: dict[str, Any] = {"chat_id": chat_id}
        if caption:
            fields["caption"] = caption[:1000]
        self.upload("sendDocument", fields, "document", doc_path, timeout=180)

    def download_file(self, file_id: str, dest: Path) -> Path:
        info = self.call("getFile", {"file_id": file_id}, timeout=30)
        result = info.get("result") or {}
        file_path = result.get("file_path")
        file_size = result.get("file_size") or 0
        if not file_path:
            raise RuntimeError("Telegram did not return a file_path.")
        if file_size > TELEGRAM_DOWNLOAD_LIMIT_BYTES:
            raise RuntimeError(
                f"File size {file_size / (1024 * 1024):.1f} MB > Telegram Bot API 20 MB download limit. "
                "Please share a video link (YouTube/Drive/etc.) instead."
            )
        url = f"{self.file_url}/{file_path}"
        with urllib.request.urlopen(url, timeout=180) as resp:
            dest.write_bytes(resp.read())
        return dest


def split_text_smart(text: str, max_len: int = 3400) -> list[str]:
    """Split Markdown text into chunks without splitting inside fenced code blocks."""
    if len(text) <= max_len:
        return [text]
    blocks = re.split(r"(```[\s\S]*?```)", text)
    chunks: list[str] = []
    cur = ""
    for blk in blocks:
        if not blk:
            continue
        if len(cur) + len(blk) <= max_len:
            cur += blk
            continue
        if cur.strip():
            chunks.append(cur.strip())
            cur = ""
        if len(blk) <= max_len:
            cur = blk
        elif blk.startswith("```") and blk.endswith("```"):
            first_nl = blk.find("\n")
            fence = blk[: first_nl + 1] if first_nl != -1 else "```\n"
            inner = blk[first_nl + 1 : -3] if first_nl != -1 else blk[3:-3]
            inner_limit = max(200, max_len - len(fence) - 8)
            for piece in split_text(inner, inner_limit):
                chunks.append(f"{fence}{piece.rstrip()}\n```")
        else:
            chunks.extend(split_text(blk, max_len))
    if cur.strip():
        chunks.append(cur.strip())
    return chunks


def _format_inline_md(escaped_line: str) -> str:
    """Convert inline Markdown inside already HTML-escaped text to Telegram HTML."""
    # Protect inline code spans first
    code_spans: list[str] = []

    def save_code(m: re.Match[str]) -> str:
        idx = len(code_spans)
        code_spans.append(f"<code>{m.group(1)}</code>")
        return f"\x00CODE{idx}\x00"

    s = re.sub(r"`([^`\n]+)`", save_code, escaped_line)
    # Links: [label](https://...)
    s = re.sub(
        r"\[([^\]]+)\]\((https?://[^\s)]+)\)",
        lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>',
        s,
    )
    # Bold: **text**
    s = re.sub(r"\*\*([^\n*]+?)\*\*", r"<b>\1</b>", s)
    # Restore code spans
    for idx, tag in enumerate(code_spans):
        s = s.replace(f"\x00CODE{idx}\x00", tag)
    return s


def md_to_telegram_html(text: str) -> str:
    """Lightweight Markdown -> Telegram HTML converter (safe escaping + code blocks)."""
    parts = re.split(r"(```[\w+-]*\n[\s\S]*?```|```[\s\S]*?```)", text)
    out: list[str] = []
    for part in parts:
        if not part:
            continue
        if part.startswith("```") and part.endswith("```"):
            inner = part[3:-3]
            if "\n" in inner:
                first, rest = inner.split("\n", 1)
                if re.fullmatch(r"[\w+-]*", first.strip()):
                    inner = rest
            out.append(f"<pre><code>{html.escape(inner.strip())}</code></pre>")
            continue
        lines_out: list[str] = []
        for ln in part.splitlines():
            m_h = re.match(r"^#{1,6}\s+(.*)$", ln)
            if m_h:
                lines_out.append(f"<b>{_format_inline_md(html.escape(m_h.group(1).strip()))}</b>")
            else:
                lines_out.append(_format_inline_md(html.escape(ln)))
        out.append("\n".join(lines_out))
    return "".join(out).strip()


def split_text(text: str, max_len: int = TELEGRAM_MAX_LEN) -> list[str]:
    if len(text) <= max_len:
        return [text]
    chunks: list[str] = []
    remaining = text
    while remaining:
        if len(remaining) <= max_len:
            chunks.append(remaining)
            break
        split_at = remaining.rfind("\n\n", 0, max_len)
        if split_at < max_len // 3:
            split_at = remaining.rfind("\n", 0, max_len)
        if split_at < max_len // 3:
            split_at = remaining.rfind(" ", 0, max_len)
        if split_at <= 0:
            split_at = max_len
        chunks.append(remaining[:split_at].rstrip())
        remaining = remaining[split_at:].lstrip()
    return [c for c in chunks if c]


def check_tool_status() -> dict[str, tuple[bool, str]]:
    status: dict[str, tuple[bool, str]] = {}
    for cmd in ("agy", "yt-dlp", "ffmpeg", "ffprobe", "gh"):
        path = shutil.which(cmd)
        status[cmd] = (bool(path), path or "missing")
    for mod in ("youtube_transcript_api", "speech_recognition", "gdown"):
        try:
            __import__(mod)
            status[mod] = (True, "installed")
        except Exception:
            status[mod] = (False, "missing")
    status["SKILL.md"] = (
        SKILL_PATH.exists(),
        str(SKILL_PATH) if SKILL_PATH.exists() else "missing",
    )
    return status


def format_status_text() -> str:
    st = check_tool_status()
    lines = ["🤖 *Genius Trading Wallah — @videolinktonoteseverything_bot Status*", ""]
    for name, (ok, _detail) in st.items():
        icon = "✅" if ok else "❌"
        lines.append(f"{icon} `{name}` — {'ready' if ok else 'missing'}")

    guides = list_saved_guides()
    lines.append("")
    lines.append(f"📚 Saved guides: *{len(guides)}*")
    lines.append(f"📂 Output folder: `{OUTPUT_ROOT}`")

    missing_ffmpeg = not st["ffmpeg"][0]
    pip_items = []
    if not st["yt-dlp"][0]:
        pip_items.append("yt-dlp")
    if not st["youtube_transcript_api"][0]:
        pip_items.append("youtube-transcript-api")
    if not st["speech_recognition"][0]:
        pip_items.append("SpeechRecognition")
    if missing_ffmpeg or pip_items:
        lines.append("")
        lines.append("⚠️ *Missing tools (install in Termux):*")
        if missing_ffmpeg:
            lines.append("`pkg install ffmpeg`")
        if pip_items:
            lines.append(f"`pip install {' '.join(pip_items)}`")
    return "\n".join(lines)


def list_saved_guides() -> list[Path]:
    guides = [
        p
        for p in OUTPUT_ROOT.rglob("*.md")
        if p.name != "ALL_GUIDES_INDEX.md" and p.is_file()
    ]
    guides.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return guides


def cleanup_old_guides() -> int:
    cutoff = time.time() - (RETENTION_DAYS * 86400)
    removed = 0
    for child in OUTPUT_ROOT.iterdir():
        if child.is_dir() and child.name.startswith("yt_guide_"):
            try:
                if child.stat().st_mtime < cutoff:
                    shutil.rmtree(child, ignore_errors=True)
                    removed += 1
            except Exception:
                pass
    return removed


def build_skill_prompt(
    source: str,
    source_type: str,
    user_note: str,
    run_ts: str,
) -> str:
    if SKILL_PATH.exists():
        skill_text = SKILL_PATH.read_text(encoding="utf-8", errors="ignore")
    else:
        skill_text = (
            "Convert the video into a comprehensive Markdown guide with full transcript, "
            "all links/tools/prompts, crisp screenshots, Mermaid workflow diagram, checklist, "
            "glossary, FAQ, cost breakdown, and clear Devanagari Hindi explanations keeping "
            "technical terms in English."
        )

    extra = f"\nUser extra instruction: {user_note.strip()}\n" if user_note.strip() else ""

    return f"""You are running the `/video-link-to-notes-everything` skill inside a Telegram bot.
Follow EVERY instruction of the skill below with ZERO skips — produce the exact same quality and depth as in chat.

=== SKILL INSTRUCTIONS (SKILL.md) ===
{skill_text}
=== END SKILL INSTRUCTIONS ===

=== EXECUTION CONTEXT ===
- Workspace / Output root: {OUTPUT_ROOT}
- Source type: {source_type}
- Video source: {source}
- Request timestamp: {run_ts}
- TMPDIR: {TMPDIR}
{extra}
=== IMPORTANT EXECUTION RULES (GOLD-STANDARD QUALITY) ===
1. Create the dedicated folder `yt_guide_<VIDEO_ID_OR_SLUG>/` INSIDE `{OUTPUT_ROOT}` (do not save outside `{OUTPUT_ROOT}`).
   - If Source type is `local_file`, read the source video strictly in place (NEVER modify, move, rename, overwrite, or delete the original file). If no platform upload date exists, use the date from filename/mtime (`YYYY-MM-DD`).
2. **Complete Audio + Visual Understanding (Zero-Skip) — OR Google Docs Prompt Link / GitHub Repo Link:**
   - **If Video source is a single GitHub repository link (`https://github.com/<owner>/<repo>` or `.git`)**: Skip `yt-dlp`/`ffmpeg` video download. Inspect the repository via `gh api repos/<owner>/<repo>`, `gh api repos/<owner>/<repo>/readme`, and `gh api repos/<owner>/<repo>/releases/latest` (capturing all install commands, Android `.apk`/desktop release download links, dependencies, features, and official screenshots under `docs/` or `screenshots/`), save full raw docs as `full_repo_docs.txt` alongside `<slug>_guide.md` (category e.g. `Voice_Studio` when audio/voice/VoxCPM/VoiceStudio), and the bot will also archive/clone it into `{GITHUB_ARCHIVE_REPO}`.
   - **If Video source is a Google Docs link (`https://docs.google.com/document/d/<DOC_ID>/...`)**: Skip `yt-dlp`/`ffmpeg` and fetch the full document verbatim via `curl -sL "https://docs.google.com/document/d/<DOC_ID>/export?format=txt"`. Do NOT summarize or omit any prompt/command: include EVERY category and EVERY prompt/command verbatim, add clear Devanagari Hindi step-by-step usage instructions (technical words in English), include a Mermaid workflow diagram, Searchable Tags, Upload Date (today's date in `YYYY-MM-DD`), clickable `Source URL`, and save raw doc text as `full_transcript.txt` (or `full_prompt_doc.txt`) plus `<slug>_guide.md`.
   - For short/medium videos (≤ ~10 min), download the best quality video to `{TMPDIR}` and read it with `read_file` (`VideoOptions`: `ContentLayers=["frames", "audio"]`, appropriate `FPS` like `0.5`) so you catch EVERY spoken sentence AND every on-screen card/command/URL.
   - For YouTube videos (especially > 10 min), fetch subtitles FIRST via `youtube-transcript-api` v1.x (`YouTubeTranscriptApi().fetch(video_id, languages=['hi','en'])`, fallback `get_transcript(...)`) or `yt-dlp --write-auto-sub --write-sub`, capture key chapter/moment screenshots via `ffmpeg`, and inspect EVERY screenshot with `read_file` (do not feed huge >10 min video files into `read_file` VideoOptions).
   - For long videos without subtitles, extract 16kHz mono WAV with `ffmpeg`, split into 45s chunks, and transcribe with `SpeechRecognition`.
3. **Crisp Full-Res Screenshots (1080p–4K):**
   - Capture EVERY key card, slide, step, diagram, code/terminal screen, and summary/cheat-sheet frame right AFTER typing/transition animations finish (never blurry/incomplete mid-animation frames!).
   - Save as lossless PNGs in `{OUTPUT_ROOT}/yt_guide_<VIDEO_ID_OR_SLUG>/screenshots/scene_XX_<short_slug>.png`.
   - Inspect EVERY extracted screenshot with `read_file` to verify sharpness and extract exact on-screen text/URLs/commands.
4. **Live Web & GitHub Repo Verification (Zero Incomplete Commands) + Auto-Archive to `{GITHUB_ARCHIVE_REPO}`:**
   - If the video mentions ANY GitHub repo, CLI, skill, tool, or website — especially when an install command is missing, shortened, or cut off — verify it LIVE using `gh api repos/<owner>/<repo>` (stars, license, description) and fetch its official README install/usage section (or use `search_web` for non-GitHub tools).
   - Clearly note whenever the video's command differs from the latest official README (and include both when helpful).
   - Every external GitHub repo URL found in the guide (`https://github.com/<owner>/<repo>`) is also automatically cloned/archived into `{GITHUB_ARCHIVE_REPO}` so it stays preserved permanently.
5. **Exact `.md` Guide Blueprint (match `10_secret_github_repos_for_claude_guide.md` quality):**
   - Header Metadata (Video Title, Creator/Channel with clickable profile link, Duration, Resolution, Upload Date in `YYYY-MM-DD` format from yt-dlp `upload_date`, clickable Source URL, `full_transcript.txt` link, Difficulty & Setup Time, `#Tags`)
   - `⚡ 1-Minute Quick Summary (TL;DR)` (3–4 punchy bullets)
   - `⏱️ Timestamp Index` (table; for Reels/non-`?t=` platforms link local `#section` anchors + note timestamps)
   - `🧰 Overview & All Tools Table` (with Category, live GitHub Stars/License when applicable, Purpose, Official Links) + **Mermaid Workflow Diagram** (`flowchart LR` / `flowchart TD`)
   - `📖 Step-by-Step Guide` (spoken content verbatim + exact on-screen content + clear Devanagari Hindi explanation keeping technical terms/commands in English + embedded absolute-path screenshots `![desc](/abs/path/scene_XX.png)` + GitHub alert boxes `> [!TIP]`, `> [!IMPORTANT]`, `> [!NOTE]`, `> [!WARNING]`)
   - `⌨️ Quick Command Cheat Sheet` (all copyable prompts/commands cleanly wrapped)
   - `📋 Actionable Setup Checklist` (`- [ ]` checkboxes)
   - `⚠️ Common Mistakes & Pro Tips`
   - `🔑 Key Terms & Glossary`
   - `❓ Frequently Asked Questions (FAQ)` (4–5 practical Q&As)
   - `💰 Prerequisites & Cost Breakdown` table (100% Free vs Paid)
6. Write both `<video_slug>_guide.md` and verbatim timestamped `full_transcript.txt` inside that `yt_guide_*` folder.
7. Update `{OUTPUT_ROOT}/ALL_GUIDES_INDEX.md` with date, platform, title, and clickable `file://` link to the new `.md` guide.
8. Clean up ALL temporary video, audio, and metadata files from `{TMPDIR}` immediately after finishing.
9. If any required tool (`yt-dlp`, `ffmpeg`, etc.) is missing or a step fails, clearly report what failed and still extract everything possible without crashing silently.
   - Do NOT put raw HTML anchor tags like `<a id="..."></a>` before headings (mobile Markdown viewers display them as raw text).
10. In your FINAL reply, keep it super short (just title + `OUTPUT_DIR: <exact absolute path to yt_guide_... folder>`). The Telegram bot sends ONLY the single `.md` file directly — no separate text wall or photo spam.
"""


MD_IMAGE_RE = re.compile(r"!\[([^\]]*)\]\(([^)]+)\)")


def _compress_image_bytes(img_path: Path, max_width: int = 900) -> tuple[bytes, str]:
    """Compress screenshot to crisp JPEG via ffmpeg (fallback: original bytes)."""
    ffmpeg_bin = shutil.which("ffmpeg")
    if ffmpeg_bin:
        tmp_jpg = TMPDIR / f"embed_{uuid.uuid4().hex}.jpg"
        try:
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(img_path),
                    "-vf",
                    f"scale='min({max_width},iw)':-2",
                    "-q:v",
                    "3",
                    "-frames:v",
                    "1",
                    str(tmp_jpg),
                ],
                check=True,
                timeout=30,
            )
            if tmp_jpg.exists() and tmp_jpg.stat().st_size > 0:
                return tmp_jpg.read_bytes(), ".jpg"
        except Exception as e:
            log(f"ffmpeg image compress fallback for {img_path.name}: {e}")
        finally:
            try:
                if tmp_jpg.exists():
                    tmp_jpg.unlink()
            except Exception:
                pass
    ext = img_path.suffix.lower() or ".png"
    return img_path.read_bytes(), ext


def encode_image_for_md(img_path: Path, max_width: int = 900) -> Optional[str]:
    """Compress image to crisp JPEG and return a Base64 data URI (offline fallback)."""
    if not img_path.exists() or not img_path.is_file():
        return None
    try:
        raw, ext = _compress_image_bytes(img_path, max_width=max_width)
        mime = "image/jpeg" if ext in {".jpg", ".jpeg"} else f"image/{ext.lstrip('.') or 'png'}"
        b64 = base64.b64encode(raw).decode("ascii")
        return f"data:{mime};base64,{b64}"
    except Exception as e:
        log(f"Failed encoding image {img_path}: {e}")
        return None


def upload_image_to_github(img_path: Path, guide_slug: str) -> Optional[str]:
    """Upload compressed JPEG screenshot to public GitHub assets repo and return raw HTTPS URL."""
    if not GITHUB_ASSETS_REPO:
        return None
    gh_bin = shutil.which("gh")
    if not gh_bin:
        return None
    try:
        safe_slug = re.sub(r"[^A-Za-z0-9._-]", "_", guide_slug)
        safe_stem = re.sub(r"[^A-Za-z0-9._-]", "_", img_path.stem)
        prefix = _assets_repo_prefix(safe_slug)
        # Prefer .jpg inside screenshots/ for clean organization
        repo_path = f"{prefix}/screenshots/{safe_stem}.jpg"
        raw_url = f"https://raw.githubusercontent.com/{GITHUB_ASSETS_REPO}/{GITHUB_ASSETS_BRANCH}/{repo_path}"

        # Fast path: if already uploaded, reuse existing live URL immediately
        chk = subprocess.run(
            [
                gh_bin,
                "api",
                f"repos/{GITHUB_ASSETS_REPO}/contents/{repo_path}?ref={GITHUB_ASSETS_BRANCH}",
                "--jq",
                ".sha",
            ],
            capture_output=True,
            text=True,
            timeout=20,
        )
        if chk.returncode == 0 and chk.stdout.strip() and "null" not in chk.stdout.strip():
            return raw_url

        raw, ext = _compress_image_bytes(img_path, max_width=900)
        if ext != ".jpg":
            repo_path = f"{prefix}/screenshots/{safe_stem}{ext}"
            raw_url = f"https://raw.githubusercontent.com/{GITHUB_ASSETS_REPO}/{GITHUB_ASSETS_BRANCH}/{repo_path}"
        b64_content = base64.b64encode(raw).decode("ascii")

        payload: dict[str, Any] = {
            "message": f"Add screenshot {repo_path}",
            "content": b64_content,
            "branch": GITHUB_ASSETS_BRANCH,
        }

        put = subprocess.run(
            [
                gh_bin,
                "api",
                "-X",
                "PUT",
                f"repos/{GITHUB_ASSETS_REPO}/contents/{repo_path}",
                "--input",
                "-",
            ],
            input=json.dumps(payload),
            capture_output=True,
            text=True,
            timeout=45,
        )
        if put.returncode == 0:
            return raw_url
        log(f"GitHub upload failed for {repo_path}: {put.stderr[:250]}")
        return None
    except Exception as e:
        log(f"GitHub upload error for {img_path.name}: {e}")
        return None


def publish_md_to_github(md_path: Path, guide_slug: str) -> Optional[str]:
    """Publish the formatted .md guide to GitHub so it always renders 100% with all images & Mermaid."""
    if not GITHUB_ASSETS_REPO:
        return None
    gh_bin = shutil.which("gh")
    if not gh_bin:
        return None
    try:
        safe_slug = re.sub(r"[^A-Za-z0-9._-]", "_", guide_slug)
        safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", md_path.name)
        repo_prefix = _assets_repo_prefix(safe_slug)
        repo_path = f"{repo_prefix}/{safe_name}"
        gh_raw_base = f"https://raw.githubusercontent.com/{GITHUB_ASSETS_REPO}/{GITHUB_ASSETS_BRANCH}/{repo_prefix}/screenshots/"
        gh_md_text = md_path.read_text(encoding="utf-8").replace(f"]({gh_raw_base}", "](screenshots/")
        b64_content = base64.b64encode(gh_md_text.encode("utf-8")).decode("ascii")

        sha: Optional[str] = None
        chk = subprocess.run(
            [
                gh_bin,
                "api",
                f"repos/{GITHUB_ASSETS_REPO}/contents/{repo_path}?ref={GITHUB_ASSETS_BRANCH}",
                "--jq",
                ".sha",
            ],
            capture_output=True,
            text=True,
            timeout=20,
        )
        if chk.returncode == 0 and chk.stdout.strip() and "null" not in chk.stdout.strip():
            sha = chk.stdout.strip()

        payload: dict[str, Any] = {
            "message": f"Publish guide {repo_path}",
            "content": b64_content,
            "branch": GITHUB_ASSETS_BRANCH,
        }
        if sha:
            payload["sha"] = sha

        put = subprocess.run(
            [
                gh_bin,
                "api",
                "-X",
                "PUT",
                f"repos/{GITHUB_ASSETS_REPO}/contents/{repo_path}",
                "--input",
                "-",
            ],
            input=json.dumps(payload),
            capture_output=True,
            text=True,
            timeout=45,
        )
        if put.returncode == 0:
            return f"https://github.com/{GITHUB_ASSETS_REPO}/blob/{GITHUB_ASSETS_BRANCH}/{repo_path}"
        log(f"GitHub MD publish failed for {repo_path}: {put.stderr[:250]}")
        return None
    except Exception as e:
        log(f"GitHub MD publish error for {md_path.name}: {e}")
        return None


def resolve_md_image_url(img_path: Path, topic_slug: str) -> Optional[str]:
    """Return universal https:// GitHub raw URL (preferred), falling back to Base64 data URI."""
    url = upload_image_to_github(img_path, topic_slug)
    if url:
        return url
    return encode_image_for_md(img_path)


def _resolve_md_image_path(raw_target: str, md_dir: Path, guide_dir: Path) -> Optional[Path]:
    target = raw_target.strip().strip("<>").strip()
    if target.startswith(("data:", "http://", "https://")):
        return None
    if target.startswith("file://"):
        target = urllib.parse.unquote(target[7:])
    # Strip optional markdown title: path "title"
    if " " in target and ('"' in target or "'" in target):
        target = target.split(" ", 1)[0]
    p = Path(target)
    if p.exists() and p.is_file():
        return p
    for base in (md_dir, guide_dir, guide_dir / "screenshots"):
        cand = base / p.name if base.name == "screenshots" else base / target
        if cand.exists() and cand.is_file():
            return cand
    return None


def render_progress_bar(pct: int, width: int = 10) -> str:
    pct = max(0, min(100, int(pct)))
    filled = round(pct * width / 100)
    return "█" * filled + "░" * (width - filled)


def format_file_size(num_bytes: int) -> str:
    if num_bytes < 1024 * 1024:
        return f"{num_bytes / 1024:.1f} KB"
    return f"{num_bytes / (1024 * 1024):.2f} MB"


def estimate_job_progress(
    before_dirs: set[str], started_at: float, elapsed: int
) -> tuple[int, str]:
    """Return (percent, stage_label) from real on-disk milestones."""
    active_dir: Optional[Path] = None
    try:
        candidates = [
            p
            for p in OUTPUT_ROOT.iterdir()
            if p.is_dir()
            and p.name.startswith("yt_guide_")
            and (p.name not in before_dirs or p.stat().st_mtime >= started_at - 2)
        ]
        if candidates:
            candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
            active_dir = candidates[0]
    except Exception:
        pass

    if active_dir:
        md_files = [
            p
            for p in active_dir.glob("*.md")
            if p.name != "ALL_GUIDES_INDEX.md" and p.stat().st_size > 1000
        ]
        if md_files:
            return 82, "Markdown guide ready — final polish..."
        tr = active_dir / "full_transcript.txt"
        if tr.exists() and tr.stat().st_size > 100:
            return 68, "Transcript ready — .md guide likh raha hoon..."
        shot_dir = active_dir / "screenshots"
        if shot_dir.exists():
            shots = [
                p
                for p in shot_dir.iterdir()
                if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
                and p.stat().st_size > 1000
            ]
            if shots:
                pct = min(62, 32 + len(shots) * 4)
                return pct, f"{len(shots)} screenshots captured — analyzing..."
        return 26, "Folder ready — screenshots nikaal raha hoon..."

    try:
        has_tmp_media = any(
            p.is_file()
            and p.stat().st_mtime >= started_at - 1
            and p.suffix.lower()
            in {".mp4", ".webm", ".mkv", ".m4a", ".wav", ".json", ".vtt"}
            for p in TMPDIR.iterdir()
        )
        if has_tmp_media:
            return 18, "Video/metadata downloaded — processing..."
    except Exception:
        pass

    pct = min(12, 4 + elapsed // 5)
    return pct, "Fetching video metadata..."


def _ensure_assets_repo() -> Optional[Path]:
    """Keep a tiny shallow local checkout of the GitHub assets repo for 1-commit fast pushes."""
    if not GITHUB_ASSETS_REPO:
        return None
    git_bin = shutil.which("git")
    if not git_bin:
        return None
    repo_url = f"https://github.com/{GITHUB_ASSETS_REPO}.git"
    if not (ASSETS_REPO_DIR / ".git").exists():
        try:
            ASSETS_REPO_DIR.parent.mkdir(parents=True, exist_ok=True)
            res = subprocess.run(
                [git_bin, "clone", "--depth", "1", "-b", GITHUB_ASSETS_BRANCH, repo_url, str(ASSETS_REPO_DIR)],
                capture_output=True,
                text=True,
                timeout=60,
            )
            if res.returncode != 0:
                log(f"Assets repo clone failed: {res.stderr[:250]}")
                return None
        except Exception as e:
            log(f"Assets repo clone error: {e}")
            return None
    else:
        try:
            subprocess.run(
                [git_bin, "pull", "--ff-only", "origin", GITHUB_ASSETS_BRANCH],
                cwd=str(ASSETS_REPO_DIR),
                capture_output=True,
                text=True,
                timeout=30,
            )
        except Exception:
            pass
    return ASSETS_REPO_DIR


def _rebuild_assets_readme(repo_dir: Path) -> None:
    """Auto-generate a clean root README.md index of all published topic guides."""
    rows: list[tuple[str, str, int, str]] = []
    for child in sorted(repo_dir.iterdir()):
        if not child.is_dir() or child.name.startswith("."):
            continue
        md_files = sorted(child.glob("*.md"))
        if not md_files:
            continue
        md = md_files[0]
        img_cnt = sum(
            1
            for p in child.iterdir()
            if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
        )
        title = child.name.replace("_", " ").title()
        try:
            for ln in md.read_text(encoding="utf-8", errors="ignore").splitlines():
                if ln.lstrip().startswith("# "):
                    title = ln.lstrip()[2:].strip()
                    break
        except Exception:
            pass
        link = f"[{md.name}]({child.name}/{md.name})"
        rows.append((child.name, title, img_cnt, link))

    lines = [
        "# 📚 Video Notes Guides — Master Index",
        "",
        "All guides published by `@videolinktonoteseverything_bot` with exact matching topic names on both **Telegram** and **GitHub** (hosted screenshots, Mermaid diagrams, tables, checklists & full transcripts).",
        "",
        "| Topic Folder | Guide Title | Screenshots | Open Guide |",
        "| :--- | :--- | :---: | :--- |",
    ]
    for slug, title, img_cnt, link in rows:
        safe_title = title.replace("|", "\\|")
        lines.append(f"| `{slug}` | {safe_title} | {img_cnt} | {link} |")
    lines.append("")
    (repo_dir / "README.md").write_text("\n".join(lines), encoding="utf-8")


def _gh_api_json(endpoint: str, method: str = "GET", payload: Optional[dict[str, Any]] = None, timeout: int = 60) -> Any:
    gh_bin = shutil.which("gh")
    if not gh_bin:
        raise RuntimeError("gh CLI not found")
    cmd = [gh_bin, "api", "-X", method, endpoint]
    if payload is not None:
        cmd.extend(["--input", "-"])
        p = subprocess.run(
            cmd,
            input=json.dumps(payload),
            capture_output=True,
            text=True,
            timeout=timeout,
        )
    else:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    if p.returncode != 0:
        raise RuntimeError(f"gh api {method} {endpoint} failed: {p.stderr[:300]}")
    return json.loads(p.stdout) if p.stdout.strip() else {}


DEDICATED_CREATORS: dict[str, dict[str, Any]] = {
    "Dipeshkyd": {
        "title": "🎬 Dipeshkyd — AI Automation & Documentary Series",
        "channel_link": "[Dipeshkyd](https://www.youtube.com/@Dipeshkyd)",
        "handle": "`@Dipeshkyd`",
        "keywords": ("dipeshkyd",),
    },
    "Bypass_Earning": {
        "title": "💰 Bypass Earning — Ads & App Automation Series",
        "channel_link": "[Bypass Earning](https://www.youtube.com/@BypassEranig-f3k)",
        "handle": "`@BypassEranig-f3k`",
        "keywords": (
            "bypass earning",
            "bypass_earning",
            "bypasseranig",
            "bypass eranig",
        ),
    },
    "DZ_Automation": {
        "title": "🤖 DZ Automation — AI Video & Documentary Systems",
        "channel_link": "[DZ Automation](https://www.youtube.com/@DZAutomation1)",
        "handle": "`@DZAutomation1`",
        "keywords": (
            "dz automation",
            "dz_automation",
            "dzautomation1",
            "ucidrkvhhnvuuzwwjlin0rsq",
        ),
    },
    "File_Transfer": {
        "title": "📁 File Transfer — Wireless & Auto-Sync Guides",
        "channel_link": "📁 File Transfer",
        "handle": "`Multi-Creator`",
        "keywords": (
            "syncthing",
            "file transfer",
            "file_transfer",
            "localsend",
            "snapdrop",
            "pairdrop",
            "kde connect",
            "kdeconnect",
            "quick share",
            "nearby share",
            "send anywhere",
            "warpinator",
        ),
    },
    "Prompts": {
        "title": "✨ Prompts — AI Video, Image & Flow Command Libraries",
        "channel_link": "✨ Prompt Library",
        "handle": "`Multi-Creator`",
        "keywords": (
            "docs.google.com/document",
            "viral_shop_reveal",
            "flow_video_commands",
            "prompt_pack",
            "prompt_library",
            "prompts_guide",
            "mj_techmind",
        ),
    },
    "Voice_Studio": {
        "title": "🎙️ Voice Studio — Voice Cloning, Dubbing & AI Audio Tools",
        "channel_link": "🎙️ Voice Studio",
        "handle": "`Multi-Creator`",
        "keywords": (
            "voice_studio",
            "voice studio",
            "voicestudio",
            "voicebox",
            "voxcpm",
            "audio_edits",
            "audio edits",
            "voice_cloning",
            "voice cloning",
            "elevenlabs",
            "video_dubbing",
            "audio_edit",
            "tts_voice",
            "voiceover",
        ),
    },
    "Instagram_Automation": {
        "title": "📸 Instagram Automation — LinkDM, Comment-to-DM & Growth Flows",
        "channel_link": "[@gtwdecode](https://www.instagram.com/gtwdecode/)",
        "handle": "`@gtwdecode`",
        "keywords": (
            "linkdm",
            "openreply",
            "manychat",
            "comment-to-dm",
            "comment_to_dm",
            "auto-dm",
            "auto_dm",
            "instagram_automation",
            "instagram automation",
            "instagram dm automation",
            "gtwdecode",
        ),
    },
}


def _detect_creator_dir(topic_slug: str, md_text: str) -> str:
    head = "\n".join(md_text.splitlines()[:45]).lower()
    slug_low = topic_slug.lower()
    for folder_name, cfg in DEDICATED_CREATORS.items():
        if any(kw in slug_low or kw in head for kw in cfg["keywords"]):
            return folder_name
    return ""


def _extract_upload_date(md_text: str) -> tuple[str, str]:
    """Return (sort_iso 'YYYY-MM-DD', display_date 'DD Mon YYYY') from guide header."""
    for ln in md_text.splitlines()[:45]:
        if "upload date" not in ln.lower() and "uploaded" not in ln.lower():
            continue
        clean = ln.replace("`", " ")
        m_iso = re.search(r"\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b", clean)
        if m_iso:
            y, m, d = int(m_iso.group(1)), int(m_iso.group(2)), int(m_iso.group(3))
            try:
                dt = datetime(y, m, d)
                return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
            except ValueError:
                pass
        m_num = re.search(r"\b(20\d{2})(\d{2})(\d{2})\b", clean)
        if m_num:
            y, m, d = int(m_num.group(1)), int(m_num.group(2)), int(m_num.group(3))
            try:
                dt = datetime(y, m, d)
                return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
            except ValueError:
                pass
        m_dmy = re.search(r"\b(\d{1,2})\s+([A-Za-z]{3,9})\s+(20\d{2})\b", clean)
        if m_dmy:
            raw_d = f"{m_dmy.group(1)} {m_dmy.group(2)} {m_dmy.group(3)}"
            for fmt in ("%d %B %Y", "%d %b %Y"):
                try:
                    dt = datetime.strptime(raw_d, fmt)
                    return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
                except ValueError:
                    pass
        m_mdy = re.search(r"\b([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(20\d{2})\b", clean)
        if m_mdy:
            raw_d = f"{m_mdy.group(1)} {m_mdy.group(2)} {m_mdy.group(3)}"
            for fmt in ("%B %d %Y", "%b %d %Y"):
                try:
                    dt = datetime.strptime(raw_d, fmt)
                    return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
                except ValueError:
                    pass
    return "9999-99-99", "—"


CREATOR_NOTES_SUBDIR: dict[str, str] = {
    "Dipeshkyd": "02_dipeshkyd_video_notes",
}
CREATOR_RESOURCE_HUB: dict[str, str] = {
    "Dipeshkyd": "01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools",
}


def _assets_repo_prefix(topic_slug: str, creator_dir: str = "") -> str:
    safe_slug = re.sub(r"[^A-Za-z0-9._-]", "_", topic_slug)
    nsub = CREATOR_NOTES_SUBDIR.get(creator_dir, "") if creator_dir else ""
    parts = [p for p in (GITHUB_ASSETS_SUBDIR, creator_dir, nsub, safe_slug) if p]
    return "/".join(parts)


def _split_channel_and_creator(md_text: str) -> tuple[str, str]:
    """Extract (Channel, Creator) into two separate clean Markdown table cells."""
    raw = ""
    for ln in md_text.splitlines()[:45]:
        m_tbl = re.match(
            r"^\|\s*\*?\*?[^|]*(?:Creator|Channel)[^|]*\*?\*?\s*\|\s*(.+?)\s*\|",
            ln,
            re.I,
        )
        if m_tbl:
            val = m_tbl.group(1).strip()
            if val and val != ":---":
                raw = val
                break
        m_ln = re.match(
            r"^(?:[>-]\s*)+\*?\*?[^:\n]*(?:Creator|Channel)\*?\*?\s*:?\s*\*?\*?\s*:?\s*(.+)$",
            ln.strip(),
            re.I,
        )
        if m_ln:
            val = m_ln.group(1).strip().strip("*").strip()
            if val:
                raw = val
                break

    if not raw:
        return "—", "—"

    # Unescape existing pipes before splitting, then re-escape safely for table cells
    s = raw.replace("\\|", "|").strip()
    channel = s
    creator = "—"

    # Case 1: Entire value is a link: [Name (@handle)](url)
    m_full = re.fullmatch(r"\[([^\]]+)\]\((https?://[^)]+)\)", s)
    if m_full:
        label, url = m_full.group(1).strip(), m_full.group(2).strip()
        m_h = re.search(r"\((@[A-Za-z0-9._-]+)\)", label)
        if m_h:
            handle = m_h.group(1)
            ch_name = re.sub(r"\s*\(@[A-Za-z0-9._-]+\)\s*", "", label).strip() or handle
            channel = f"[{ch_name}]({url})"
            creator = f"`{handle}`"
        else:
            channel = s
            creator = f"`@{url.rstrip('/').split('/')[-1].lstrip('@')}`" if "@" in url or "instagram.com" in url else "—"
    else:
        # Case 2: Name (@handle) or Name ([@handle](url))
        m_paren = re.search(
            r"\(\s*(?:\[(`?@[A-Za-z0-9._-]+`?)\]\((https?://[^)]+)\)|(`?@[A-Za-z0-9._-]+`?))\s*\)",
            s,
        )
        if m_paren:
            if m_paren.group(2):
                h_txt = m_paren.group(1).strip("`")
                creator = f"[`{h_txt}`]({m_paren.group(2)})"
            else:
                h_txt = m_paren.group(3).strip("`")
                creator = f"`{h_txt}`"
            channel = (s[: m_paren.start()] + s[m_paren.end() :]).strip(" -•")
        else:
            # Case 3: @handle (Channel Name)
            m_lead = re.match(r"^(`?@[A-Za-z0-9._-]+`?)\s*\(([^)]+)\)", s)
            if m_lead:
                creator = f"`{m_lead.group(1).strip('`')}`"
                channel = m_lead.group(2).strip().strip("*").strip()
            else:
                m_any = re.search(r"(@[A-Za-z0-9._-]+)", s)
                if m_any:
                    handle = m_any.group(1)
                    creator = f"`{handle}`"
                    m_hurl = re.search(
                        r"\[[^\]]*" + re.escape(handle) + r"[^\]]*\]\((https?://[^)]+)\)",
                        s,
                    )
                    pre_url = m_hurl.group(1) if m_hurl else ""
                    cleaned = re.sub(
                        r"\[[^\]]*" + re.escape(handle) + r"[^\]]*\]\([^)]+\)",
                        "",
                        s,
                    )
                    cleaned = cleaned.replace(handle, "")
                    cleaned = re.sub(
                        r"\*?\([^)]*(?:watermark|instagram\s+reel|youtube\s+short)[^)]*\)\*?",
                        "",
                        cleaned,
                        flags=re.I,
                    )
                    cleaned = re.sub(r"\*+", "", cleaned).strip(" ()`•—-")
                    channel = cleaned or handle.lstrip("@")
                    if pre_url:
                        clean_lbl = (
                            channel.replace("|", "\\|")
                            .replace("[", "\\[")
                            .replace("]", "\\]")
                        )
                        return f"[{clean_lbl}]({pre_url})", creator.replace("|", "\\|")

    channel = (channel or "—").strip().strip("`") if channel.startswith("`") and channel.endswith("`") else (channel or "—").strip()

    # Ensure Channel is ALWAYS a clickable link when URL or handle+platform can be resolved
    if not re.search(r"\[[^\]]+\]\(https?://[^)]+\)", channel):
        ch_url = ""
        # 1) Reuse URL if Creator already had one
        m_cr_url = re.search(r"\((https?://[^)]+)\)", creator)
        if m_cr_url:
            ch_url = m_cr_url.group(1)
            creator = re.sub(r"\[(`?@[A-Za-z0-9._-]+`?)\]\([^)]+\)", r"\1", creator)
        # 2) Otherwise infer directly from @handle + video Source URL platform
        if not ch_url:
            header_text = "\n".join(md_text.splitlines()[:50])
            m_handle = re.search(r"@([A-Za-z0-9._-]+)", creator)
            handle = m_handle.group(1) if m_handle else ""
            if handle:
                low_hdr = header_text.lower()
                if "instagram.com" in low_hdr:
                    ch_url = f"https://www.instagram.com/{handle}/"
                elif "youtube.com" in low_hdr or "youtu.be" in low_hdr:
                    ch_url = f"https://www.youtube.com/@{handle}"
                elif "x.com" in low_hdr or "twitter.com" in low_hdr:
                    ch_url = f"https://x.com/{handle}"
                elif "tiktok.com" in low_hdr:
                    ch_url = f"https://www.tiktok.com/@{handle}"
        # 3) Last resort: scan header for explicit channel profile URL
        if not ch_url:
            header_text = "\n".join(md_text.splitlines()[:60])
            m_prof = re.search(
                r"https?://(?:www\.)?(?:youtube\.com/(?:@[A-Za-z0-9._-]+|channel/[A-Za-z0-9_-]+)|instagram\.com/[A-Za-z0-9._-]+/?|x\.com/[A-Za-z0-9_]+|tiktok\.com/@[A-Za-z0-9._-]+)",
                header_text,
            )
            if m_prof and not any(x in m_prof.group(0).lower() for x in ("/reel/", "/p/", "/tv/", "/watch")):
                ch_url = m_prof.group(0)
        if ch_url and channel != "—":
            clean_label = channel.replace("|", "\\|").replace("[", "\\[").replace("]", "\\]")
            channel = f"[{clean_label}]({ch_url})"
            return channel, creator.replace("|", "\\|")

    return channel.replace("|", "\\|"), creator.replace("|", "\\|")


def _extract_platform_and_duration(md_text: str) -> str:
    """Extract compact 'Platform · Duration' label (e.g. '📺 YouTube · 16:10')."""
    head = "\n".join(md_text.splitlines()[:45])
    low = head.lower()
    if "youtube.com" in low or "youtu.be" in low:
        plat = "📺 YouTube"
    elif "instagram.com/reel" in low or "instagram reel" in low:
        plat = "📱 IG Reel"
    elif "instagram.com" in low:
        plat = "📷 Instagram"
    elif "x.com/" in low or "twitter.com/" in low:
        plat = "𝕏 Post"
    elif "tiktok.com" in low:
        plat = "🎵 TikTok"
    elif "facebook.com" in low or "fb.watch" in low:
        plat = "📘 Facebook"
    elif "drive.google.com" in low:
        plat = "📁 Drive"
    elif "docs.google.com/document" in low:
        plat = "📄 Google Doc"
    else:
        plat = "🎬 Video"

    dur = ""
    for ln in head.splitlines():
        if "duration" in ln.lower():
            m_d = re.search(r"\b(\d{1,2}:\d{2}(?::\d{2})?)\b", ln)
            if m_d:
                dur = m_d.group(1)
                break
    return f"{plat} · `{dur}`" if dur else plat


def _extract_video_link(md_text: str) -> str:
    """Return clickable '[▶️ Watch](url)' for web Source URLs, or '—' for local uploads."""
    for ln in md_text.splitlines()[:45]:
        low = ln.lower()
        if "source file" in low or "open formatted guide on github" in low:
            continue
        if any(
            k in low
            for k in (
                "source url",
                "source video",
                "watch video",
                "video url",
                "watch url",
                "original video",
                "youtube url",
                "reel url",
            )
        ):
            m_md = re.search(r"\((https?://[^)\s]+)\)", ln)
            url = m_md.group(1).strip() if m_md else ""
            if not url:
                m_raw = re.search(r"(https?://[^\s|)>]+)", ln)
                url = m_raw.group(1).strip() if m_raw else ""
            if url:
                return f"[▶️ Watch]({url.replace('|', '%7C')})"
    return "—"


def _github_pages_guide_url(prefix: str) -> str:
    """Return the GitHub Pages Blog URL for a published guide prefix."""
    if not GITHUB_ASSETS_REPO or "/" not in GITHUB_ASSETS_REPO:
        return ""
    owner, repo_name = GITHUB_ASSETS_REPO.split("/", 1)
    clean_prefix = prefix.strip("/")
    return f"https://{owner.lower()}.github.io/{repo_name}/{clean_prefix}/"


def _build_creator_readme_text(
    creator_dir: str, entries: list[tuple[str, str, str]]
) -> str:
    """Build dedicated Creator/README.md sorted newest -> oldest with Video Watch link & Upload Date."""
    cfg = DEDICATED_CREATORS[creator_dir]
    parsed = []
    for fslug, md_name, md_text in entries:
        iso_dt, disp_dt = _extract_upload_date(md_text) if md_text else ("9999-99-99", "—")
        ch, cr = (
            _split_channel_and_creator(md_text)
            if md_text
            else (cfg["channel_link"], cfg["handle"])
        )
        plat_dur = _extract_platform_and_duration(md_text) if md_text else "📺 YouTube"
        vid_link = _extract_video_link(md_text) if md_text else "—"
        parsed.append((iso_dt, fslug, disp_dt, plat_dur, vid_link, ch, cr, md_name))

    parsed.sort(key=lambda x: (x[0], x[1]), reverse=True)

    lines = [
        "🚀 **Powered by Genius Trading Wallah** | 🤖 **Telegram Bot:** [@videolinktonoteseverything_bot](https://t.me/videolinktonoteseverything_bot)",
        "",
        f"# {cfg['title']}",
        "",
        f"Dedicated folder for {cfg['channel_link']} ({cfg['handle']}) guides · **Total Videos:** `{len(parsed)}` · **Order:** Latest → Oldest (Newest First) · [⬅️ Back to Master Index](../README.md)",
    ]
    if creator_dir == "Dipeshkyd":
        hub = CREATOR_RESOURCE_HUB[creator_dir]
        nsub = CREATOR_NOTES_SUBDIR[creator_dir]
        kit_blog = _github_pages_guide_url(f"{GITHUB_ASSETS_SUBDIR}/Dipeshkyd/{hub}" if GITHUB_ASSETS_SUBDIR else f"Dipeshkyd/{hub}")
        lines.extend([
            "",
            "## 📂 Clean Folder Layout",
            "",
            "| # | Folder | What's Inside |",
            "| :-: | :--- | :--- |",
            f"| 01 | [`{hub}/`]({hub}/) | ⚡ **Editing Assets, SFX, Music, 16 Courses, Books, Fonts, AI Tools & Raw Posts (`t.me/dipeshkyd`)** |",
            f"| 02 | [`{nsub}/`]({nsub}/) | 🎬 **All `{len(parsed)}` Video Notes Guides (auto-saved here from Bot & Cloud)** |",
            "",
            "> ## 📌 Pinned Top Hub — ⚡ Dipeshkyd — YouTube Editing, Audio, SFX, Courses & AI Tools Hub (`t.me/dipeshkyd` · 104 Posts · 78 Links)",
            f"> [🌐 Browse Blog Hub]({kit_blog}) · [📂 Full Resource Index]({hub}/README.md) · [📜 Raw Archive]({hub}/raw_all_posts.md)",
            ">",
            "> | # | Category | Direct Link |",
            "> | :-: | :--- | :--- |",
            f"> | 01 | 🎬 Video Editing Assets, Thumbnails & SFX (`Editing Pack`) | [Open]({hub}/01_video-editing-assets-and-sfx.md) |",
            f"> | 02 | 🎓 16 Courses, Digital Books & Skill Development Pack | [Open]({hub}/02_courses-and-skill-development.md) |",
            f"> | 03 | 🔤 Fonts & WordPress Themes (Envato Elements) | [Open]({hub}/03_fonts-and-themes.md) |",
            f"> | 04 | 🎵 Background Music (YouTube Links) | [Open]({hub}/04_background-music-youtube.md) |",
            f"> | 05 | 🤖 AI Tools, Pika Labs & Useful Websites | [Open]({hub}/05_ai-tools-and-brand-stack.md) |",
            f"> | 06 | 📦 Apps, Invites & ProInviteLinks | [Open]({hub}/06_apps-invites-and-misc.md) |",
            f"> | 07 | 📎 Direct Telegram Media Redirect Links (`.mov`/`.zip`/albums) | [Open]({hub}/07_telegram-media-direct-links.md) |",
        ])
    if creator_dir == "Prompts":
        lib_blog = _github_pages_guide_url(f"{GITHUB_ASSETS_SUBDIR}/Prompts/Library" if GITHUB_ASSETS_SUBDIR else "Prompts/Library")
        viewer_url = f"{lib_blog}Google_Flow/Interactive_Prompts_Viewer.html" if lib_blog else "Library/Google_Flow/Interactive_Prompts_Viewer.html"
        lines.extend([
            "",
            f"> 📚 **Curated Prompt Library (`57 MD` · `Interactive HTML` · `3 DOCX` · `12 PDF Books`):** [🌐 Browse Blog Library]({lib_blog}) · [🌊 Live Interactive Prompts Viewer]({viewer_url}) · [📂 GitHub Library Index](Library/README.md) · [📕 12 PDF Prompt Books](https://github.com/{GITHUB_ASSETS_REPO}/releases/tag/prompts-pdfs)",
        ])
    lines.extend([
        "",
        "| # | Topic Folder | Upload Date | Platform & Time | Video | Channel | Creator | Open Guide |",
        "| :-: | :--- | :---: | :--- | :---: | :--- | :--- | :--- |",
    ])
    if parsed:
        nsub_link = CREATOR_NOTES_SUBDIR.get(creator_dir, "")
        for idx, (_iso, fslug, disp_dt, plat_dur, vid_link, ch, cr, md_name) in enumerate(parsed):
            num = len(parsed) - idx
            blog_u = _github_pages_guide_url(_assets_repo_prefix(fslug, creator_dir))
            md_rel = f"{nsub_link}/{fslug}/{md_name}" if nsub_link else f"{fslug}/{md_name}"
            guide_cell = (
                f"[🌐 Blog]({blog_u}) · [📄 MD]({md_rel})"
                if blog_u
                else f"[{md_name}]({md_rel})"
            )
            lines.append(
                f"| {num} | `{fslug}` | `{disp_dt}` | {plat_dur} | {vid_link} | {ch} | {cr} | {guide_cell} |"
            )
    else:
        lines.append(
            f"| — | — | — | — | — | {cfg['channel_link']} | {cfg['handle']} | *No guides yet* |"
        )
    lines.append("")
    return "\n".join(lines)


def _build_master_readme_text(
    creator_counts: dict[str, int], other_entries: list[tuple[str, str, str]]
) -> str:
    """Build root video-link-to-notes-everything/README.md with dedicated Creator folders + sorted Others."""
    parsed_other = []
    for fslug, md_name, md_text in other_entries:
        iso_dt, disp_dt = _extract_upload_date(md_text) if md_text else ("9999-99-99", "—")
        ch, cr = _split_channel_and_creator(md_text) if md_text else ("—", "—")
        plat_dur = _extract_platform_and_duration(md_text) if md_text else "🎬 Video"
        vid_link = _extract_video_link(md_text) if md_text else "—"
        parsed_other.append((iso_dt, fslug, disp_dt, plat_dur, vid_link, ch, cr, md_name))

    parsed_other.sort(key=lambda x: (x[0], x[1]), reverse=True)

    ded_total = sum(creator_counts.values())
    total = ded_total + len(parsed_other)
    counts_summary = " · ".join(
        f"**{cdir}:** `{creator_counts.get(cdir, 0)}`" for cdir in DEDICATED_CREATORS
    )
    lines = [
        "🚀 **Powered by Genius Trading Wallah** | 🤖 **Telegram Bot:** [@videolinktonoteseverything_bot](https://t.me/videolinktonoteseverything_bot)",
        "",
        "# 📚 Video Notes Guides — Master Index",
        "",
        f"All guides published by **Genius Trading Wallah** via [@videolinktonoteseverything_bot](https://t.me/videolinktonoteseverything_bot) · **Total:** `{total}` · {counts_summary} · **Others:** `{len(parsed_other)}`",
        "",
        "## 🎬 Dedicated Creator Folders",
        "",
        "| Creator Folder | Channel | Creator | Videos | Open Folder |",
        "| :--- | :--- | :--- | :---: | :--- |",
    ]
    for cdir, cfg in DEDICATED_CREATORS.items():
        cnt = creator_counts.get(cdir, 0)
        blog_c = _github_pages_guide_url(f"{GITHUB_ASSETS_SUBDIR}/{cdir}" if GITHUB_ASSETS_SUBDIR else cdir)
        open_cell = (
            f"[🌐 Blog]({blog_c}) · [📄 Index]({cdir}/README.md)"
            if blog_c
            else f"[{cdir}/README.md]({cdir}/README.md)"
        )
        lines.append(
            f"| 📁 `{cdir}/` | {cfg['channel_link']} | {cfg['handle']} | `{cnt}` | {open_cell} |"
        )

    lines.extend([
        "",
        "## 📱 Other Creators & Tech Guides",
        "",
        "| # | Topic Folder | Upload Date | Platform & Time | Video | Channel | Creator | Open Guide |",
        "| :-: | :--- | :---: | :--- | :---: | :--- | :--- | :--- |",
    ])
    if parsed_other:
        for idx, (_iso, fslug, disp_dt, plat_dur, vid_link, ch, cr, md_name) in enumerate(parsed_other, 1):
            blog_u = _github_pages_guide_url(_assets_repo_prefix(fslug, ""))
            guide_cell = (
                f"[🌐 Blog]({blog_u}) · [📄 MD]({fslug}/{md_name})"
                if blog_u
                else f"[{md_name}]({fslug}/{md_name})"
            )
            lines.append(
                f"| {idx} | `{fslug}` | `{disp_dt}` | {plat_dur} | {vid_link} | {ch} | {cr} | {guide_cell} |"
            )
    else:
        lines.append("| — | — | — | — | — | — | — | *No other guides yet* |")
    lines.append("")
    return "\n".join(lines)


def fast_publish_bundle_to_github(
    topic_slug: str,
    md_name: str,
    img_map: list[tuple[Path, str]],
    md_text: str,
    creator_dir: str = "",
) -> tuple[bool, Optional[str]]:
    """Zero-clone Git Data API publish: parallel JPEG compress + blobs -> 1 atomic commit."""
    if not GITHUB_ASSETS_REPO or not shutil.which("gh"):
        return False, None
    safe_slug = re.sub(r"[^A-Za-z0-9._-]", "_", topic_slug)
    safe_md = re.sub(r"[^A-Za-z0-9._-]", "_", md_name)
    if not creator_dir:
        creator_dir = _detect_creator_dir(safe_slug, md_text)
    prefix = _assets_repo_prefix(safe_slug, creator_dir=creator_dir)
    with _ASSETS_LOCK:
        try:
            # 1) Compress all screenshots in parallel + prepare .md bytes
            upload_items: list[tuple[str, bytes]] = [
                (f"{prefix}/{safe_md}", md_text.encode("utf-8"))
            ]

            def _prep_img(item: tuple[Path, str]) -> Optional[tuple[str, bytes]]:
                src, dest_name = item
                try:
                    raw, _ext = _compress_image_bytes(src, max_width=840)
                    return (f"{prefix}/screenshots/{dest_name}", raw)
                except Exception as e:
                    log(f"Parallel compress failed for {src.name}: {e}")
                    return None

            if img_map:
                with ThreadPoolExecutor(max_workers=4) as pool:
                    for res in pool.map(_prep_img, img_map):
                        if res:
                            upload_items.append(res)

            # 2) Upload blobs in parallel (zero 2.1 GB clone on phone!)
            def _make_blob(item: tuple[str, bytes]) -> dict[str, str]:
                repo_path, data = item
                b64 = base64.b64encode(data).decode("ascii")
                blob = _gh_api_json(
                    f"repos/{GITHUB_ASSETS_REPO}/git/blobs",
                    "POST",
                    {"content": b64, "encoding": "base64"},
                )
                return {
                    "path": repo_path,
                    "mode": "100644",
                    "type": "blob",
                    "sha": blob["sha"],
                }

            with ThreadPoolExecutor(max_workers=6) as pool:
                tree_entries = list(pool.map(_make_blob, upload_items))

            # 3) Update ALL dedicated Creator READMEs + root subdir README.md
            try:
                base_sub = GITHUB_ASSETS_SUBDIR
                readme_path = f"{base_sub}/README.md" if base_sub else "README.md"

                def _list_dirs(sub: str) -> set[str]:
                    try:
                        listing = _gh_api_json(
                            f"repos/{GITHUB_ASSETS_REPO}/contents/{sub}"
                            if sub
                            else f"repos/{GITHUB_ASSETS_REPO}/contents"
                        )
                        return {
                            item["name"]
                            for item in listing
                            if isinstance(item, dict) and item.get("type") == "dir"
                        }
                    except Exception:
                        return set()

                def _fetch_md_text(sub: str, fslug: str, cdir: str) -> str:
                    if fslug == safe_slug and cdir == creator_dir:
                        return md_text
                    try:
                        p = f"{sub}/{fslug}/{fslug}.md" if sub else f"{fslug}/{fslug}.md"
                        fobj = _gh_api_json(
                            f"repos/{GITHUB_ASSETS_REPO}/contents/{p}?ref={GITHUB_ASSETS_BRANCH}"
                        )
                        return base64.b64decode(fobj.get("content", "")).decode("utf-8", errors="ignore")
                    except Exception:
                        return ""

                creator_counts: dict[str, int] = {}
                for cdir in DEDICATED_CREATORS:
                    c_sub = f"{base_sub}/{cdir}" if base_sub else cdir
                    nsub = CREATOR_NOTES_SUBDIR.get(cdir, "")
                    scan_sub = f"{c_sub}/{nsub}" if nsub else c_sub
                    skip_names = {"Library", "01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools", "02_dipeshkyd_video_notes"}
                    c_folders = {
                        d for d in _list_dirs(scan_sub)
                        if d not in skip_names and not d.startswith(".")
                    }
                    if creator_dir == cdir:
                        c_folders.add(safe_slug)
                    c_entries = [(s, f"{s}.md", _fetch_md_text(scan_sub, s, cdir)) for s in sorted(c_folders)]
                    creator_counts[cdir] = len(c_entries)
                    if c_entries or creator_dir == cdir:
                        c_text = _build_creator_readme_text(cdir, c_entries)
                        c_blob = _gh_api_json(
                            f"repos/{GITHUB_ASSETS_REPO}/git/blobs",
                            "POST",
                            {"content": base64.b64encode(c_text.encode("utf-8")).decode("ascii"), "encoding": "base64"},
                        )
                        tree_entries.append(
                            {"path": f"{c_sub}/README.md", "mode": "100644", "type": "blob", "sha": c_blob["sha"]}
                        )

                other_folders = _list_dirs(base_sub) - set(DEDICATED_CREATORS.keys())
                if not creator_dir:
                    other_folders.add(safe_slug)
                other_entries = [(s, f"{s}.md", _fetch_md_text(base_sub, s, "")) for s in sorted(other_folders)]

                idx_text = _build_master_readme_text(creator_counts, other_entries)
                idx_b64 = base64.b64encode(idx_text.encode("utf-8")).decode("ascii")
                idx_blob = _gh_api_json(
                    f"repos/{GITHUB_ASSETS_REPO}/git/blobs",
                    "POST",
                    {"content": idx_b64, "encoding": "base64"},
                )
                tree_entries.append(
                    {
                        "path": readme_path,
                        "mode": "100644",
                        "type": "blob",
                        "sha": idx_blob["sha"],
                    }
                )
            except Exception as re_err:
                log(f"Subdir README update skipped: {re_err}")

            # 4) Single atomic commit on top of branch HEAD
            ref = _gh_api_json(f"repos/{GITHUB_ASSETS_REPO}/git/ref/heads/{GITHUB_ASSETS_BRANCH}")
            parent_sha = ref["object"]["sha"]
            parent_commit = _gh_api_json(f"repos/{GITHUB_ASSETS_REPO}/git/commits/{parent_sha}")
            new_tree = _gh_api_json(
                f"repos/{GITHUB_ASSETS_REPO}/git/trees",
                "POST",
                {"base_tree": parent_commit["tree"]["sha"], "tree": tree_entries},
            )
            new_commit = _gh_api_json(
                f"repos/{GITHUB_ASSETS_REPO}/git/commits",
                "POST",
                {
                    "message": f"Publish guide {prefix}",
                    "tree": new_tree["sha"],
                    "parents": [parent_sha],
                },
            )
            _gh_api_json(
                f"repos/{GITHUB_ASSETS_REPO}/git/refs/heads/{GITHUB_ASSETS_BRANCH}",
                "PATCH",
                {"sha": new_commit["sha"], "force": False},
            )
            web_url = f"https://github.com/{GITHUB_ASSETS_REPO}/blob/{GITHUB_ASSETS_BRANCH}/{prefix}/{safe_md}"
            return True, web_url
        except Exception as e:
            log(f"Git Data API publish error: {e}")
            return False, None


GITHUB_VIDEO_RELEASE_TAG = os.environ.get(
    "GITHUB_VIDEO_RELEASE_TAG", "video-archive"
).strip()


def compress_and_upload_short_to_github_release(
    src_video: Path, safe_slug: str
) -> Optional[str]:
    """Compress local video (CRF 24 + faststart) & upload to GitHub Releases without repo bloat."""
    if not GITHUB_ASSETS_REPO or not src_video.exists():
        return None
    ffmpeg_bin = shutil.which("ffmpeg")
    gh_bin = shutil.which("gh")
    if not ffmpeg_bin or not gh_bin:
        log("Compressed video archive skipped: ffmpeg or gh missing")
        return None

    asset_name = f"{safe_slug}.mp4"
    tmp_mp4 = TMPDIR / asset_name
    try:
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(src_video),
                "-vf",
                "scale='min(720,iw)':-2",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "24",
                "-pix_fmt",
                "yuv420p",
                "-c:a",
                "aac",
                "-b:a",
                "96k",
                "-movflags",
                "+faststart",
                str(tmp_mp4),
            ],
            check=True,
            timeout=600,
        )
        # If unusually large (>45 MB), re-encode more compactly at 540p CRF 28
        if tmp_mp4.exists() and tmp_mp4.stat().st_size > 45 * 1024 * 1024:
            tmp_mp4_small = TMPDIR / f"{safe_slug}_540p.mp4"
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(src_video),
                    "-vf",
                    "scale='min(540,iw)':-2",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    "-crf",
                    "28",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "64k",
                    "-movflags",
                    "+faststart",
                    str(tmp_mp4_small),
                ],
                check=True,
                timeout=600,
            )
            tmp_mp4_small.replace(tmp_mp4)

        if not tmp_mp4.exists() or tmp_mp4.stat().st_size < 1024:
            return None

        view = subprocess.run(
            [gh_bin, "release", "view", GITHUB_VIDEO_RELEASE_TAG, "--repo", GITHUB_ASSETS_REPO],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if view.returncode != 0:
            subprocess.run(
                [
                    gh_bin,
                    "release",
                    "create",
                    GITHUB_VIDEO_RELEASE_TAG,
                    "--repo",
                    GITHUB_ASSETS_REPO,
                    "--title",
                    "Video Notes — Compressed Shorts Archive",
                    "--notes",
                    "Compressed faststart MP4 videos for local uploads in video-link-to-notes-everything (Zero repo bloat).",
                ],
                check=True,
                capture_output=True,
                text=True,
                timeout=30,
            )

        subprocess.run(
            [
                gh_bin,
                "release",
                "upload",
                GITHUB_VIDEO_RELEASE_TAG,
                str(tmp_mp4),
                "--repo",
                GITHUB_ASSETS_REPO,
                "--clobber",
            ],
            check=True,
            capture_output=True,
            text=True,
            timeout=180,
        )
        size_mb = tmp_mp4.stat().st_size / (1024 * 1024)
        url = f"https://github.com/{GITHUB_ASSETS_REPO}/releases/download/{GITHUB_VIDEO_RELEASE_TAG}/{asset_name}"
        log(f"Uploaded compressed video asset {asset_name} ({size_mb:.1f} MB) -> {GITHUB_VIDEO_RELEASE_TAG}")
        return url
    except Exception as e:
        log(f"Compressed video upload warning for {safe_slug}: {e}")
        return None
    finally:
        if tmp_mp4.exists():
            try:
                tmp_mp4.unlink()
            except Exception:
                pass


def _inject_video_watch_link(md_text: str, video_url: str) -> str:
    """Inject a clickable inline Blog video player row into the guide header if missing."""
    if not video_url or video_url in md_text:
        return md_text
    link_label = f"[▶️ Watch Inline on Blog (Zero Download)]({video_url})"
    lines = md_text.splitlines()
    for i, ln in enumerate(lines[:45]):
        low = ln.lower()
        if "source file" in low:
            if ln.lstrip().startswith("|"):
                lines.insert(i + 1, f"| **🎬 Source Video** | {link_label} |")
            else:
                lines.insert(i + 1, f"- **🎬 Source Video:** {link_label}")
            return "\n".join(lines) + ("\n" if md_text.endswith("\n") else "")
    for i, ln in enumerate(lines[:45]):
        if "upload date" in ln.lower():
            if ln.lstrip().startswith("|"):
                lines.insert(i + 1, f"| **🎬 Source Video** | {link_label} |")
            else:
                lines.insert(i + 1, f"- **🎬 Source Video:** {link_label}")
            return "\n".join(lines) + ("\n" if md_text.endswith("\n") else "")
    return f"> **🎬 Source Video:** {link_label}\n\n" + md_text


GITHUB_NON_REPO_OWNERS = {
    "about",
    "apps",
    "collections",
    "enterprise",
    "events",
    "explore",
    "features",
    "issues",
    "join",
    "login",
    "marketplace",
    "orgs",
    "pricing",
    "pulls",
    "search",
    "security",
    "settings",
    "site",
    "sponsors",
    "topics",
    "trending",
}
GITHUB_REPO_URL_RE = re.compile(
    r"https?://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?(?=[/?#\s),!?;:\]`'\"<>]|$)",
    re.IGNORECASE,
)


def extract_external_github_repos(text: str) -> list[str]:
    """Extract unique external owner/repo slugs from GitHub URLs (excluding own repos)."""
    repos: list[str] = []
    seen: set[str] = set()
    for m in GITHUB_REPO_URL_RE.finditer(text or ""):
        owner, repo = m.group(1), m.group(2).rstrip(".,")
        if repo.lower().endswith(".git"):
            repo = repo[:-4]
        if not repo or owner.lower() in GITHUB_NON_REPO_OWNERS or owner.lower() == "satyenderparihar":
            continue
        if repo.lower() in {"issues", "pulls", "releases", "wiki", "actions", "blob", "tree"}:
            continue
        slug = f"{owner}/{repo}"
        key = slug.lower()
        if key not in seen:
            seen.add(key)
            repos.append(slug)
    return repos


ARCHIVE_REPO_CATEGORIES: dict[str, tuple[str, ...]] = {
    "Voice_Studio": (
        "voicestudio", "voicebox", "voxcpm", "tts", "voice-clon", "voice_clon",
        "voice cloning", "dubbing", "kokoro", "chatterbox", "omnivoice", "whisper",
        "parakeet", "speech", "audio", "podcast", "audiobook", "elevenlabs", "voice",
    ),
    "AI_Agents_MCP": (
        "mcp", "colab-mcp", "agent", "claude", "codex", "antigravity", "opencode",
        "subagent", "swarm", "langchain", "crewai", "autogen", "llm", "rag",
    ),
    "Video_AI_Animation": (
        "remotion", "video", "ffmpeg", "shorts", "reels", "animation", "2d", "3d",
        "hyperframes", "subtitle", "caption", "yt-dlp", "manim", "documentary",
    ),
    "Image_Design_UI": (
        "image", "poster", "thumbnail", "comfyui", "flux", "stable-diffusion",
        "nano-banana", "canvas", "tailwind", "shadcn", "ui", "design", "svg",
    ),
    "Automation_Tools": (
        "automation", "playwright", "puppeteer", "selenium", "browser", "scraper",
        "syncthing", "localsend", "proxy", "shizuku", "bot", "telegram", "whatsapp",
    ),
}


def detect_archive_category(owner_repo: str, context_text: str = "") -> str:
    """Resolve organized category folder inside Satyenderparihar/all-repos."""
    hay = f"{owner_repo} {context_text[:2500]}".lower()
    for cat, kws in ARCHIVE_REPO_CATEGORIES.items():
        if any(kw in hay for kw in kws):
            return cat
    return "Other_Repos"


def archive_github_repos_async(repos: list[str], context_text: str = "") -> list[str]:
    """Dispatch archive-external-repo.yml on GITHUB_ARCHIVE_REPO in background (zero blocking)."""
    clean_repos = [r for r in repos if "/" in r and not r.lower().startswith("satyenderparihar/")]
    if not clean_repos or not GITHUB_ARCHIVE_REPO or not shutil.which("gh"):
        return []

    resolved = [(r, detect_archive_category(r, context_text)) for r in clean_repos]
    mirror_urls = [
        f"https://github.com/{GITHUB_ARCHIVE_REPO}/tree/main/{cat}/{r.split('/', 1)[1]}"
        for r, cat in resolved
    ]

    def _run() -> None:
        gh_bin = shutil.which("gh") or "gh"
        for idx, (owner_repo, cat) in enumerate(resolved):
            try:
                p = subprocess.run(
                    [
                        gh_bin,
                        "workflow",
                        "run",
                        "archive-external-repo.yml",
                        "--repo",
                        GITHUB_ARCHIVE_REPO,
                        "-f",
                        f"repo_url=https://github.com/{owner_repo}.git",
                        "-f",
                        f"category={cat}",
                    ],
                    capture_output=True,
                    text=True,
                    timeout=30,
                )
                if p.returncode == 0:
                    log(f"Archived dispatch OK: {owner_repo} -> {GITHUB_ARCHIVE_REPO}/{cat}")
                    if idx + 1 < len(resolved):
                        # Prevent GitHub concurrency queue cancellation when 2+ repos run in one video
                        time.sleep(5)
                        rid = subprocess.run(
                            [gh_bin, "run", "list", "--workflow=archive-external-repo.yml", "--repo", GITHUB_ARCHIVE_REPO, "-L", "1", "--json", "databaseId", "--jq", ".[0].databaseId"],
                            capture_output=True, text=True, timeout=15
                        ).stdout.strip()
                        if rid.isdigit():
                            subprocess.run([gh_bin, "run", "watch", rid, "--repo", GITHUB_ARCHIVE_REPO], capture_output=True, text=True, timeout=180)
                else:
                    log(f"Archive dispatch warning ({owner_repo}): {p.stderr[:200]}")
            except Exception as e:
                log(f"Archive dispatch error ({owner_repo}): {e}")

    threading.Thread(target=_run, name="archive-ext-repos", daemon=True).start()
    return mirror_urls


def build_self_contained_md(
    md_path: Path,
    guide_dir: Path,
    on_progress: Optional[Callable[[int, int], None]] = None,
    source_video: Optional[Path] = None,
) -> tuple[Path, int, bool, Optional[str], Optional[str]]:
    """Bundle formatted Markdown + fast GitHub-hosted screenshots + transcript + web URL + compressed video."""
    content = md_path.read_text(encoding="utf-8", errors="ignore")
    # Strip raw HTML anchor tags (<a id="..."></a>) that render visibly in mobile MD viewers
    content = re.sub(r"<a\s+(?:id|name)=[\"'][^\"']*[\"'][^>]*>\s*</a>\s*", "", content, flags=re.I)
    # Convert GitHub alert tags (> [!TIP]) into clean emoji labels for mobile MD viewers
    _alert_map = {
        "NOTE": "ℹ️ **NOTE:**",
        "TIP": "💡 **TIP:**",
        "IMPORTANT": "❗ **IMPORTANT:**",
        "WARNING": "⚠️ **WARNING:**",
        "CAUTION": "🚨 **CAUTION:**",
    }
    content = re.sub(
        r"^(>\s*)\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*",
        lambda m: f"{m.group(1)}{_alert_map[m.group(2).upper()]} ",
        content,
        flags=re.M | re.I,
    )

    # Use exact topic name (md_path.stem) for BOTH GitHub folder & Telegram filename!
    safe_slug = re.sub(r"[^A-Za-z0-9._-]", "_", md_path.stem)
    safe_md = f"{safe_slug}.md"

    creator_dir = _detect_creator_dir(safe_slug, content)
    prefix = _assets_repo_prefix(safe_slug, creator_dir=creator_dir)
    raw_base = f"https://raw.githubusercontent.com/{GITHUB_ASSETS_REPO}/{GITHUB_ASSETS_BRANCH}/{prefix}/screenshots"
    web_url = f"https://github.com/{GITHUB_ASSETS_REPO}/blob/{GITHUB_ASSETS_BRANCH}/{prefix}/{safe_md}"
    blog_url = _github_pages_guide_url(prefix)

    # Auto-clone/archive any external GitHub repos mentioned in this guide to GITHUB_ARCHIVE_REPO/<Category>/
    ext_repos = extract_external_github_repos(content)
    if ext_repos:
        archive_github_repos_async(ext_repos, context_text=content)
        if "## 📦 Archived GitHub Mirrors" not in content and "all-repos/tree/main/" not in content:
            mirror_lines = [
                "",
                "---",
                "",
                f"## 📦 Archived GitHub Mirrors (`{GITHUB_ARCHIVE_REPO}`)",
                "",
            ]
            for owner_repo in ext_repos:
                folder_n = owner_repo.split("/", 1)[1]
                cat_n = detect_archive_category(owner_repo, content)
                mirror_lines.append(
                    f"- [`{owner_repo}`](https://github.com/{owner_repo}) → 📦 [Archived Clone in `all-repos/{cat_n}/{folder_n}`](https://github.com/{GITHUB_ARCHIVE_REPO}/tree/main/{cat_n}/{folder_n})"
                )
            content = content.rstrip() + "\n" + "\n".join(mirror_lines) + "\n"
            try:
                md_path.write_text(content, encoding="utf-8")
            except Exception:
                pass

    video_archive_url: Optional[str] = None
    if source_video and source_video.exists() and GITHUB_ASSETS_REPO:
        uploaded_asset_url = compress_and_upload_short_to_github_release(source_video, safe_slug)
        if uploaded_asset_url:
            video_archive_url = f"{blog_url}#video" if blog_url else uploaded_asset_url
            content = _inject_video_watch_link(content, video_archive_url)
            try:
                md_path.write_text(content, encoding="utf-8")
            except Exception:
                pass
    inline_watch_url = video_archive_url or blog_url

    # Collect referenced + extra screenshots once
    ref_names: set[str] = set()
    img_map: list[tuple[Path, str]] = []
    seen_dest: set[str] = set()

    def _register(p: Path) -> str:
        safe_stem = re.sub(r"[^A-Za-z0-9._-]", "_", p.stem)
        dest_name = f"{safe_stem}.jpg"
        if dest_name not in seen_dest:
            img_map.append((p, dest_name))
            seen_dest.add(dest_name)
        return dest_name

    for m in MD_IMAGE_RE.finditer(content):
        res = _resolve_md_image_path(m.group(2), md_path.parent, guide_dir)
        if res:
            ref_names.add(res.resolve().name)
            _register(res)

    shot_dir = guide_dir / "screenshots"
    extra_shots: list[Path] = []
    if shot_dir.exists():
        extra_shots = [
            p
            for p in sorted(shot_dir.iterdir())
            if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
            and p.stat().st_size > 1000
            and p.name not in ref_names
        ]
        for shot in extra_shots:
            _register(shot)

    total_imgs = len(img_map)
    if on_progress and total_imgs > 0:
        try:
            on_progress(0, total_imgs)
        except Exception:
            pass

    embedded_count = 0

    def _replace_with_raw_url(match: re.Match[str]) -> str:
        nonlocal embedded_count
        alt = match.group(1).strip() or "Screenshot"
        res = _resolve_md_image_path(match.group(2), md_path.parent, guide_dir)
        if not res:
            return match.group(0)
        dest_name = _register(res)
        embedded_count += 1
        return f"\n![{alt}]({raw_base}/{dest_name})\n"

    updated_fast = MD_IMAGE_RE.sub(_replace_with_raw_url, content)
    if extra_shots:
        blocks = ["\n---\n\n## 📸 All Captured Screenshots\n"]
        for shot in extra_shots:
            dest_name = _register(shot)
            label = shot.stem.replace("_", " ").title()
            blocks.append(f"\n### {label}\n\n![{label}]({raw_base}/{dest_name})\n")
            embedded_count += 1
        updated_fast = updated_fast.rstrip() + "\n" + "".join(blocks)

    # Bundle verbatim full_transcript.txt directly inside the single .md file
    transcript_embedded = False
    transcript_path = guide_dir / "full_transcript.txt"
    if (
        transcript_path.exists()
        and transcript_path.stat().st_size > 0
        and "## 📜 Full Transcript (Verbatim)" not in updated_fast
        and "FULL TRANSCRIPT —" not in updated_fast
    ):
        tr_text = transcript_path.read_text(encoding="utf-8", errors="ignore").strip()
        if tr_text:
            updated_fast = (
                updated_fast.rstrip()
                + "\n\n---\n\n## 📜 Full Transcript (Verbatim)\n\n"
                + "<details>\n<summary>Tap to expand complete transcript</summary>\n\n"
                + "```text\n"
                + tr_text
                + "\n```\n\n</details>\n"
            )
            transcript_embedded = True

    if GITHUB_ASSETS_REPO and web_url not in updated_fast:
        blog_part = f"🌐 **Blog & Inline Player:** [Open Blog View]({blog_url}) • " if blog_url else ""
        banner = f"> 🚀 **Genius Trading Wallah** • {blog_part}📄 **Best View (GitHub MD):** [Open formatted guide on GitHub]({web_url})\n\n"
        lines = updated_fast.splitlines(keepends=True)
        if lines and lines[0].lstrip().startswith("#"):
            updated_fast = lines[0] + "\n" + banner + "".join(lines[1:])
        else:
            updated_fast = banner + updated_fast
    updated_fast = re.sub(r"\n{4,}", "\n\n\n", updated_fast).strip() + "\n"

    # Try blazing-fast 1-commit git push first!
    published_url: Optional[str] = None
    if GITHUB_ASSETS_REPO:
        github_md = updated_fast.replace(f"]({raw_base}/", "](screenshots/")
        ok, pushed_url = fast_publish_bundle_to_github(
            safe_slug, safe_md, img_map, github_md, creator_dir=creator_dir
        )
        if ok:
            published_url = pushed_url
            if on_progress and total_imgs > 0:
                try:
                    on_progress(total_imgs, total_imgs)
                except Exception:
                    pass
            out_path = TMPDIR / safe_md
            out_path.write_text(updated_fast, encoding="utf-8")
            return out_path, embedded_count, transcript_embedded, published_url, inline_watch_url

    # Fallback: per-file gh api / Base64 if git push failed
    fb_count = 0
    done_imgs = 0

    def replace_img_fb(match: re.Match[str]) -> str:
        nonlocal fb_count, done_imgs
        alt = match.group(1).strip() or "Screenshot"
        resolved = _resolve_md_image_path(match.group(2), md_path.parent, guide_dir)
        if not resolved:
            return match.group(0)
        uri = resolve_md_image_url(resolved, safe_slug)
        done_imgs += 1
        if on_progress and total_imgs > 0:
            try:
                on_progress(done_imgs, total_imgs)
            except Exception:
                pass
        if not uri:
            return match.group(0)
        fb_count += 1
        return f"\n![{alt}]({uri})\n"

    updated_fb = MD_IMAGE_RE.sub(replace_img_fb, content)
    if extra_shots:
        blocks = ["\n---\n\n## 📸 All Captured Screenshots\n"]
        for shot in extra_shots:
            uri = resolve_md_image_url(shot, safe_slug)
            done_imgs += 1
            if on_progress and total_imgs > 0:
                try:
                    on_progress(done_imgs, total_imgs)
                except Exception:
                    pass
            if uri:
                label = shot.stem.replace("_", " ").title()
                blocks.append(f"\n### {label}\n\n![{label}]({uri})\n")
                fb_count += 1
        updated_fb = updated_fb.rstrip() + "\n" + "".join(blocks)
    if transcript_embedded and transcript_path.exists():
        tr_text = transcript_path.read_text(encoding="utf-8", errors="ignore").strip()
        updated_fb = (
            updated_fb.rstrip()
            + "\n\n---\n\n## 📜 Full Transcript (Verbatim)\n\n"
            + "<details>\n<summary>Tap to expand complete transcript</summary>\n\n"
            + "```text\n"
            + tr_text
            + "\n```\n\n</details>\n"
        )
    updated_fb = re.sub(r"\n{4,}", "\n\n\n", updated_fb).strip() + "\n"
    out_path = TMPDIR / safe_md
    out_path.write_text(updated_fb, encoding="utf-8")
    published_url = publish_md_to_github(out_path, safe_slug)
    return out_path, fb_count, transcript_embedded, published_url, inline_watch_url


def parse_agy_output(raw_stdout: str) -> tuple[str, Optional[str]]:
    """Returns (response_text, error_message_if_any)."""
    text = raw_stdout.strip()
    if not text:
        return "", None
    candidates = [text]
    for line in reversed(text.splitlines()):
        s = line.strip()
        if s.startswith("{") and s.endswith("}"):
            candidates.append(s)
            break
    for cand in candidates:
        try:
            obj = json.loads(cand)
        except Exception:
            continue
        if isinstance(obj, dict):
            status = str(obj.get("status", "")).upper()
            err = obj.get("error")
            resp = obj.get("response") or obj.get("result") or obj.get("text") or obj.get("output")
            if isinstance(resp, dict):
                resp = resp.get("text") or resp.get("content")
            resp_str = resp.strip() if isinstance(resp, str) else ""
            if status == "ERROR" or (err and not resp_str):
                return resp_str, str(err or "Unknown agy error")
            if resp_str:
                return resp_str, None
    return text, None


def extract_output_dir_from_reply(reply: str) -> Optional[Path]:
    for line in reply.splitlines():
        if line.strip().startswith("OUTPUT_DIR:"):
            candidate = line.split("OUTPUT_DIR:", 1)[1].strip().strip("`")
            p = Path(candidate)
            if p.exists() and p.is_dir():
                try:
                    p.resolve().relative_to(OUTPUT_ROOT.resolve())
                    return p.resolve()
                except ValueError:
                    pass
    return None


def find_new_guide_dir(
    before_dirs: set[str],
    started_at: float,
    reply: str,
) -> Optional[Path]:
    hinted = extract_output_dir_from_reply(reply)
    if hinted:
        return hinted

    candidates: list[Path] = []
    for child in OUTPUT_ROOT.iterdir():
        if child.is_dir() and child.name.startswith("yt_guide_"):
            if child.name not in before_dirs or child.stat().st_mtime >= started_at - 2:
                candidates.append(child)
    if not candidates:
        return None
    candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return candidates[0]


def pick_key_screenshots(guide_dir: Path, max_count: int) -> list[Path]:
    if max_count <= 0:
        return []
    shot_dir = guide_dir / "screenshots"
    if not shot_dir.exists():
        return []
    imgs = sorted(
        [
            p
            for p in shot_dir.iterdir()
            if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
            and p.stat().st_size > 1000
        ]
    )
    if len(imgs) <= max_count:
        return imgs
    if max_count == 1:
        return [imgs[0]]
    selected: list[Path] = []
    for i in range(max_count):
        idx = round(i * (len(imgs) - 1) / (max_count - 1))
        p = imgs[idx]
        if p not in selected:
            selected.append(p)
    return selected


WATCHED_CHANNELS_STATE_FILE = BASE_DIR / "tmp" / "watched_channels.json"
WATCHED_YT_CHANNELS: dict[str, dict[str, Any]] = {
    "UCyf1KP1w4XVNKHAGmeEhx1w": {
        "name": "Dipeshkyd",
        "handle": "@Dipeshkyd",
        "url": "https://www.youtube.com/@Dipeshkyd",
        "folder": "Dipeshkyd",
        "seed_ids": {
            "lTsAdEYRyd8",
            "JzkQYCSm070",
            "PRW6m7Ck4fo",
            "UQ9Up5m7GTA",
            "nAIPwvRwC1g",
            "F_UVoN3conA",
            "x91WSj5dJfk",
            "I6KoJ7zpaN4",
            "faAj5PCkcjY",
            "Eg--8z9jz9k",
            "uZJPMTKVs_U",
            "iHoS37EtfHI",
            "kUAV4o0bAEQ",
            "jHoEZbAvDjs",
        },
        "auto_detect_after": "2026-12-20",
    },
}


def parse_youtube_rss(xml_bytes: bytes) -> list[dict[str, str]]:
    """Parse YouTube Atom RSS XML into chronological (oldest -> newest) entries."""
    root = ET.fromstring(xml_bytes)
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
    }
    entries: list[dict[str, str]] = []
    for entry in root.findall("atom:entry", ns):
        vid = (entry.findtext("yt:videoId", "", ns) or "").strip()
        if not vid:
            continue
        title = (entry.findtext("atom:title", "", ns) or f"Video {vid}").strip()
        pub_raw = (entry.findtext("atom:published", "", ns) or "").strip()
        pub_date = pub_raw[:10] if len(pub_raw) >= 10 else ""
        entries.append(
            {
                "video_id": vid,
                "title": title,
                "published": pub_date,
                "published_raw": pub_raw,
                "url": f"https://youtu.be/{vid}",
            }
        )
    entries.reverse()
    return entries


def fetch_youtube_rss(channel_id: str, timeout: int = 20) -> list[dict[str, str]]:
    """Fetch official YouTube Atom feed for a channel ID (zero API key needed)."""
    feed_url = f"https://www.youtube.com/feeds/videos.xml?channel_id={urllib.parse.quote(channel_id)}"
    req = urllib.request.Request(
        feed_url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; VideoNotesBot/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return parse_youtube_rss(resp.read())


def fetch_github_folder_video_ids(folder_name: str) -> set[str]:
    """Read published YouTube video IDs from the channel's GitHub README.md."""
    if not GITHUB_ASSETS_REPO or not folder_name or not shutil.which("gh"):
        return set()
    readme_rel = (
        f"{GITHUB_ASSETS_SUBDIR}/{folder_name}/README.md"
        if GITHUB_ASSETS_SUBDIR
        else f"{folder_name}/README.md"
    )
    try:
        info = _gh_api_json(
            f"repos/{GITHUB_ASSETS_REPO}/contents/{urllib.parse.quote(readme_rel, safe='/')}?ref={GITHUB_ASSETS_BRANCH}",
            timeout=15,
        )
        content_b64 = info.get("content", "")
        if not content_b64:
            return set()
        txt = base64.b64decode(content_b64).decode("utf-8", errors="ignore")
        ids = set(re.findall(r"(?:youtu\.be/|youtube\.com/(?:watch\?v=|shorts/))([A-Za-z0-9_-]{11})", txt))
        return ids
    except Exception:
        return set()


def load_watched_state(state_file: Path = WATCHED_CHANNELS_STATE_FILE) -> dict[str, Any]:
    """Load persisted YouTube channel watcher state from JSON."""
    if state_file.exists():
        try:
            data = json.loads(state_file.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("channels", {})
                return data
        except Exception:
            pass
    return {"channels": {}}


def save_watched_state(
    state: dict[str, Any], state_file: Path = WATCHED_CHANNELS_STATE_FILE
) -> None:
    """Atomically persist YouTube channel watcher state."""
    state_file.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = state_file.with_suffix(".tmp")
    tmp_path.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp_path.replace(state_file)


def find_new_channel_videos(
    channel_id: str,
    cfg: dict[str, Any],
    entries: list[dict[str, str]],
    state: dict[str, Any],
    github_ids: Optional[set[str]] = None,
    include_waiting_auth: bool = False,
) -> list[dict[str, str]]:
    """Return unseen new channel uploads while safely seeding pre-automation history."""
    channels = state.setdefault("channels", {})
    ch_state = channels.setdefault(channel_id, {})
    seen = set(ch_state.get("seen_ids") or [])
    waiting_auth = set(ch_state.get("waiting_auth_ids") or [])
    seed_ids = set(cfg.get("seed_ids") or set())
    known = seen | seed_ids | (github_ids or set())

    cutoff = str(cfg.get("auto_detect_after") or "").strip()
    if not ch_state.get("initialized"):
        for ent in entries:
            vid = ent["video_id"]
            pub = ent.get("published", "")
            if vid in known or (cutoff and pub and pub < cutoff):
                seen.add(vid)
        ch_state["initialized"] = True

    seen |= seed_ids | (github_ids or set())
    if include_waiting_auth:
        waiting_auth.clear()

    new_entries: list[dict[str, str]] = []
    for ent in entries:
        vid = ent["video_id"]
        if vid in seen or vid in waiting_auth:
            continue
        pub = ent.get("published", "")
        if cutoff and pub and pub < cutoff:
            seen.add(vid)
            continue
        new_entries.append(ent)

    ch_state["seen_ids"] = sorted(seen)
    ch_state["waiting_auth_ids"] = sorted(waiting_auth)
    return new_entries


@dataclass
class Job:
    chat_id: int
    user_id: int
    message_id: int
    status_message_id: int
    source: str
    source_type: str  # "url" | "local_file" | "telegram_video"
    user_note: str = ""
    batch_label: str = ""
    temp_file: Optional[Path] = None
    cancelled: bool = False
    proc: Optional[subprocess.Popen[str]] = field(default=None, repr=False)
    on_complete: Optional[Callable[[bool, str], None]] = field(default=None, repr=False)


class VideoNotesBot:
    def __init__(self, api: TelegramAPI) -> None:
        self.api = api
        self.job_queue: queue.Queue[Job] = queue.Queue()
        self.active_jobs: dict[int, Job] = {}
        self.queued_jobs: dict[int, list[Job]] = {}
        self.lock = threading.Lock()
        self.watch_lock = threading.Lock()
        self.running = True
        self.workers: list[threading.Thread] = []

    def is_allowed(self, user_id: int) -> bool:
        if not ALLOWED_USER_IDS:
            return True
        return str(user_id) in ALLOWED_USER_IDS

    def register_commands(self) -> None:
        commands = [
            {"command": "start", "description": "Bot welcome & usage guide"},
            {"command": "notes", "description": "Generate full notes from a video link"},
            {"command": "watch", "description": "YouTube channel auto-watch status/check"},
            {"command": "status", "description": "Check tools & skill readiness"},
            {"command": "guides", "description": "List saved Markdown guides"},
            {"command": "latest", "description": "Send latest generated .md guide"},
            {"command": "cancel", "description": "Cancel active/queued job"},
            {"command": "help", "description": "Help & supported platforms"},
        ]
        try:
            self.api.call("setMyCommands", {"commands": commands}, timeout=15)
            log("Registered Telegram bot commands.")
        except Exception as e:
            log(f"Could not register bot commands: {e}")

    def start_workers(self) -> None:
        for i in range(MAX_CONCURRENT_JOBS):
            t = threading.Thread(
                target=self._worker_loop, name=f"worker-{i}", daemon=True
            )
            t.start()
            self.workers.append(t)

    def _worker_loop(self) -> None:
        while self.running:
            try:
                job = self.job_queue.get(timeout=1.0)
            except queue.Empty:
                continue
            try:
                with self.lock:
                    qlist = self.queued_jobs.get(job.chat_id, [])
                    if job in qlist:
                        qlist.remove(job)
                    if job.cancelled:
                        continue
                    self.active_jobs[job.chat_id] = job
                self._process_job(job)
            except Exception as e:
                log(f"Worker error for chat {job.chat_id}: {e}")
            finally:
                with self.lock:
                    if self.active_jobs.get(job.chat_id) is job:
                        self.active_jobs.pop(job.chat_id, None)
                if job.temp_file and job.temp_file.exists():
                    try:
                        job.temp_file.unlink()
                    except Exception:
                        pass
                self.job_queue.task_done()

    def _enqueue_job(
        self,
        chat_id: int,
        user_id: int,
        message_id: int,
        source: str,
        source_type: str,
        user_note: str = "",
        batch_label: str = "",
        temp_file: Optional[Path] = None,
        on_complete: Optional[Callable[[bool, str], None]] = None,
    ) -> bool:
        with self.lock:
            active = self.active_jobs.get(chat_id)
            queued = self.queued_jobs.get(chat_id, [])
            if (active and active.source == source) or any(
                j.source == source and not j.cancelled for j in queued
            ):
                self.api.send_message(
                    chat_id,
                    f"⏳ {batch_label}Ye video link already process/queue me hai — result aate hi bhej dunga!",
                    reply_to_message_id=message_id,
                    parse_mode=None,
                )
                if temp_file and temp_file.exists():
                    try:
                        temp_file.unlink()
                    except Exception:
                        pass
                return False

        qsize = self.job_queue.qsize()
        busy = len(self.active_jobs) >= MAX_CONCURRENT_JOBS
        initial = (
            f"⏳ {batch_label}Queue me add ho gaya (position #{qsize + 1})...\n🎬 Source: {source[:180]}"
            if busy or qsize > 0
            else f"🚀 {batch_label}Skill /video-link-to-notes-everything start ho rahi hai...\n🎬 Source: {source[:180]}"
        )
        sent = self.api.send_message(
            chat_id,
            initial,
            reply_to_message_id=message_id,
            parse_mode=None,
        )
        status_msg_id = (sent or {}).get("result", {}).get("message_id", 0)
        job = Job(
            chat_id=chat_id,
            user_id=user_id,
            message_id=message_id,
            status_message_id=status_msg_id,
            source=source,
            source_type=source_type,
            user_note=user_note,
            batch_label=batch_label,
            temp_file=temp_file,
            on_complete=on_complete,
        )
        with self.lock:
            self.queued_jobs.setdefault(chat_id, []).append(job)
        self.job_queue.put(job)
        return True

    def _process_job(self, job: Job) -> None:
        finished_notified = False

        def _notify_complete(ok: bool, reason: str) -> None:
            nonlocal finished_notified
            if finished_notified:
                return
            finished_notified = True
            if job.on_complete:
                try:
                    job.on_complete(ok, reason)
                except Exception as cb_err:
                    log(f"on_complete callback error: {cb_err}")

        agy_bin = shutil.which("agy")
        if not agy_bin:
            self.api.edit_message(
                job.chat_id,
                job.status_message_id,
                "❌ `agy` CLI nahi mila PATH me. Please check Antigravity CLI installation.",
            )
            _notify_complete(False, "agy_missing")
            return

        cleaned = cleanup_old_guides()
        if cleaned:
            log(f"Auto-cleaned {cleaned} old guide folder(s) (> {RETENTION_DAYS} days).")

        before_dirs = {
            p.name
            for p in OUTPUT_ROOT.iterdir()
            if p.is_dir() and p.name.startswith("yt_guide_")
        }
        started_at = time.time()
        run_ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        prompt = build_skill_prompt(job.source, job.source_type, job.user_note, run_ts)

        cmd = [
            agy_bin,
            "--output-format",
            "json",
            "--print-timeout",
            f"{JOB_TIMEOUT_SECONDS}s",
            "--dangerously-skip-permissions",
        ]
        if AGY_MODEL:
            cmd.extend(["--model", AGY_MODEL])
        cmd.append(f"--print={prompt}")

        log(
            f"Starting job chat={job.chat_id} type={job.source_type} source={job.source[:120]}"
        )
        self.api.edit_message(
            job.chat_id,
            job.status_message_id,
            f"⚙️ {job.batch_label}Processing video... [{render_progress_bar(4)}] 4% (0m 00s)\n"
            f"📍 Fetching video metadata...\n"
            f"🎬 {job.source[:160]}\n\n(Use /cancel to stop)",
        )

        stdout_file = TMPDIR / f"agy_out_{job.chat_id}_{int(started_at)}.txt"
        stderr_file = TMPDIR / f"agy_err_{job.chat_id}_{int(started_at)}.txt"

        try:
            with (
                stdout_file.open("w", encoding="utf-8") as fout,
                stderr_file.open("w", encoding="utf-8") as ferr,
            ):
                proc = subprocess.Popen(
                    cmd,
                    stdin=subprocess.DEVNULL,
                    stdout=fout,
                    stderr=ferr,
                    text=True,
                    cwd=str(OUTPUT_ROOT),
                    start_new_session=True,
                )
                job.proc = proc

                last_ping = time.time()
                while proc.poll() is None:
                    if job.cancelled:
                        try:
                            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
                        except Exception:
                            pass
                        time.sleep(1)
                        if proc.poll() is None:
                            try:
                                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
                            except Exception:
                                pass
                        self.api.edit_message(
                            job.chat_id, job.status_message_id, "🛑 Job cancelled."
                        )
                        _notify_complete(False, "cancelled")
                        return

                    elapsed = int(time.time() - started_at)
                    if elapsed >= 4 and stderr_file.exists():
                        try:
                            err_head = stderr_file.read_text(encoding="utf-8", errors="ignore")[:2048].lower()
                        except Exception:
                            err_head = ""
                        if "authentication required" in err_head or "visit the url to log in" in err_head:
                            try:
                                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
                            except Exception:
                                pass
                            self.api.edit_message(
                                job.chat_id,
                                job.status_message_id,
                                "🔐 Antigravity CLI (`agy`) logged in nahi hai.\n\n"
                                "Termux me ek baar ye command chalao aur browser se login complete karo:\n"
                                "agy login\n\n"
                                "Login complete hone ke baad `/watch check` bhejo ya video link dubara bhejo! 🚀",
                            )
                            log(f"Job agy auth required (early abort {elapsed}s) chat={job.chat_id}")
                            _notify_complete(False, "auth_required")
                            return

                    if elapsed > JOB_TIMEOUT_SECONDS + 30:
                        try:
                            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
                        except Exception:
                            pass
                        self.api.edit_message(
                            job.chat_id,
                            job.status_message_id,
                            f"⏱️ Timeout after {JOB_TIMEOUT_SECONDS}s. Chhota video link try karo ya /status check karo.",
                        )
                        _notify_complete(False, "timeout")
                        return
                        try:
                            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
                        except Exception:
                            pass
                        self.api.edit_message(
                            job.chat_id,
                            job.status_message_id,
                            f"⏱️ Timeout after {JOB_TIMEOUT_SECONDS}s. Chhota video link try karo ya /status check karo.",
                        )
                        return

                    if time.time() - last_ping >= 8:
                        self.api.send_chat_action(job.chat_id, "typing")
                        mins, secs = divmod(elapsed, 60)
                        pct, stage = estimate_job_progress(
                            before_dirs, started_at, elapsed
                        )
                        bar = render_progress_bar(pct)
                        self.api.edit_message(
                            job.chat_id,
                            job.status_message_id,
                            f"⚙️ {job.batch_label}Working... [{bar}] {pct}% ({mins}m {secs:02d}s)\n"
                            f"📍 {stage}\n"
                            f"🎬 {job.source[:140]}\n\n(Use /cancel to stop)",
                        )
                        last_ping = time.time()
                    time.sleep(2)

            raw_out = stdout_file.read_text(encoding="utf-8", errors="ignore")
            raw_err = stderr_file.read_text(encoding="utf-8", errors="ignore")
            reply, agy_error = parse_agy_output(raw_out)
            elapsed = int(time.time() - started_at)
            mins, secs = divmod(elapsed, 60)

            if agy_error:
                low_err = agy_error.lower()
                if "auth" in low_err or "login" in low_err:
                    friendly = (
                        "🔐 Antigravity CLI (`agy`) logged in nahi hai.\n\n"
                        "Termux me ek baar ye command chalao aur browser se login complete karo:\n"
                        "agy login\n\n"
                        "Uske baad dubara link bhejo — bot seedha chat wali skill chala dega! 🚀"
                    )
                else:
                    friendly = f"❌ Skill error: {agy_error}"
                self.api.edit_message(job.chat_id, job.status_message_id, friendly)
                log(f"Job agy error chat={job.chat_id}: {agy_error[:250]}")
                _notify_complete(
                    False,
                    "auth_required" if ("auth" in low_err or "login" in low_err) else "agy_error",
                )
                return

            if proc.returncode != 0 and not reply:
                err_tail = raw_err[-600:] if raw_err else "Unknown error"
                self.api.edit_message(
                    job.chat_id,
                    job.status_message_id,
                    f"❌ Skill failed (exit {proc.returncode}).\n\n{err_tail}",
                )
                log(
                    f"Job failed chat={job.chat_id} rc={proc.returncode}: {err_tail[:250]}"
                )
                _notify_complete(False, f"exit_{proc.returncode}")
                return

            guide_dir = find_new_guide_dir(before_dirs, started_at, reply)
            if guide_dir:
                def _on_upload_progress(done: int, total: int) -> None:
                    now_elapsed = int(time.time() - started_at)
                    em, es = divmod(now_elapsed, 60)
                    pct = 85 + round((done / max(1, total)) * 12)
                    bar = render_progress_bar(pct)
                    self.api.edit_message(
                        job.chat_id,
                        job.status_message_id,
                        f"☁️ {job.batch_label}Uploading screenshots... [{bar}] {pct}% ({em}m {es:02d}s)\n"
                        f"📍 {done}/{total} screenshots ready for .md",
                    )

                src_vid: Optional[Path] = None
                if job.source_type in ("local_file", "telegram_video"):
                    cand = Path(job.source)
                    if cand.exists():
                        src_vid = cand
                self.api.edit_message(
                    job.chat_id,
                    job.status_message_id,
                    f"📦 {job.batch_label}Packing .md file... [{render_progress_bar(85)}] 85% ({mins}m {secs:02d}s)\n"
                    f"📍 {'Compressing video & uploading to GitHub...' if src_vid else 'Preparing GitHub image links...'}",
                )
                self._send_guide_artifacts(
                    job.chat_id,
                    guide_dir,
                    on_progress=_on_upload_progress,
                    source_video=src_vid,
                )
                total_elapsed = int(time.time() - started_at)
                tm, ts = divmod(total_elapsed, 60)
                self.api.edit_message(
                    job.chat_id,
                    job.status_message_id,
                    f"✅ {job.batch_label}Done in {tm}m {ts:02d}s! [{render_progress_bar(100)}] 100%",
                )
                _notify_complete(True, "done")
            else:
                self.api.edit_message(
                    job.chat_id,
                    job.status_message_id,
                    f"⚠️ Done in {mins}m {secs:02d}s, but .md output folder nahi mila.",
                )
                log(
                    f"No new yt_guide_* directory detected in {OUTPUT_ROOT} for chat={job.chat_id}"
                )
                _notify_complete(False, "no_output_dir")

        finally:
            _notify_complete(False, "exception")
            job.proc = None
            for f in (stdout_file, stderr_file):
                try:
                    if f.exists():
                        f.unlink()
                except Exception:
                    pass

    def _send_guide_artifacts(
        self,
        chat_id: int,
        guide_dir: Path,
        on_progress: Optional[Callable[[int, int], None]] = None,
        source_video: Optional[Path] = None,
    ) -> None:
        # Send ONLY single self-contained formatted .md file(s) with embedded screenshots + transcript
        md_files = sorted(
            p for p in guide_dir.glob("*.md") if p.name != "ALL_GUIDES_INDEX.md"
        )
        for md in md_files:
            bundled: Optional[Path] = None
            try:
                if md.stat().st_size == 0:
                    continue
                bundled, img_count, has_tr, gh_url, vid_url = build_self_contained_md(
                    md, guide_dir, on_progress=on_progress, source_video=source_video
                )
                size_str = format_file_size(bundled.stat().st_size)
                if bundled.stat().st_size <= TELEGRAM_MAX_FILE_BYTES:
                    caption_parts = [
                        "🚀 Genius Trading Wallah",
                        f"📄 {md.name} ({size_str})",
                    ]
                    extras = []
                    if img_count:
                        extras.append(f"{img_count} screenshots")
                    if has_tr:
                        extras.append("full transcript")
                    if extras:
                        caption_parts.append("Includes: " + " + ".join(extras))
                    if vid_url:
                        caption_parts.append(f"▶️ Blog & Inline Video: {vid_url}")
                    if gh_url:
                        caption_parts.append(f"📄 GitHub MD: {gh_url}")
                    self.api.send_chat_action(chat_id, "upload_document")
                    self.api.send_document(
                        chat_id, bundled, caption="\n".join(caption_parts)
                    )
                    log(
                        f"Sent self-contained {md.name}: {size_str}, {img_count} imgs, transcript={has_tr}, gh={bool(gh_url)}"
                    )
                else:
                    # Safety fallback if an extremely long video exceeds Telegram's 50 MB limit
                    self.api.send_chat_action(chat_id, "upload_document")
                    self.api.send_document(
                        chat_id,
                        md,
                        caption=f"📄 {md.name} (inline bundle >50 MB, original .md sent)",
                    )
            except Exception as e:
                log(f"Failed sending self-contained guide {md.name}: {e}")
            finally:
                if bundled and bundled.exists():
                    try:
                        bundled.unlink()
                    except Exception:
                        pass

        # Optional separate photos ONLY if user explicitly sets MAX_PHOTOS > 0 in .env
        if MAX_PHOTOS > 0:
            shots = pick_key_screenshots(guide_dir, MAX_PHOTOS)
            uploadable_shots = [
                p for p in shots if p.stat().st_size <= TELEGRAM_MAX_PHOTO_BYTES
            ]
            for start in range(0, len(uploadable_shots), 10):
                batch = uploadable_shots[start : start + 10]
                if len(batch) >= 2:
                    album_items = [
                        (
                            shot,
                            f"📸 {shot.stem.replace('_', ' ').title()}"
                            if i == 0
                            else "",
                        )
                        for i, shot in enumerate(batch)
                    ]
                    try:
                        self.api.send_chat_action(chat_id, "upload_photo")
                        self.api.send_media_group(chat_id, album_items)
                        continue
                    except Exception as e:
                        log(f"sendMediaGroup fallback to single photos: {e}")
                for shot in batch:
                    try:
                        self.api.send_chat_action(chat_id, "upload_photo")
                        caption = f"📸 {shot.stem.replace('_', ' ').title()}"
                        self.api.send_photo(chat_id, shot, caption=caption)
                    except Exception as e:
                        log(f"Failed sending screenshot {shot.name}: {e}")

    def handle_update(self, update: dict[str, Any]) -> None:
        msg = update.get("message") or update.get("edited_message")
        if not msg:
            return
        chat = msg.get("chat") or {}
        chat_id = chat.get("id")
        if not isinstance(chat_id, int):
            return
        sender = msg.get("from") or {}
        user_id = sender.get("id", 0)
        message_id = msg.get("message_id", 0)

        if not self.is_allowed(user_id):
            self.api.send_message(
                chat_id,
                f"⛔ Access denied. Apna Telegram ID (`{user_id}`) `.env` ke `ALLOWED_USER_IDS` me add karo.",
                reply_to_message_id=message_id,
            )
            return

        with self.watch_lock:
            st = load_watched_state()
            if st.get("last_chat_id") != chat_id:
                st["last_chat_id"] = chat_id
                save_watched_state(st)

        text = (msg.get("text") or msg.get("caption") or "").strip()

        if text.startswith("/"):
            parts = text.split(maxsplit=1)
            cmd = parts[0].split("@")[0].lower()
            arg = parts[1].strip() if len(parts) > 1 else ""

            if cmd == "/start":
                welcome = (
                    "Namaste! Main **Genius Trading Wallah** ka *@videolinktonoteseverything_bot* hoon 🎬\n\n"
                    "Mujhe koi bhi video link bhejo (ya chhota video file upload karo) — main exact "
                    "`/video-link-to-notes-everything` skill chala ke aapko **EK SINGLE formatted `.md` file** bhejunga jiske andar sabkuch embedded hoga (koi alag photo spam nahi!):\n"
                    "• ⚡ 1-Min TL;DR Summary & Timestamp Index\n"
                    "• 📸 All Crisp Screenshots (`.md` ke andar embedded!)\n"
                    "• 🔗 Verified Links, GitHub Stars/README Commands, Mermaid Diagram\n"
                    "• 📋 Checklist, Glossary, FAQ & Cost Breakdown\n"
                    "• 📝 Full Verbatim Transcript (expandable section inside `.md`)\n\n"
                    "*Commands:*\n"
                    "/notes `<url>` — Notes banao (ya seedha link paste karo)\n"
                    "/watch — Dipeshkyd auto-watch status (`check` se abhi scan karo)\n"
                    "/status — Tools check karo (`agy`, `yt-dlp`, `ffmpeg`)\n"
                    "/guides — Saved guides list\n"
                    "/latest — Latest `.md` guide bhejo\n"
                    "/cancel — Active job roko\n"
                    "/help — Help & supported platforms"
                )
                self.api.send_message(chat_id, welcome, reply_to_message_id=message_id)
                return

            if cmd == "/watch":
                sub = arg.lower().strip()
                if sub in ("check", "scan", "now", "retry"):
                    self.api.send_message(
                        chat_id,
                        "🔍 *YouTube Channel Auto-Watcher* — abhi check kar raha hoon...",
                        reply_to_message_id=message_id,
                    )
                    threading.Thread(
                        target=self._check_watched_channels_once,
                        kwargs={"manual": True, "reply_chat_id": chat_id, "reply_message_id": message_id},
                        daemon=True,
                    ).start()
                    return
                with self.watch_lock:
                    st = load_watched_state()
                lines = ["📡 *YouTube Channel Auto-Watcher*", "⏱️ Schedule: daily at `9:00 PM (21:00)`", ""]
                for cid, cfg in WATCHED_YT_CHANNELS.items():
                    ch_st = (st.get("channels") or {}).get(cid, {})
                    seen_n = len(ch_st.get("seen_ids") or [])
                    wait_n = len(ch_st.get("waiting_auth_ids") or [])
                    last_chk = ch_st.get("last_checked_at") or "not yet"
                    lines.append(f"• [{cfg['name']}]({cfg['url']}) (`{cfg['handle']}`)")
                    lines.append(f"  ID: `{cid}` | Seeded/Done: `{seen_n}` | Waiting Auth: `{wait_n}`")
                    lines.append(f"  Last Check: `{last_chk}`")
                lines.append("\nAbhi scan karne ke liye `/watch check` bhejo.")
                self.api.send_message(chat_id, "\n".join(lines), reply_to_message_id=message_id)
                return

            if cmd == "/help":
                help_text = (
                    "📘 *Supported Video Sources:*\n"
                    "• YouTube (Shorts & Long videos)\n"
                    "• Instagram Reels / Posts\n"
                    "• Facebook, X/Twitter, TikTok, Reddit, Vimeo\n"
                    "• Google Drive / direct `.mp4` URLs\n"
                    "• 1,000+ `yt-dlp` supported websites\n"
                    "• Direct Telegram video upload (max 20 MB)\n\n"
                    "Bas link bhejo (e.g. `https://youtu.be/...`) — ek saath **kitne bhi links** paste kar sakte ho (no limit), bot ek-ek karke sab process karega!\n"
                    "Optional note bhi saath me likh sakte ho (e.g. `https://youtu.be/... English me chahiye`)."
                )
                self.api.send_message(chat_id, help_text, reply_to_message_id=message_id)
                return

            if cmd == "/status":
                self.api.send_message(
                    chat_id, format_status_text(), reply_to_message_id=message_id
                )
                return

            if cmd == "/guides":
                guides = list_saved_guides()[:15]
                if not guides:
                    self.api.send_message(
                        chat_id,
                        "Abhi tak koi guide save nahi hui hai. Ek video link bhejo!",
                        reply_to_message_id=message_id,
                    )
                    return
                lines = ["📚 *Recent Saved Guides:*", ""]
                for i, g in enumerate(guides, 1):
                    dt = datetime.fromtimestamp(g.stat().st_mtime).strftime(
                        "%d %b %H:%M"
                    )
                    lines.append(f"{i}. `{g.name}` ({dt})")
                lines.append("\nLatest file pane ke liye `/latest` bhejo.")
                self.api.send_message(
                    chat_id, "\n".join(lines), reply_to_message_id=message_id
                )
                return

            if cmd == "/latest":
                guides = list_saved_guides()
                if not guides:
                    self.api.send_message(
                        chat_id,
                        "Koi saved guide nahi mili.",
                        reply_to_message_id=message_id,
                    )
                    return
                latest = guides[0]
                bundled: Optional[Path] = None
                try:
                    bundled, img_count, has_tr, gh_url, _vid_url = build_self_contained_md(
                        latest, latest.parent
                    )
                    size_str = format_file_size(bundled.stat().st_size)
                    caption = f"📄 Latest Guide: {latest.name} ({size_str})"
                    if img_count or has_tr:
                        parts = []
                        if img_count:
                            parts.append(f"{img_count} screenshots")
                        if has_tr:
                            parts.append("full transcript")
                        caption += "\nIncludes: " + " + ".join(parts)
                    if gh_url:
                        caption += f"\n🌐 View with images: {gh_url}"
                    target = (
                        bundled
                        if bundled.stat().st_size <= TELEGRAM_MAX_FILE_BYTES
                        else latest
                    )
                    self.api.send_document(chat_id, target, caption=caption)
                finally:
                    if bundled and bundled.exists():
                        try:
                            bundled.unlink()
                        except Exception:
                            pass
                return

            if cmd == "/cancel":
                cancelled_any = False
                with self.lock:
                    active = self.active_jobs.get(chat_id)
                    if active:
                        active.cancelled = True
                        cancelled_any = True
                    qlist = self.queued_jobs.get(chat_id, [])
                    for qj in list(qlist):
                        qj.cancelled = True
                        cancelled_any = True
                    self.queued_jobs[chat_id] = []
                self.api.send_message(
                    chat_id,
                    "🛑 Cancel request bhej di."
                    if cancelled_any
                    else "Abhi koi active ya queued job nahi hai.",
                    reply_to_message_id=message_id,
                )
                return

            if cmd == "/notes":
                if not arg:
                    self.api.send_message(
                        chat_id,
                        "Usage: `/notes https://youtu.be/...` ya seedha link paste karo.",
                        reply_to_message_id=message_id,
                    )
                    return
                text = arg
            else:
                self.api.send_message(
                    chat_id,
                    "Unknown command. `/help` dekho ya seedha video link bhejo.",
                    reply_to_message_id=message_id,
                )
                return

        video_obj = msg.get("video") or msg.get("video_note")
        doc_obj = msg.get("document")
        if not video_obj and doc_obj:
            mime = (doc_obj.get("mime_type") or "").lower()
            fname = (doc_obj.get("file_name") or "").lower()
            if mime.startswith("video/") or fname.endswith(
                (".mp4", ".mov", ".mkv", ".webm", ".m4v")
            ):
                video_obj = doc_obj

        if video_obj:
            file_id = video_obj.get("file_id")
            if not file_id:
                return
            ext = ".mp4"
            fname = video_obj.get("file_name") or ""
            if "." in fname:
                ext = "." + fname.rsplit(".", 1)[1].lower()
            dest = TMPDIR / f"tg_video_{chat_id}_{message_id}{ext}"
            try:
                self.api.send_chat_action(chat_id, "typing")
                self.api.download_file(file_id, dest)
            except Exception as e:
                self.api.send_message(
                    chat_id,
                    f"❌ Video download failed: {e}",
                    reply_to_message_id=message_id,
                    parse_mode=None,
                )
                return
            self._enqueue_job(
                chat_id=chat_id,
                user_id=user_id,
                message_id=message_id,
                source=str(dest),
                source_type="telegram_video",
                user_note=text,
                temp_file=dest,
            )
            return

        sources = extract_all_sources(text)
        if sources:
            note = strip_sources_from_text(text, sources)
            total = len(sources)
            if total > 1:
                self.api.send_message(
                    chat_id,
                    f"📥 *{total} links mile!* Ek-ek karke sequentially sab process honge (zero skip, all rules applied).",
                    reply_to_message_id=message_id,
                )
            for idx, (src, src_type) in enumerate(sources, 1):
                label = f"[{idx}/{total}] " if total > 1 else ""
                self._enqueue_job(
                    chat_id=chat_id,
                    user_id=user_id,
                    message_id=message_id,
                    source=src,
                    source_type=src_type,
                    user_note=note,
                    batch_label=label,
                )
            return

        self.api.send_message(
            chat_id,
            "Mujhe koi video link (YouTube, Instagram, FB, X, TikTok, Drive, etc.) ya video file bhejo — main uski full Markdown guide bana dunga! 🎬\n\nHelp ke liye /help bhejo.",
            reply_to_message_id=message_id,
            parse_mode=None,
        )

    def _inbox_loop(self) -> None:
        """Watch queue_inbox/*.json so external batch drops run 1-by-1 through the same queue."""
        inbox_dir = BASE_DIR / "queue_inbox"
        inbox_dir.mkdir(parents=True, exist_ok=True)
        while self.running:
            try:
                files = sorted(inbox_dir.glob("*.json"))
                for jf in files:
                    try:
                        data = json.loads(jf.read_text(encoding="utf-8"))
                        jf.unlink()
                    except Exception as e:
                        log(f"Inbox read error for {jf.name}: {e}")
                        continue
                    chat_id = int(data["chat_id"])
                    urls = [str(u).strip() for u in (data.get("urls") or []) if str(u).strip()]
                    note = str(data.get("user_note") or "").strip()
                    banner = str(data.get("banner") or "").strip()
                    if banner and urls:
                        try:
                            self.api.send_message(chat_id, banner)
                        except Exception as e:
                            log(f"Inbox banner send warning: {e}")
                    total = len(urls)
                    explicit_stype = str(data.get("source_type") or "").strip()
                    for idx, u in enumerate(urls, 1):
                        lbl = f"[{idx}/{total}] " if total > 1 else ""
                        stype = explicit_stype or ("local_file" if u.startswith("/") else "url")
                        self._enqueue_job(
                            chat_id=chat_id,
                            user_id=chat_id,
                            message_id=0,
                            source=u,
                            source_type=stype,
                            user_note=note,
                            batch_label=lbl,
                        )
            except Exception as e:
                log(f"Inbox loop warning: {e}")
            time.sleep(3)

    def _get_notify_chat_ids(self) -> list[int]:
        if ALLOWED_CHAT_IDS:
            return list(ALLOWED_CHAT_IDS)
        ids = [int(u) for u in ALLOWED_USER_IDS if u.lstrip("-").isdigit()]
        if ids:
            return ids
        st = load_watched_state()
        last_cid = st.get("last_chat_id")
        return [int(last_cid)] if isinstance(last_cid, int) else []

    def _check_watched_channels_once(
        self,
        manual: bool = False,
        reply_chat_id: Optional[int] = None,
        reply_message_id: int = 0,
    ) -> None:
        if not WATCHED_YT_CHANNELS:
            return
        targets = [reply_chat_id] if reply_chat_id else self._get_notify_chat_ids()
        if not targets:
            log("YT watcher skipped enqueue: no ALLOWED_CHAT_IDS / ALLOWED_USER_IDS / last_chat_id set.")
            return

        total_queued = 0
        for cid, cfg in WATCHED_YT_CHANNELS.items():
            try:
                entries = fetch_youtube_rss(cid, timeout=20)
                gh_ids = fetch_github_folder_video_ids(cfg.get("folder", ""))
                with self.watch_lock:
                    state = load_watched_state()
                    ch_st = state.setdefault("channels", {}).setdefault(cid, {})
                    in_flight = set(ch_st.get("in_flight_ids") or [])
                    new_entries = find_new_channel_videos(
                        cid,
                        cfg,
                        entries,
                        state,
                        github_ids=gh_ids,
                        include_waiting_auth=manual,
                    )
                    new_entries = [e for e in new_entries if e["video_id"] not in in_flight]
                    ch_st["last_checked_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    for ent in new_entries:
                        in_flight.add(ent["video_id"])
                    ch_st["in_flight_ids"] = sorted(in_flight)
                    save_watched_state(state)

                for ent in new_entries:
                    vid = ent["video_id"]
                    title = ent["title"]
                    pub = ent.get("published") or datetime.now().strftime("%Y-%m-%d")
                    url = ent["url"]
                    note = (
                        f"Auto-detected new upload from {cfg['name']} ({cfg['handle']}), "
                        f"published {pub}. Title: {title}. Save in {cfg['folder']} folder."
                    )
                    banner = (
                        f"🔔 *New Upload Detected on {cfg['name']}!*\n"
                        f"📺 {title}\n"
                        f"📅 Upload Date: `{pub}`\n"
                        f"🔗 {url}\n\n"
                        "⚙️ Auto-generating notes + screenshots & publishing to GitHub..."
                    )
                    for target_chat in targets:
                        try:
                            self.api.send_message(target_chat, banner)
                        except Exception as msg_err:
                            log(f"YT watcher banner send error: {msg_err}")

                        def _make_cb(channel_id: str, video_id: str):
                            def _on_done(ok: bool, reason: str) -> None:
                                with self.watch_lock:
                                    st = load_watched_state()
                                    cst = st.setdefault("channels", {}).setdefault(channel_id, {})
                                    inf = set(cst.get("in_flight_ids") or [])
                                    inf.discard(video_id)
                                    cst["in_flight_ids"] = sorted(inf)
                                    seen = set(cst.get("seen_ids") or [])
                                    wait_a = set(cst.get("waiting_auth_ids") or [])
                                    if ok:
                                        seen.add(video_id)
                                        wait_a.discard(video_id)
                                    elif reason == "auth_required":
                                        wait_a.add(video_id)
                                    cst["seen_ids"] = sorted(seen)
                                    cst["waiting_auth_ids"] = sorted(wait_a)
                                    save_watched_state(st)
                            return _on_done

                        enqueued = self._enqueue_job(
                            chat_id=target_chat,
                            user_id=target_chat,
                            message_id=0,
                            source=url,
                            source_type="url",
                            user_note=note,
                            batch_label="[Auto-YT] ",
                            on_complete=_make_cb(cid, vid),
                        )
                        if not enqueued:
                            with self.watch_lock:
                                st = load_watched_state()
                                cst = st.setdefault("channels", {}).setdefault(cid, {})
                                inf = set(cst.get("in_flight_ids") or [])
                                inf.discard(vid)
                                cst["in_flight_ids"] = sorted(inf)
                                save_watched_state(st)
                        else:
                            total_queued += 1
            except Exception as e:
                log(f"YT channel watcher error ({cfg.get('name', cid)}): {e}")

        if manual and reply_chat_id and total_queued == 0:
            self.api.send_message(
                reply_chat_id,
                "✅ Sab watched channels check ho gaye — koi naya pending video nahi mila.",
                reply_to_message_id=reply_message_id,
            )

    def _youtube_channel_watcher_loop(self) -> None:
        """Poll watched YouTube channels via Atom RSS every YT_WATCH_INTERVAL_SECONDS."""
        with self.watch_lock:
            st = load_watched_state()
            changed = False
            for ch_st in (st.get("channels") or {}).values():
                if ch_st.get("in_flight_ids"):
                    ch_st["in_flight_ids"] = []
                    changed = True
            if changed:
                save_watched_state(st)

        for _ in range(5):
            if not self.running:
                return
            time.sleep(1)
        while self.running:
            now = datetime.now()
            target = now.replace(hour=21, minute=0, second=0, microsecond=0)
            if now >= target:
                target += timedelta(days=1)
            wait_secs = int((target - now).total_seconds())
            for _ in range(wait_secs):
                if not self.running:
                    return
                time.sleep(1)
            if self.running:
                self._check_watched_channels_once(manual=False)

    def _code_backup_loop(self) -> None:
        """Realtime watcher: push safe bot folder + SKILL.md changes to GitHub every 12s."""
        try:
            import sync_bot_to_github  # local helper in BASE_DIR
        except Exception as e:
            log(f"Realtime code backup unavailable: {e}")
            return
        while self.running:
            try:
                sync_bot_to_github.sync_once(quiet=True)
            except Exception as e:
                log(f"Realtime code backup warning: {e}")
            for _ in range(12):
                if not self.running:
                    break
                time.sleep(1)

    def run(self) -> None:
        me = self.api.call("getMe", timeout=15)
        result = me.get("result") or {}
        log(f"Connected as @{result.get('username')} ({result.get('first_name')})")
        log(f"Skill path: {SKILL_PATH} (exists={SKILL_PATH.exists()})")
        log(f"Output root: {OUTPUT_ROOT}")

        try:
            wh = self.api.call("getWebhookInfo", timeout=15).get("result") or {}
            if wh.get("url"):
                log("Clearing existing webhook so polling works...")
                self.api.call("deleteWebhook", {"drop_pending_updates": False}, timeout=15)
        except Exception as e:
            log(f"Webhook check warning: {e}")

        self.register_commands()
        self.start_workers()
        threading.Thread(target=self._inbox_loop, name="inbox-watcher", daemon=True).start()
        threading.Thread(target=self._youtube_channel_watcher_loop, name="yt-channel-watcher", daemon=True).start()
        threading.Thread(target=self._code_backup_loop, name="github-code-sync", daemon=True).start()

        offset: Optional[int] = None
        last_409_log = 0.0
        while self.running:
            try:
                params: dict[str, Any] = {
                    "timeout": 30,
                    "allowed_updates": ["message", "edited_message"],
                }
                if offset is not None:
                    params["offset"] = offset
                data = self.api.call("getUpdates", params, timeout=45)
                for upd in data.get("result", []):
                    offset = upd["update_id"] + 1
                    try:
                        self.handle_update(upd)
                    except Exception as e:
                        log(f"Error handling update {upd.get('update_id')}: {e}")
            except KeyboardInterrupt:
                break
            except Exception as e:
                msg = str(e)
                if "HTTP 409" in msg:
                    now = time.time()
                    if now - last_409_log >= 60:
                        log(f"Polling error (throttled): {msg}")
                        last_409_log = now
                else:
                    log(f"Polling error: {msg}")
                time.sleep(3)

        log("Bot shutting down.")


def main() -> int:
    if not BOT_TOKEN or BOT_TOKEN == "YOUR_TELEGRAM_BOT_TOKEN_HERE":
        print("ERROR: Set BOT_TOKEN in .env before running bot.py", file=sys.stderr)
        return 1

    api = TelegramAPI(BOT_TOKEN)
    bot = VideoNotesBot(api)

    def _stop(_sig: int, _frame: Any) -> None:
        bot.running = False

    signal.signal(signal.SIGINT, _stop)
    signal.signal(signal.SIGTERM, _stop)

    bot.run()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
