🚀 **Powered by Genius Trading Wallah** | 🤖 **Telegram Bot:** [@videolinktonoteseverything_bot](https://t.me/videolinktonoteseverything_bot)

# video-link-to-notes-everything Telegram Bot

Telegram bot bridge for `@videolinktonoteseverything_bot` that runs the **exact** `/video-link-to-notes-everything` skill (`SKILL.md`) via `agy --print` — zero extra Python packages needed for the bot itself.

## Quick Setup (Termux)

1. **Login `agy` once** (required so the background bot can run the same AI agent + skill as chat):
   ```bash
   agy login
   ```
2. **Install skill media tools** (only needed for downloading videos, subtitles, 4K screenshots, and audio transcription):
   ```bash
   pkg install ffmpeg
   pip install yt-dlp youtube-transcript-api SpeechRecognition
   ```
3. **Optional: lock the bot to your Telegram User ID** in `.env` (`ALLOWED_USER_IDS=123456789`) so others can't use your quota.
4. **Start / Stop / Logs**:
   ```bash
   ./start.sh start
   ./start.sh status
   ./start.sh logs
   ./start.sh restart
   ./start.sh stop
   ```

## Bot Commands
- `/start` — Welcome & usage guide
- `/notes <url>` — Process a video link (or paste any URL directly)
- `/status` — Check installed tools (`agy`, `yt-dlp`, `ffmpeg`, `youtube-transcript-api`, `SpeechRecognition`)
- `/guides` — List saved Markdown guides
- `/latest` — Send latest `.md` guide
- `/cancel` — Cancel active/queued job
- `/help` — Supported platforms

## Security Note
- `.env` contains your bot token (`chmod 600 .env`) and is listed in `.gitignore`.
- Never commit `.env` to GitHub.
