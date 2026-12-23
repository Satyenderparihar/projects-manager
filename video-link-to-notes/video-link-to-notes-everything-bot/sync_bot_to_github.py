#!/usr/bin/env python3
"""
Auto-backup safe Telegram bot code to Satyenderparihar/projects-manager/video-link-to-notes/video-link-to-notes-everything-bot/
using GitHub Git Data API (zero 2.1 GB clone, strict secret check, instant skip if unchanged).
"""

from __future__ import annotations

import base64
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

BOT_DIR = pathlib.Path(__file__).resolve().parent
SKILL_FILE = pathlib.Path(
    os.environ.get(
        "SKILL_PATH",
        "/data/user/0/ai.antigem/files/home/projects/projects-manager/video-link-to-notes/video-link-to-notes-everything-skill/SKILL.md",
    )
)
TMPDIR = BOT_DIR / "tmp"
TMPDIR.mkdir(parents=True, exist_ok=True)
HASH_FILE = TMPDIR / "last_backup_sha256.txt"

REPO = os.environ.get("GITHUB_ASSETS_REPO", "Satyenderparihar/projects-manager").strip()
BRANCH = os.environ.get("GITHUB_ASSETS_BRANCH", "main").strip()
DEST = "video-link-to-notes/video-link-to-notes-everything-bot"

SECRET_RE = re.compile(r"(gh[pous]_[A-Za-z0-9_]{10,}|[0-9]{8,12}:AA[A-Za-z0-9_-]{20,})")
EXCLUDED_DIRS = {"tmp", "output", "queue_inbox", "__pycache__", ".git", ".venv", "venv", "node_modules"}
EXCLUDED_FILES = {".env", "bot.pid", "bot.log", ".DS_Store"}
EXCLUDED_EXTS = {".pyc", ".pyo", ".log", ".pid", ".mp4", ".mov", ".mkv", ".webm", ".avi", ".png", ".jpg", ".jpeg", ".webp", ".zip"}
MAX_FILE_BYTES = 1024 * 1024  # 1 MB max per code/config file


def _load_env_token() -> str:
    env_file = BOT_DIR / ".env"
    if not env_file.exists():
        return ""
    for ln in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
        if ln.strip().startswith("BOT_TOKEN="):
            return ln.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def _gh_api(endpoint: str, method: str = "GET", payload: dict | None = None) -> dict:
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
            timeout=60,
        )
    else:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    if p.returncode != 0:
        raise RuntimeError(f"gh api {method} {endpoint} failed: {p.stderr[:250]}")
    return json.loads(p.stdout) if p.stdout.strip() else {}


def _collect_candidates() -> list[tuple[str, pathlib.Path, str]]:
    """Collect all safe source/config files in BOT_DIR plus SKILL.md."""
    found: list[tuple[str, pathlib.Path, str]] = []
    for p in sorted(BOT_DIR.rglob("*")):
        if not p.is_file():
            continue
        rel_parts = p.relative_to(BOT_DIR).parts
        if any(part in EXCLUDED_DIRS for part in rel_parts):
            continue
        if p.name in EXCLUDED_FILES or p.suffix.lower() in EXCLUDED_EXTS:
            continue
        if p.name.endswith("~") or p.name.startswith("nohup."):
            continue
        try:
            if p.stat().st_size > MAX_FILE_BYTES:
                continue
        except OSError:
            continue
        rel = p.relative_to(BOT_DIR).as_posix()
        mode = "100755" if (p.suffix in {".py", ".sh"} or os.access(p, os.X_OK)) else "100644"
        found.append((rel, p, mode))
    if SKILL_FILE.exists():
        found.append(("SKILL.md", SKILL_FILE, "100644"))
    return found


def sync_once(quiet: bool = False) -> int:
    if not REPO or not shutil.which("gh"):
        if not quiet:
            print("[auto-backup] Skipped (missing repo config or gh CLI).")
        return 0

    candidates = _collect_candidates()
    env_tok = _load_env_token()
    hasher = hashlib.sha256()
    items: list[tuple[str, str, bytes]] = []

    for rel, path, mode in candidates:
        try:
            data = path.read_bytes()
        except OSError:
            continue
        txt = data.decode("utf-8", errors="ignore")
        if env_tok and env_tok in txt:
            print(f"[auto-backup] SKIP secret leak in {rel} (contains BOT_TOKEN)!", file=sys.stderr, flush=True)
            continue
        if SECRET_RE.search(txt):
            print(f"[auto-backup] SKIP secret pattern in {rel}!", file=sys.stderr, flush=True)
            continue
        hasher.update(rel.encode("utf-8"))
        hasher.update(b"\0")
        hasher.update(data)
        items.append((f"{DEST}/{rel}", mode, data))

    if not items:
        return 0

    digest = hasher.hexdigest()
    if HASH_FILE.exists() and HASH_FILE.read_text(encoding="utf-8").strip() == digest:
        if not quiet:
            print("[auto-backup] No code changes since last backup — skipped.")
        return 0

    tree_entries = []
    for repo_path, mode, data in items:
        blob = _gh_api(
            f"repos/{REPO}/git/blobs",
            "POST",
            {"content": base64.b64encode(data).decode("ascii"), "encoding": "base64"},
        )
        tree_entries.append(
            {"path": repo_path, "mode": mode, "type": "blob", "sha": blob["sha"]}
        )

    for attempt in range(2):
        ref = _gh_api(f"repos/{REPO}/git/ref/heads/{BRANCH}")
        parent_sha = ref["object"]["sha"]
        parent_commit = _gh_api(f"repos/{REPO}/git/commits/{parent_sha}")
        new_tree = _gh_api(
            f"repos/{REPO}/git/trees",
            "POST",
            {"base_tree": parent_commit["tree"]["sha"], "tree": tree_entries},
        )
        new_commit = _gh_api(
            f"repos/{REPO}/git/commits",
            "POST",
            {
                "message": f"chore(bot): auto-backup {DEST} ({len(items)} files)",
                "tree": new_tree["sha"],
                "parents": [parent_sha],
            },
        )
        try:
            _gh_api(
                f"repos/{REPO}/git/refs/heads/{BRANCH}",
                "PATCH",
                {"sha": new_commit["sha"], "force": False},
            )
            HASH_FILE.write_text(digest, encoding="utf-8")
            print(
                f"[auto-backup] Backed up {len(items)} files -> {REPO}/{DEST}/ ({new_commit['sha'][:8]})",
                flush=True,
            )
            return 0
        except Exception as e:
            if attempt == 0 and "422" in str(e):
                time.sleep(1)
                continue
            raise
    return 0


def watch_loop(interval: float = 10.0) -> int:
    print(f"[auto-backup] Realtime watcher active on {BOT_DIR} (every {interval:.0f}s) -> {REPO}/{DEST}/", flush=True)
    while True:
        try:
            sync_once(quiet=True)
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"[auto-backup] Watcher retry warning: {e}", file=sys.stderr, flush=True)
        time.sleep(interval)
    return 0


def main() -> int:
    if "--watch" in sys.argv[1:]:
        return watch_loop(10.0)
    return sync_once(quiet=False)


if __name__ == "__main__":
    raise SystemExit(main())
