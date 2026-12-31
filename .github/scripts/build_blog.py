#!/usr/bin/env python3
"""Build static HTML Blog + Inline Video Player site (_site/) from video-link-to-notes-everything."""

import html
import json
import pathlib
import re
import shutil
from datetime import datetime

REPO_SLUG = "Satyenderparihar/projects-manager"
PAGES_BASE = "/projects-manager"
NOTES_SUBDIR = "video-link-to-notes/video-link-to-notes-everything-notes"

DEDICATED_META = {
    "Dipeshkyd": {
        "title": "🎬 Dipeshkyd — AI Automation & Documentary Series",
        "desc": "Step-by-step Android & AI automation tutorials by @Dipeshkyd",
        "badge": "📺 YouTube Series",
    },
    "Bypass_Earning": {
        "title": "💰 Bypass Earning — Ads & App Automation Series",
        "desc": "Unity Ads & app automation guides by @BypassEranig-f3k",
        "badge": "📺 YouTube Series",
    },
    "DZ_Automation": {
        "title": "🤖 DZ Automation — AI Video & Documentary Systems",
        "desc": "Claude AI & documentary automation tutorials by @DZAutomation1",
        "badge": "📺 YouTube Series",
    },
    "File_Transfer": {
        "title": "📁 File Transfer — Wireless & Auto-Sync Guides",
        "desc": "Zero-cloud phone-to-laptop sync & wireless transfer tools",
        "badge": "🔄 Tool Guides",
    },
    "Prompts": {
        "title": "✨ Prompts — AI Video, Image & Flow Command Libraries",
        "desc": "Google Flow, shop reveal & AI video/automation prompt packs",
        "badge": "✨ Prompt Library",
    },
    "Voice_Studio": {
        "title": "🎙️ Voice Studio — Voice Cloning, Dubbing & AI Audio Tools",
        "desc": "VoiceStudio, VoxCPM, voice cloning, TTS, dubbing & ElevenLabs free alternatives",
        "badge": "🎙️ Voice Studio",
    },
    "Instagram_Automation": {
        "title": "📸 Instagram Automation — LinkDM, Comment-to-DM & Growth Flows",
        "desc": "LinkDM Auto-DM, @gtwdecode keyword triggers, DM templates & self-hosted OpenReply guides",
        "badge": "📸 IG Automation",
    },
}

COMMON_CSS = """
:root {
  --bg: #0b0f17;
  --surface: #121826;
  --surface-2: #182133;
  --border: #243047;
  --text: #e6edf7;
  --muted: #93a4bd;
  --accent: #3b82f6;
  --accent-2: #60a5fa;
  --green: #10b981;
  --code-bg: #0d1320;
}
html[data-theme="light"] {
  --bg: #f6f8fb;
  --surface: #ffffff;
  --surface-2: #eef2f7;
  --border: #d8e1ee;
  --text: #111827;
  --muted: #4b5563;
  --accent: #2563eb;
  --accent-2: #1d4ed8;
  --green: #059669;
  --code-bg: #f1f5f9;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Devanagari", sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
}
a { color: var(--accent-2); text-decoration: none; }
a:hover { text-decoration: underline; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  backdrop-filter: blur(12px);
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  border-bottom: 1px solid var(--border);
  padding: 10px 16px;
}
.topbar-inner {
  max-width: 980px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.brand {
  font-weight: 700;
  font-size: 15px;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}
.nav-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
.btn:hover { background: var(--surface-2); text-decoration: none; }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.wrap { max-width: 980px; margin: 0 auto; padding: 20px 16px 56px; }
.crumb { font-size: 13px; color: var(--muted); margin-bottom: 14px; }
.hero {
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--surface)), var(--surface));
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 20px;
  margin-bottom: 22px;
}
.hero h1 { margin: 0 0 8px; font-size: clamp(22px, 4vw, 30px); line-height: 1.25; }
.hero p { margin: 0; color: var(--muted); font-size: 14px; }
.stats { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text);
}
.pill.live { border-color: color-mix(in srgb, var(--green) 50%, var(--border)); color: var(--green); }
.search-box {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 15px;
  margin-bottom: 20px;
  outline: none;
}
.search-box:focus { border-color: var(--accent); }
.section-title { font-size: 18px; margin: 26px 0 12px; display: flex; align-items: center; gap: 8px; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 14px;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform .15s ease, border-color .15s ease;
}
.card:hover { transform: translateY(-2px); border-color: var(--accent); }
.thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: var(--surface-2);
  display: block;
}
.card-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.card-title { font-size: 15px; font-weight: 700; color: var(--text); line-height: 1.35; }
.card-meta { font-size: 12px; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; }
.card-links { margin-top: auto; padding-top: 8px; display: flex; gap: 8px; flex-wrap: wrap; }
.player-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 14px;
  margin-bottom: 22px;
}
.player-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  font-size: 13px;
  color: var(--muted);
}
.player-box {
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}
.player-box video {
  width: 100%;
  max-height: 76vh;
  display: block;
  outline: none;
}
.yt-frame {
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  display: block;
}
.ig-frame {
  width: 100%;
  max-width: 420px;
  height: 580px;
  border: 0;
  display: block;
  background: #fff;
}
.article {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: clamp(16px, 3vw, 28px);
}
.article h1, .article h2, .article h3 { line-height: 1.3; margin-top: 1.4em; }
.article h1:first-child { margin-top: 0; }
.article img {
  max-width: 100%;
  max-height: 78vh;
  width: auto;
  height: auto;
  border-radius: 12px;
  border: 1px solid var(--border);
  display: block;
  margin: 12px auto;
}
.article table {
  width: 100%;
  border-collapse: collapse;
  display: block;
  overflow-x: auto;
  margin: 14px 0;
  font-size: 14px;
}
.article th, .article td {
  border: 1px solid var(--border);
  padding: 8px 10px;
  text-align: left;
  white-space: nowrap;
}
.article th { background: var(--surface-2); }
.article blockquote {
  margin: 14px 0;
  padding: 10px 14px;
  border-left: 4px solid var(--accent);
  background: var(--surface-2);
  border-radius: 0 10px 10px 0;
}
.article pre {
  position: relative;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px;
  overflow-x: auto;
  font-size: 13px;
}
.article code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  background: var(--surface-2);
  padding: 2px 5px;
  border-radius: 5px;
  font-size: 0.9em;
}
.article pre code { background: transparent; padding: 0; }
.copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}
.article details {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 14px;
  margin-top: 14px;
}
.article summary { cursor: pointer; font-weight: 600; }
.mermaid { background: #fff; border-radius: 12px; padding: 12px; overflow-x: auto; margin: 14px 0; }
"""

THEME_JS = """
<script>
(function() {
  const saved = localStorage.getItem('gtw_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  const nxt = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nxt);
  localStorage.setItem('gtw_theme', nxt);
}
</script>
"""


def extract_title(md_text: str, fallback: str) -> str:
    for ln in md_text.splitlines()[:15]:
        s = ln.strip()
        if s.startswith("# "):
            return s[2:].strip()
    return fallback.replace("_", " ").title()


def extract_upload_date(md_text: str) -> tuple[str, str]:
    for ln in md_text.splitlines()[:45]:
        if "upload date" not in ln.lower() and "uploaded" not in ln.lower():
            continue
        clean = ln.replace("`", " ")
        m_iso = re.search(r"\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b", clean)
        if m_iso:
            try:
                dt = datetime(int(m_iso.group(1)), int(m_iso.group(2)), int(m_iso.group(3)))
                return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
            except ValueError:
                pass
        m_dmy = re.search(r"\b(\d{1,2})\s+([A-Za-z]{3,9})\s+(20\d{2})\b", clean)
        if m_dmy:
            raw = f"{m_dmy.group(1)} {m_dmy.group(2)} {m_dmy.group(3)}"
            for fmt in ("%d %B %Y", "%d %b %Y"):
                try:
                    dt = datetime.strptime(raw, fmt)
                    return dt.strftime("%Y-%m-%d"), dt.strftime("%d %b %Y")
                except ValueError:
                    pass
    return "0000-00-00", "—"


def extract_duration(md_text: str) -> str:
    for ln in md_text.splitlines()[:45]:
        if "duration" in ln.lower():
            m = re.search(r"\b(\d{1,2}:\d{2}(?::\d{2})?)\b", ln)
            if m:
                return m.group(1)
    return ""


def extract_source_url(md_text: str) -> str:
    for ln in md_text.splitlines()[:45]:
        low = ln.lower()
        if "source file" in low or "open formatted guide on github" in low or "github.io" in low:
            continue
        if any(k in low for k in ("source url", "source video", "watch video", "video url", "watch url", "original video")):
            m_md = re.search(r"\((https?://[^)\s]+)\)", ln)
            if m_md:
                return m_md.group(1).strip()
            m_raw = re.search(r"(https?://[^\s|)>]+)", ln)
            if m_raw:
                return m_raw.group(1).strip()
    return ""


def extract_yt_id(url: str) -> str:
    m = re.search(r"(?:youtu\.be/|youtube\.com/(?:watch\?v=|shorts/|embed/))([A-Za-z0-9_-]{11})", url)
    return m.group(1) if m else ""


def extract_ig_reel_code(url: str) -> str:
    m = re.search(r"instagram\.com/(?:reel|p)/([A-Za-z0-9_-]+)", url)
    return m.group(1) if m else ""


def build_player_html(slug: str, source_url: str, has_mp4: bool, first_shot_rel: str) -> str:
    if has_mp4:
        mp4_src = f"{PAGES_BASE}/video-archive/{slug}.mp4"
        poster_attr = f' poster="{html.escape(first_shot_rel)}"' if first_shot_rel else ""
        return f"""
<div class="player-card" id="video">
  <div class="player-head">
    <span>🎬 <strong>Embedded Short Video</strong> · Compressed Faststart MP4 (Zero Download)</span>
    <span class="pill live">▶️ Inline Player</span>
  </div>
  <div class="player-box">
    <video controls playsinline preload="metadata"{poster_attr}>
      <source src="{html.escape(mp4_src)}" type="video/mp4">
      Your browser does not support HTML5 video.
    </video>
  </div>
</div>"""
    yt_id = extract_yt_id(source_url)
    if yt_id:
        return f"""
<div class="player-card" id="video">
  <div class="player-head">
    <span>📺 <strong>Embedded YouTube Video</strong></span>
    <a class="btn" href="{html.escape(source_url)}" target="_blank" rel="noopener">Open on YouTube ↗</a>
  </div>
  <div class="player-box">
    <iframe class="yt-frame" src="https://www.youtube-nocookie.com/embed/{yt_id}?rel=0" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
  </div>
</div>"""
    ig_code = extract_ig_reel_code(source_url)
    if ig_code:
        return f"""
<div class="player-card" id="video">
  <div class="player-head">
    <span>📱 <strong>Embedded Instagram Reel</strong></span>
    <a class="btn" href="{html.escape(source_url)}" target="_blank" rel="noopener">Open on Instagram ↗</a>
  </div>
  <div class="player-box">
    <iframe class="ig-frame" src="https://www.instagram.com/reel/{ig_code}/embed/" allowtransparency="true" allowfullscreen></iframe>
  </div>
</div>"""
    if source_url:
        return f"""
<div class="player-card" id="video">
  <div class="player-head">
    <span>🎬 <strong>Source Video</strong></span>
    <a class="btn primary" href="{html.escape(source_url)}" target="_blank" rel="noopener">▶️ Open Original Video ↗</a>
  </div>
</div>"""
    return ""


def rewrite_md_for_blog(md_text: str, rel_subpath: str) -> str:
    # Point GitHub raw screenshot URLs to local copied screenshots/ inside the blog folder
    raw_prefix = f"https://raw.githubusercontent.com/{REPO_SLUG}/main/{NOTES_SUBDIR}/{rel_subpath}/screenshots/"
    md_text = md_text.replace(raw_prefix, "screenshots/")
    # Also rewrite absolute local output/.../screenshots/ if any remained
    md_text = re.sub(r"\(/[^\s)]*/screenshots/([^)\s]+)\)", r"(screenshots/\1)", md_text)
    # Remove file:// transcript dead link on web blog (keep full transcript section below!)
    md_text = re.sub(r"\[full_transcript\.txt\]\(file://[^)]+\)", "`full_transcript.txt` *(see expandable section at bottom)*", md_text)
    return md_text


def render_guide_page(
    guide_dir: pathlib.Path,
    out_dir: pathlib.Path,
    rel_subpath: str,
    category: str,
    has_mp4: bool,
) -> dict:
    mds = sorted(guide_dir.glob("*.md"))
    md_file = mds[0]
    md_raw = md_file.read_text(encoding="utf-8", errors="ignore")
    title = extract_title(md_raw, guide_dir.name)
    iso_dt, disp_dt = extract_upload_date(md_raw)
    dur = extract_duration(md_raw)
    source_url = extract_source_url(md_raw)

    out_dir.mkdir(parents=True, exist_ok=True)
    shots_src = guide_dir / "screenshots"
    first_shot_rel = ""
    if shots_src.exists():
        shots_dst = out_dir / "screenshots"
        if shots_dst.exists():
            shutil.rmtree(shots_dst)
        shutil.copytree(shots_src, shots_dst)
        imgs = sorted(p.name for p in shots_dst.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
        if imgs:
            first_shot_rel = f"screenshots/{imgs[0]}"

    md_clean = rewrite_md_for_blog(md_raw, rel_subpath)
    md_json = json.dumps(md_clean).replace("</", "<\\/")
    player_html = build_player_html(guide_dir.name, source_url, has_mp4, first_shot_rel)

    gh_md_url = f"https://github.com/{REPO_SLUG}/blob/main/{NOTES_SUBDIR}/{rel_subpath}/{md_file.name}"
    parent_href = f"{PAGES_BASE}/{NOTES_SUBDIR}/{category}/" if category else f"{PAGES_BASE}/"
    parent_label = category.replace("_", " ") if category else "All Guides"

    page_html = f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)} — Genius Trading Wallah</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css" />
  <style>{COMMON_CSS}</style>
  {THEME_JS}
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="{PAGES_BASE}/">🚀 Genius Trading Wallah</a>
      <div class="nav-actions">
        <a class="btn" href="{parent_href}">⬅️ {html.escape(parent_label)}</a>
        <a class="btn" href="{html.escape(gh_md_url)}" target="_blank" rel="noopener">📄 GitHub MD</a>
        <a class="btn" href="https://t.me/videolinktonoteseverything_bot" target="_blank" rel="noopener">🤖 Telegram Bot</a>
        <button class="btn" type="button" onclick="toggleTheme()">🌓 Theme</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <div class="crumb">
      <a href="{PAGES_BASE}/">Home</a> / {f'<a href="{parent_href}">{html.escape(category)}</a> / ' if category else ''}<span>{html.escape(guide_dir.name)}</span>
    </div>
    {player_html}
    <article class="article" id="content">Loading guide...</article>
  </main>
  <script id="md-source" type="application/json">{md_json}</script>
  <script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/lib/highlight.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>
  <script>
    (function() {{
      const mdText = JSON.parse(document.getElementById('md-source').textContent);
      marked.setOptions({{ breaks: false, gfm: true }});
      const container = document.getElementById('content');
      container.innerHTML = marked.parse(mdText);

      // Convert ```mermaid code blocks into .mermaid divs
      container.querySelectorAll('pre code.language-mermaid').forEach(code => {{
        const pre = code.parentElement;
        const div = document.createElement('div');
        div.className = 'mermaid';
        div.textContent = code.textContent;
        pre.replaceWith(div);
      }});

      // Add copy buttons & syntax highlight
      container.querySelectorAll('pre code').forEach(block => {{
        if (window.hljs) hljs.highlightElement(block);
        const pre = block.parentElement;
        const btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.textContent = 'Copy';
        btn.onclick = async () => {{
          try {{
            await navigator.clipboard.writeText(block.textContent);
            btn.textContent = 'Copied!';
            setTimeout(() => btn.textContent = 'Copy', 1400);
          }} catch (_) {{}}
        }};
        pre.appendChild(btn);
      }});

      if (window.mermaid) {{
        mermaid.initialize({{ startOnLoad: false, theme: 'default' }});
        mermaid.run({{ querySelector: '.mermaid' }});
      }}
    }})();
  </script>
</body>
</html>
"""
    (out_dir / "index.html").write_text(page_html, encoding="utf-8")
    return {
        "slug": guide_dir.name,
        "title": title,
        "iso_dt": iso_dt,
        "disp_dt": disp_dt,
        "dur": dur,
        "category": category,
        "rel_subpath": rel_subpath,
        "href": f"{PAGES_BASE}/{NOTES_SUBDIR}/{rel_subpath}/",
        "gh_url": gh_md_url,
        "thumb": f"{PAGES_BASE}/{NOTES_SUBDIR}/{rel_subpath}/{first_shot_rel}" if first_shot_rel else "",
        "has_mp4": has_mp4,
        "has_yt": bool(extract_yt_id(source_url)),
    }


def render_cards(items: list[dict]) -> str:
    if not items:
        return "<p style='color:var(--muted)'>No guides yet.</p>"
    cards = []
    for it in items:
        badge = "🎬 Inline MP4" if it["has_mp4"] else ("📺 YouTube Embed" if it["has_yt"] else ("✨ Prompt Pack" if it["category"] == "Prompts" else "📱 Reel / Guide"))
        if it["thumb"]:
            thumb_html = f'<img class="thumb" loading="lazy" src="{html.escape(it["thumb"])}" alt="{html.escape(it["title"])}" />'
        else:
            thumb_html = f'<div class="thumb" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1e3a8a,#312e81);color:#e0e7ff;font-weight:700;font-size:15px;padding:12px;text-align:center;">{badge}</div>'
        dur_html = f'<span>⏱️ {html.escape(it["dur"])}</span>' if it["dur"] else ""
        cards.append(f"""
<div class="card" data-search="{html.escape((it['title'] + ' ' + it['slug'] + ' ' + it['category']).lower())}">
  <a href="{it['href']}">{thumb_html}</a>
  <div class="card-body">
    <div class="card-meta">
      <span class="pill live">{badge}</span>
      <span>📅 {html.escape(it['disp_dt'])}</span>
      {dur_html}
    </div>
    <a class="card-title" href="{it['href']}">{html.escape(it['title'])}</a>
    <div class="card-links">
      <a class="btn primary" href="{it['href']}#video">▶️ Watch & Read</a>
      <a class="btn" href="{html.escape(it['gh_url'])}" target="_blank" rel="noopener">📄 MD</a>
    </div>
  </div>
</div>""")
    return '<div class="grid">' + "".join(cards) + "</div>"


def render_index_page(out_file: pathlib.Path, title: str, subtitle: str, folders_html: str, items: list[dict], back_href: str = "") -> None:
    back_btn = f'<a class="btn" href="{back_href}">⬅️ All Guides</a>' if back_href else ""
    html_out = f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)} — Genius Trading Wallah</title>
  <style>{COMMON_CSS}</style>
  {THEME_JS}
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="{PAGES_BASE}/">🚀 Genius Trading Wallah — Video Blog</a>
      <div class="nav-actions">
        {back_btn}
        <a class="btn" href="https://github.com/{REPO_SLUG}/tree/main/{NOTES_SUBDIR}" target="_blank" rel="noopener">🐙 GitHub Repo</a>
        <a class="btn" href="https://t.me/videolinktonoteseverything_bot" target="_blank" rel="noopener">🤖 Telegram Bot</a>
        <button class="btn" type="button" onclick="toggleTheme()">🌓 Theme</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <section class="hero">
      <h1>{html.escape(title)}</h1>
      <p>{html.escape(subtitle)}</p>
      <div class="stats">
        <span class="pill live">▶️ Videos Play Inline (Zero Download)</span>
        <span class="pill">📚 Total Guides: {len(items)}</span>
      </div>
    </section>
    <input class="search-box" type="search" placeholder="Search guides, tools, creators..." oninput="filterCards(this.value)" />
    {folders_html}
    <h2 class="section-title">🎬 Guides</h2>
    {render_cards(items)}
  </main>
  <script>
    function filterCards(q) {{
      const s = (q || '').trim().toLowerCase();
      document.querySelectorAll('.card[data-search]').forEach(el => {{
        el.style.display = !s || el.dataset.search.includes(s) ? '' : 'none';
      }});
    }}
  </script>
</body>
</html>
"""
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(html_out, encoding="utf-8")


def render_prompts_library(src_root: pathlib.Path, site_root: pathlib.Path) -> str:
    """Copy Prompts/Library assets, build HTML pages for every .md prompt pack, and return a Blog card HTML."""
    lib_src = src_root / "Prompts" / "Library"
    if not lib_src.exists():
        return ""
    lib_dst = site_root / NOTES_SUBDIR / "Prompts" / "Library"
    if lib_dst.exists():
        shutil.rmtree(lib_dst)
    shutil.copytree(lib_src, lib_dst)

    lib_items: list[dict] = []
    for md_p in sorted(lib_src.rglob("*.md")):
        if md_p.name == "README.md":
            continue
        rel = md_p.relative_to(lib_src)
        rel_no_ext = rel.with_suffix("").as_posix()
        md_raw = md_p.read_text(encoding="utf-8", errors="ignore")
        title = extract_title(md_raw, md_p.stem)
        subcat = rel.parts[0] if len(rel.parts) > 1 else "General"
        out_html_dir = lib_dst / rel_no_ext
        out_html_dir.mkdir(parents=True, exist_ok=True)
        gh_url = f"https://github.com/{REPO_SLUG}/blob/main/{NOTES_SUBDIR}/Prompts/Library/{rel.as_posix()}"
        parent_href = f"{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/Library/"
        md_json = json.dumps(md_raw).replace("</", "<\\/")
        page_html = f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)} — Prompt Library</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css" />
  <style>{COMMON_CSS}</style>
  {THEME_JS}
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="{PAGES_BASE}/">🚀 Genius Trading Wallah</a>
      <div class="nav-actions">
        <a class="btn" href="{parent_href}">⬅️ Prompt Library</a>
        <a class="btn" href="{html.escape(gh_url)}" target="_blank" rel="noopener">📄 GitHub MD</a>
        <button class="btn" type="button" onclick="toggleTheme()">🌓 Theme</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <div class="crumb"><a href="{PAGES_BASE}/">Home</a> / <a href="{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/">Prompts</a> / <a href="{parent_href}">Library</a> / <span>{html.escape(md_p.stem)}</span></div>
    <article class="article" id="content">Loading prompt...</article>
  </main>
  <script id="md-source" type="application/json">{md_json}</script>
  <script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/lib/highlight.min.js"></script>
  <script>
    (function() {{
      const mdText = JSON.parse(document.getElementById('md-source').textContent);
      marked.setOptions({{ breaks: false, gfm: true }});
      const container = document.getElementById('content');
      container.innerHTML = marked.parse(mdText);
      container.querySelectorAll('pre code').forEach(block => {{
        if (window.hljs) hljs.highlightElement(block);
        const pre = block.parentElement;
        const btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.textContent = 'Copy';
        btn.onclick = async () => {{
          try {{
            await navigator.clipboard.writeText(block.textContent);
            btn.textContent = 'Copied!';
            setTimeout(() => btn.textContent = 'Copy', 1400);
          }} catch (_) {{}}
        }};
        pre.appendChild(btn);
      }});
    }})();
  </script>
</body>
</html>"""
        (out_html_dir / "index.html").write_text(page_html, encoding="utf-8")
        lib_items.append({
            "slug": md_p.stem,
            "title": title,
            "iso_dt": "2026-12-22",
            "disp_dt": subcat.replace("_", " "),
            "dur": "",
            "category": "Prompts",
            "rel_subpath": f"Prompts/Library/{rel_no_ext}",
            "href": f"{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/Library/{rel_no_ext}/",
            "gh_url": gh_url,
            "thumb": "",
            "has_mp4": False,
            "has_yt": False,
        })

    viewer_url = f"{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/Library/Google_Flow/Interactive_Prompts_Viewer.html"
    pdfs_url = f"https://github.com/{REPO_SLUG}/releases/tag/prompts-pdfs"
    extra_cards = f"""
<h2 class="section-title">🧰 Interactive Tools &amp; PDF Prompt Books</h2>
<div class="grid">
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">🌊 Live Web App</span><span>Google Flow Master</span></div>
      <a class="card-title" href="{viewer_url}">Interactive Prompts Viewer (Browser App)</a>
      <p style="margin:0;font-size:13px;color:var(--muted)">1-click copy &amp; filter all Google Flow prompts directly in browser.</p>
      <div class="card-links"><a class="btn primary" href="{viewer_url}">🚀 Open Interactive App</a></div>
    </div>
  </div>
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">📕 12 PDF Books</span><span>~265 MB Archive</span></div>
      <a class="card-title" href="{pdfs_url}" target="_blank" rel="noopener">All 12 AI Prompt Books (PDF Releases)</a>
      <p style="margin:0;font-size:13px;color:var(--muted)">AI Image Prompts (108 MB), Bharat AI Books, YouTube Thumbnails &amp; more.</p>
      <div class="card-links"><a class="btn primary" href="{pdfs_url}" target="_blank" rel="noopener">📥 Download PDFs</a></div>
    </div>
  </div>
</div>"""
    render_index_page(
        lib_dst / "index.html",
        "✨ Full Curated Prompt Library",
        f"{len(lib_items)} Prompt Guides + Interactive Google Flow HTML Viewer + 12 PDF Prompt Books + 3 DOCX Playbooks.",
        extra_cards,
        lib_items,
        back_href=f"{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/",
    )
    lib_home = f"{PAGES_BASE}/{NOTES_SUBDIR}/Prompts/Library/"
    return f"""
<h2 class="section-title">📚 Curated Prompt Library ({len(lib_items)} Guides + 12 PDFs)</h2>
<div class="grid">
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">✨ {len(lib_items)} MD Guides</span><span>+ 3 DOCX</span></div>
      <a class="card-title" href="{lib_home}">Browse Full Prompt Library</a>
      <div class="card-links"><a class="btn primary" href="{lib_home}">📂 Open {len(lib_items)} Guides</a></div>
    </div>
  </div>
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">🌊 Interactive HTML</span><span>Google Flow</span></div>
      <a class="card-title" href="{viewer_url}">Interactive Prompts Viewer</a>
      <div class="card-links"><a class="btn primary" href="{viewer_url}">🚀 Launch Viewer</a></div>
    </div>
  </div>
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">📕 12 PDF Books</span><span>GitHub Releases</span></div>
      <a class="card-title" href="{pdfs_url}" target="_blank" rel="noopener">Download 12 Prompt PDF Books</a>
      <div class="card-links"><a class="btn primary" href="{pdfs_url}" target="_blank" rel="noopener">📥 Open PDFs</a></div>
    </div>
  </div>
</div>"""


def render_dipeshkyd_resource_hub(src_root: pathlib.Path, site_root: pathlib.Path) -> str:
    """Copy Dipeshkyd/01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools assets, build HTML pages for every .md doc, and return pinned top Blog HTML."""
    hub_dir = "01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools"
    kit_src = src_root / "Dipeshkyd" / hub_dir
    if not kit_src.exists():
        return ""
    kit_dst = site_root / NOTES_SUBDIR / "Dipeshkyd" / hub_dir
    if kit_dst.exists():
        shutil.rmtree(kit_dst)
    shutil.copytree(kit_src, kit_dst)

    kit_items: list[dict] = []
    for md_p in sorted(kit_src.glob("*.md")):
        if md_p.name == "README.md":
            continue
        rel = md_p.relative_to(kit_src)
        rel_no_ext = md_p.stem
        md_raw = md_p.read_text(encoding="utf-8", errors="ignore")
        title = extract_title(md_raw, md_p.stem)
        out_html_dir = kit_dst / rel_no_ext
        out_html_dir.mkdir(parents=True, exist_ok=True)
        gh_url = f"https://github.com/{REPO_SLUG}/blob/main/{NOTES_SUBDIR}/Dipeshkyd/{hub_dir}/{rel.as_posix()}"
        parent_href = f"{PAGES_BASE}/{NOTES_SUBDIR}/Dipeshkyd/{hub_dir}/"
        md_json = json.dumps(md_raw).replace("</", "<\\/")
        page_html = f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)} — Dipeshkyd Hub</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css" />
  <style>{COMMON_CSS}</style>
  {THEME_JS}
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="{PAGES_BASE}/">🚀 Genius Trading Wallah</a>
      <div class="nav-actions">
        <a class="btn" href="{parent_href}">⬅️ Dipeshkyd Resource Hub</a>
        <a class="btn" href="{html.escape(gh_url)}" target="_blank" rel="noopener">📄 GitHub MD</a>
        <button class="btn" type="button" onclick="toggleTheme()">🌓 Theme</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <div class="crumb"><a href="{PAGES_BASE}/">Home</a> / <a href="{PAGES_BASE}/{NOTES_SUBDIR}/Dipeshkyd/">Dipeshkyd</a> / <a href="{parent_href}">01 Resource Hub</a> / <span>{html.escape(md_p.stem)}</span></div>
    <article class="article" id="content">Loading resource doc...</article>
  </main>
  <script id="md-source" type="application/json">{md_json}</script>
  <script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/lib/highlight.min.js"></script>
  <script>
    (function() {{
      const mdText = JSON.parse(document.getElementById('md-source').textContent);
      marked.setOptions({{ breaks: false, gfm: true }});
      const container = document.getElementById('content');
      container.innerHTML = marked.parse(mdText);
      container.querySelectorAll('pre code').forEach(block => {{
        if (window.hljs) hljs.highlightElement(block);
      }});
    }})();
  </script>
</body>
</html>"""
        (out_html_dir / "index.html").write_text(page_html, encoding="utf-8")
        kit_items.append({
            "slug": md_p.stem,
            "title": title,
            "iso_dt": "2025-12-01",
            "disp_dt": "t.me/dipeshkyd",
            "dur": "",
            "category": "Dipeshkyd",
            "rel_subpath": f"Dipeshkyd/{hub_dir}/{rel_no_ext}",
            "href": f"{PAGES_BASE}/{NOTES_SUBDIR}/Dipeshkyd/{hub_dir}/{rel_no_ext}/",
            "gh_url": gh_url,
            "thumb": "",
            "has_mp4": False,
            "has_yt": False,
        })

    kit_home = f"{PAGES_BASE}/{NOTES_SUBDIR}/Dipeshkyd/{hub_dir}/"
    raw_json_url = f"https://github.com/{REPO_SLUG}/blob/main/{NOTES_SUBDIR}/Dipeshkyd/{hub_dir}/raw_all_posts.json"
    render_index_page(
        kit_dst / "index.html",
        "⚡ Dipeshkyd — YouTube Editing, Audio, SFX, Courses & AI Tools Hub",
        f"All 104 public posts & 78 links from @dipeshkyd ({len(kit_items)} categorized guides + raw JSON archive).",
        "",
        kit_items,
        back_href=f"{PAGES_BASE}/{NOTES_SUBDIR}/Dipeshkyd/",
    )
    return f"""
<h2 class="section-title">📌 01 · Pinned Top Hub — ⚡ Dipeshkyd Editing, Audio, SFX, Courses &amp; AI Tools (`t.me/dipeshkyd`)</h2>
<div class="grid">
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">⚡ {len(kit_items)} Docs</span><span>Zero Skipped</span></div>
      <a class="card-title" href="{kit_home}">Browse Full Dipeshkyd Resource Hub</a>
      <p style="margin:0;font-size:13px;color:var(--muted)">Editing Packs, 16 Courses, Digital Books, Skill Dev Pack, Fonts, Music, AI Tools &amp; Telegram Media Links.</p>
      <div class="card-links"><a class="btn primary" href="{kit_home}">📂 Open Resource Hub</a></div>
    </div>
  </div>
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">🎬 Assets &amp; 🎓 Courses</span><span>Quick Jump</span></div>
      <a class="card-title" href="{kit_home}01_video-editing-assets-and-sfx/">Editing Pack, Thumbnails &amp; SFX</a>
      <div class="card-links">
        <a class="btn" href="{kit_home}02_courses-and-skill-development/">🎓 Courses &amp; Books</a>
        <a class="btn" href="{kit_home}05_ai-tools-and-brand-stack/">🤖 AI Tools</a>
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-body">
      <div class="card-meta"><span class="pill live">📜 Raw Archive</span><span>#1 → #371</span></div>
      <a class="card-title" href="{kit_home}raw_all_posts/">All 104 Public Posts + JSON</a>
      <div class="card-links">
        <a class="btn" href="{kit_home}07_telegram-media-direct-links/">📎 Media Links</a>
        <a class="btn" href="{raw_json_url}" target="_blank" rel="noopener">💾 JSON</a>
      </div>
    </div>
  </div>
</div>"""


def main() -> None:
    src_root = pathlib.Path(NOTES_SUBDIR)
    site_root = pathlib.Path("_site")
    mp4_dir = site_root / "video-archive"
    available_mp4s = {p.stem for p in mp4_dir.glob("*.mp4")} if mp4_dir.exists() else set()

    all_items: list[dict] = []
    folder_items: dict[str, list[dict]] = {k: [] for k in DEDICATED_META}
    other_items: list[dict] = []

    notes_sub = {"Dipeshkyd": "02_dipeshkyd_video_notes"}
    skip_dirs = {"Library", "01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools"}
    for cdir in DEDICATED_META:
        cpath = src_root / cdir
        if cdir in notes_sub:
            cpath = cpath / notes_sub[cdir]
        if not cpath.exists():
            continue
        for gdir in sorted(cpath.iterdir()):
            if not gdir.is_dir() or gdir.name in skip_dirs or not list(gdir.glob("*.md")):
                continue
            rel = f"{cdir}/{notes_sub[cdir]}/{gdir.name}" if cdir in notes_sub else f"{cdir}/{gdir.name}"
            out_g = site_root / NOTES_SUBDIR / rel
            item = render_guide_page(gdir, out_g, rel, cdir, gdir.name in available_mp4s)
            folder_items[cdir].append(item)
            all_items.append(item)

    reserved = set(DEDICATED_META.keys())
    for gdir in sorted(src_root.iterdir()):
        if not gdir.is_dir() or gdir.name in reserved or gdir.name.startswith(".") or not list(gdir.glob("*.md")):
            continue
        rel = gdir.name
        out_g = site_root / NOTES_SUBDIR / rel
        item = render_guide_page(gdir, out_g, rel, "", gdir.name in available_mp4s)
        other_items.append(item)
        all_items.append(item)

    for lst in [*folder_items.values(), other_items, all_items]:
        lst.sort(key=lambda x: (x["iso_dt"], x["slug"]), reverse=True)

    prompts_extra_html = render_prompts_library(src_root, site_root)
    dipeshkyd_extra_html = render_dipeshkyd_resource_hub(src_root, site_root)

    # Dedicated folder pages
    folder_cards = []
    for cdir, meta in DEDICATED_META.items():
        cnt = len(folder_items[cdir])
        extra_html = (
            prompts_extra_html
            if cdir == "Prompts"
            else (dipeshkyd_extra_html if cdir == "Dipeshkyd" else "")
        )
        render_index_page(
            site_root / NOTES_SUBDIR / cdir / "index.html",
            meta["title"],
            meta["desc"],
            extra_html,
            folder_items[cdir],
            back_href=f"{PAGES_BASE}/",
        )
        if cdir in notes_sub:
            render_index_page(
                site_root / NOTES_SUBDIR / cdir / notes_sub[cdir] / "index.html",
                f"{meta['title']} — Video Notes",
                f"All video note guides inside {cdir}/{notes_sub[cdir]}/.",
                "",
                folder_items[cdir],
                back_href=f"{PAGES_BASE}/{NOTES_SUBDIR}/{cdir}/",
            )
        folder_cards.append(f"""
<div class="card">
  <div class="card-body">
    <div class="card-meta"><span class="pill live">{meta['badge']}</span><span>{cnt} videos</span></div>
    <a class="card-title" href="{PAGES_BASE}/{NOTES_SUBDIR}/{cdir}/">{html.escape(meta['title'])}</a>
    <p style="margin:0;font-size:13px;color:var(--muted)">{html.escape(meta['desc'])}</p>
  </div>
</div>""")

    folders_section = '<h2 class="section-title">📁 Dedicated Folders</h2><div class="grid">' + "".join(folder_cards) + "</div>"
    render_index_page(
        site_root / "index.html",
        "Video Notes Guides — Blog & Inline Player",
        "All guides published by Genius Trading Wallah via @videolinktonoteseverything_bot. Tap any guide to watch video inline and read step-by-step notes.",
        folders_section,
        all_items,
    )
    render_index_page(
        site_root / NOTES_SUBDIR / "index.html",
        "Video Notes Guides — Blog & Inline Player",
        "All guides published by Genius Trading Wallah via @videolinktonoteseverything_bot.",
        folders_section,
        all_items,
    )
    print(f"BLOG_BUILD_OK guides={len(all_items)} mp4s={len(available_mp4s)}")


if __name__ == "__main__":
    main()
