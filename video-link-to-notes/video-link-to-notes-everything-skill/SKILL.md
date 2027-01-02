---
name: video-link-to-notes-everything
description: Convert ANY video source—YouTube, Instagram, Facebook, X/Twitter, TikTok, Google Drive, direct video URLs, 1,000+ yt-dlp supported sites, or local gallery video file paths (Shorts or long video)—into a comprehensive, zero-skip Markdown (.md) guide with full transcript/script, extracted web links, verbatim prompts/commands, and crisp 4K-quality screenshots of key moments. Use whenever the user shares any video link or local video file path and asks for a guide, notes, or documentation.
---

# Universal Video (Any Link or Local File) to Comprehensive Markdown Guide

When the user provides **any video source**—YouTube, Instagram, Facebook, X/Twitter, TikTok, Google Drive, Vimeo, Reddit, direct `.mp4`/`.mov` URLs, any of the 1,000+ `yt-dlp` supported sites, or a local gallery file path (e.g., `/sdcard/.../video.mp4`, Shorts or long-form)—and asks for a guide, breakdown, or `.md` documentation, follow this end-to-end pipeline without skipping any detail, link, prompt, or section.

- **Universal Source Handling**:
  - **Direct GitHub Repository Links** (`https://github.com/<owner>/<repo>[.git]`): Fetch repo metadata (`gh api repos/<owner>/<repo>`), README, latest release/installers (APK/EXE/DMG/Docker), and repo UI screenshots; write a full zero-skip `.md` guide + `full_repo_docs.txt` (routing voice/audio tools like `VoiceStudio`, `Voicebox`, or `VoxCPM` to `Voice_Studio/`), AND automatically clone/archive the repository as pure code inside the matching category folder of `Satyenderparihar/all-repos/<Category>/<RepoName>/` (`Voice_Studio`, `AI_Agents_MCP`, `Video_AI_Animation`, `Image_Design_UI`, `Automation_Tools`, or `Other_Repos`).
  - **Local Video Files** (`/sdcard/...`): Skip download and run `ffmpeg`/`ffprobe` and audio transcription directly on the local file.
  - **1,000+ Web Platforms** (YouTube, Facebook, Instagram, X/Twitter, TikTok, Google Drive, etc.): Use `yt-dlp` (with `gdown` fallback for Google Drive or `curl -L` for direct `.mp4` URLs).
  - **Very Long Videos (1–3+ hours)**: Process transcripts and screenshots in safe chunks so nothing crashes or gets skipped.

## 1. Extract Metadata, Chapters & Links
Run `yt-dlp` to fetch the complete JSON metadata:
```bash
yt-dlp --dump-json --skip-download "<YOUTUBE_URL>" > "$TMPDIR/yt_meta.json"
```
Parse `title`, `channel`, `duration_string`, `chapters`, and the full `description` (including every URL, resource, and timestamp).

## 2. Extract Full Transcript / Script (Zero-429 & Zero-Skip)
Never fail on `HTTP Error 429` when fetching subtitles. Use this fallback chain:
1. **Primary (`youtube-transcript-api`)**:
   ```bash
   python3 -c "from youtube_transcript_api import YouTubeTranscriptApi; print(YouTubeTranscriptApi.get_transcript('<VIDEO_ID>', languages=['hi', 'en']))"
   ```
2. **Fallback 1 (`yt-dlp` with sleep/retry)**:
   ```bash
   yt-dlp --write-auto-sub --write-sub --sub-lang en,hi --sleep-requests 2 --skip-download -o "$TMPDIR/yt_sub" "<YOUTUBE_URL>"
   ```
3. **Fallback 2 (Audio + SpeechRecognition / Whisper)**:
   If subtitles are unavailable (e.g., Facebook/Instagram Reels, local files, or 429 rate-limits), extract WAV audio with `ffmpeg` (`ffmpeg -i "<INPUT>" -ar 16000 -ac 1 "$TMPDIR/audio.wav" -y`) and transcribe using `SpeechRecognition` (`pip install SpeechRecognition`) or `faster-whisper` (if supported) so nothing is ever skipped.

## 3. Capture Crisp 4K-Quality Screenshots
Capture clean, high-resolution screenshots of important visual moments (chapter transitions, code/terminal screens, UI walkthroughs, diagrams):
1. Get the best video stream URL (up to 4K / 2160p):
   ```bash
   VIDEO_URL=$(yt-dlp -f "bestvideo[height<=2160][ext=mp4]/best[height<=2160]" -g "<YOUTUBE_URL>" | head -n 1)
   ```
2. For each key timestamp (e.g., chapter `start_time + 5s`, key visual beats, or smart scene-change detection when new code/UI/slides appear), extract a lossless PNG frame using `ffmpeg`:
   ```bash
   ffmpeg -ss <TIMESTAMP> -i "$VIDEO_URL" -frames:v 1 -q:v 1 "<OUTPUT_DIR>/screenshots/scene_<INDEX>.png" -y
   ```
3. **Quality Check & On-Screen URLs**: Ensure screenshots are sharp, not black/transition frames, and clearly show the necessary on-screen content. Also extract any **on-screen URLs, commands, or tool names** visible in screenshots even if they are missing from the video description.

## 4. Build the Complete Markdown (`.md`) Guide
Create `<project_dir>/<video_slug>_guide.md` and `<project_dir>/full_transcript.txt`:
- **Header & Tags**: Video Title, Channel, Duration, clickable YouTube URL, **⚡ Difficulty & Setup Time** (`Beginner / Intermediate` + estimated setup time), and **🏷️ Searchable Metadata Tags** (e.g., `#FreeAI #Automation #Tutorial`).
- **⚡ 1-Minute Quick Summary (TL;DR)**: 3-4 concise bullet points at the very top summarizing the core takeaway.
- **⏱️ Clickable Timestamp Index**: Key topics with exact timestamps (`[05:10](https://youtu.be/<VIDEO_ID>?t=310)`) to jump directly to any section.
- **Overview & Tools**: Complete list of every tool, extension, and software mentioned, formatted as a clean Markdown table (`| Tool / Resource | Purpose | Link |`) plus a **Mermaid workflow diagram** (`flowchart LR` / `flowchart TD`) summarizing the end-to-end process.
- **Step-by-Step Guide (Spoken-Content First)**: Inspect every captured screenshot using `read_file` and explain point-to-point:
  1. **What the speaker actually said** from `full_transcript.txt` (exact reasoning, *why* each step is done, exact search terms/queries mentioned).
  2. **What is visible on screen** (buttons, settings, URLs).
  3. **Exact steps/clicks** to perform it.
- **Rich Formatting & Emojis**: Use expressive **emojis** in all main headings, step headings (e.g., `🚀`, `💻`, `🧩`, `🔌`, `🎨`, `🎙️`, `🗣️`, `🎬`, `📦`, `📺`), AND inside every explanation bullet point (e.g., `👀`, `🛠️`, `💡`, `🔍`), and use GitHub-style colored alert boxes (`> [!IMPORTANT]`, `> [!TIP]`, `> [!NOTE]`, `> [!WARNING]`) to highlight key takeaways.
- **Embedded 4K Screenshots (Relative Paths for GitHub)**: For GitHub-published `.md` guides, ALWAYS use relative paths (`![Description](screenshots/scene_XX.png)`) so images never break when folders move (use absolute local paths only for local offline preview if needed).
- **Verbatim Prompts, Commands & Code**: Include every prompt and command inside ```text or language-specific code blocks (with short wrapped lines ~40-50 chars for easy copying) without summarizing or truncating, plus a **⌨️ Quick Cheat Sheet** for any keyboard shortcuts or terminal commands shown.
- **📋 Actionable Checklist**: A `[ ]` checkbox list of all steps so the user can track progress while following along.
- **⚠️ Common Mistakes & Pro Tips**: A dedicated callout box highlighting warnings, pitfalls, and pro tips mentioned by the speaker.
- **🔑 Key Terms & Glossary**: Simple explanations of new tools or technical terms mentioned in the video.
- **❓ FAQ Section**: 3–5 common questions & direct answers related to the video's setup, compatibility, or requirements.
- **💰 Prerequisites & Cost Breakdown**: A compact table listing required accounts/apps and clearly marking which tools are **100% Free** vs **Paid**.
- **🌐 Dual-Language Support**: Even if the video is in English, write the full explanation in clear Devanagari Hindi while keeping technical terms, tool names, and commands in English (unless the user requests another language).
- **All Links, Skills, Files, Repo Cloning & Resources (Voice + Screen + Web Research)**: Capture EVERY skill name, skill link, file name, URL, text, prompt, and command—whether **spoken in the voiceover** or **shown on screen**—and include them in the `.md` guide and chat preview without skipping anything. If any skill, website, automation workflow, tool, command, or step in the video is incomplete or cut off, automatically use `search_web` to find the exact official details, links, and complete instructions, and explain them in an **easy, beginner-friendly way**. If the video or user prompt mentions ANY external **GitHub repository**, fetch its key install commands/releases/`README` directly in the guide **AND trigger `archive-external-repo.yml` on `Satyenderparihar/all-repos`** (`gh workflow run archive-external-repo.yml --repo Satyenderparihar/all-repos -f repo_url=https://github.com/<owner>/<repo>.git`) so the repo is always cloned/archived safely inside `Satyenderparihar/all-repos`.

## 5. Deliver to User
- Save the `.md` file, `full_transcript.txt`, and `screenshots/` inside a dedicated, auto-organized folder (`yt_guide_<VIDEO_ID>/`) in the workspace.
- **🗂️ Master Library Index (`ALL_GUIDES_INDEX.md`)**: Automatically append/update a central `ALL_GUIDES_INDEX.md` in the workspace root with the video title, source platform, date, and clickable `file://` link to the new `.md` guide so all guides stay organized in one place.
- **🧹 Auto-Cleanup Temp Media & 15-Day Expiry**:
  - Always delete temporary downloaded videos and audio files from `$TMPDIR` immediately after extracting screenshots and transcripts.
  - Whenever this skill runs, automatically delete any old `yt_guide_*` folders older than **15 days** (`find . -maxdepth 1 -type d -name "yt_guide_*" -mtime +15 -exec rm -rf {} +`) so phone storage never fills up.
- Provide a clickable `file://` link to the `.md` file in the chat.
- **🎯 Instant Chat Preview**: In the chat reply itself, display the 1-minute TL;DR, the most important prompts/commands in copyable ```text blocks, **1–2 key screenshots** directly in chat (`![caption](/abs/path/to/scene.png)`), and a **📲 Quick Share Summary** (4–5 lines ready to forward on WhatsApp/Telegram).
- **📂 Dedicated `Dipeshkyd/` GitHub Layout (Mandatory)**: Whenever publishing any `@Dipeshkyd` video note to `Satyenderparihar/projects-manager`, **ALWAYS** place the video folder inside `video-link-to-notes/video-link-to-notes-everything-notes/05_Earning_Creator_Channels/Dipeshkyd/02_dipeshkyd_video_notes/<slug>/` (and use relative screenshot links `screenshots/<file>`). Never drop video folders directly into `Dipeshkyd/` root so `01_dipeshkyd_youtube_editing_audio_sfx_courses_ai_tools/` stays permanently #1 at the top.
