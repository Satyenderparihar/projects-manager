# 🎙️ Voicebox (`jamiepine/voicebox`) — Local-First AI Voice Studio (Tauri + FastAPI + 9 TTS Engines + MCP) Complete Guide

> 🚀 **Genius Trading Wallah** • 🌐 **Best View (All Images & Diagrams):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/jamiepine_voicebox_official_setup_guide/jamiepine_voicebox_official_setup_guide.md)

| Field | Details |
| :--- | :--- |
| 📦 **Repository / Project** | `jamiepine/voicebox` (Latest Release: **`v0.7.3`**, `2026-12-11`) |
| 👤 **Creator / Maintainer** | [Jamie Pine (`@jamiepine`)](https://github.com/jamiepine) |
| 📁 **Category** | `Voice_Studio` |
| ⭐ **GitHub Stars & License** | `63,892 ⭐` · Source License: **`MIT`** *(Bundled GPL binaries notice; model weights vary)* |
| 📅 **Upload Date** | `2026-12-28` |
| 🔗 **Source URL** | [https://github.com/jamiepine/voicebox](https://github.com/jamiepine/voicebox) |
| 📦 **Pure Cloned Repo (`all-repos`)** | [Satyenderparihar/all-repos/Voice_Studio/voicebox](https://github.com/Satyenderparihar/all-repos/tree/main/Voice_Studio/voicebox) |
| 📝 **Full Repo Docs** | [full_repo_docs.txt](full_repo_docs.txt) |
| ⚡ **Difficulty & Setup Time** | Beginner (Installer) → Developer (`just dev` / Docker / MCP) · ~10–15 minutes |
| 🏷️ **Tags** | `#Voice_Studio` `#Voicebox` `#ElevenLabsAlternative` `#WisprFlowAlternative` `#VoiceCloning` `#Qwen3TTS` `#Chatterbox` `#Kokoro` `#MCP` `#Tauri` |

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 🎙️ **ElevenLabs + WisprFlow Open-Source Alternative (`100% Local`):** [`jamiepine/voicebox`](https://github.com/jamiepine/voicebox) (`63.8K+ ⭐`, Rust **Tauri** + React + FastAPI) एक local-first AI voice studio है जो बिना किसी cloud account या tracking के **Voice Cloning**, **Text-to-Speech (TTS)**, **Global Voice Dictation**, **Multi-track Stories Editor**, और **AI Agent Voice Output (`MCP`)** चलाता है।
- 🧠 **9 TTS Engines + 23 Languages (Hindi Included!):** **Qwen3-TTS** (`0.6B`/`1.7B`), **Qwen CustomVoice**, **Qwen VoiceDesign** (text से voice बनाएँ), **LuxTTS** (`150x` CPU realtime), **Chatterbox Multilingual** (**23 languages** including Hindi/Arabic/Japanese), **Chatterbox Turbo** (`[laugh]`, `[sigh]`, `[whispering]` emotion tags!), **HumeAI TADA** (`1B`/`3B`), **Kokoro** (`82M`, `54` preset voices), और opt-in **OmniVoice**।
- 🎚️ **Studio Post-Processing & Multi-Track Stories:** Spotify की **`pedalboard`** library से `8` audio effects (Pitch Shift, Reverb, Delay, Chorus, Compressor, Gain, HPF/LPF) + `4` built-in presets + Unlimited `50,000`-char auto-chunking crossfade + **Stories multi-track timeline** (M4B/MP3 audiobook export!)।
- 🔌 **OpenAI-Compatible API + MCP Server (`:17493`):** किसी भी coding agent (Claude Code, Cursor, Windsurf, Cline) को `http://127.0.0.1:17493/mcp` (`voicebox_speak`) या OpenAI client को `http://127.0.0.1:17493/v1` से जोड़कर अपनी cloned voice में बुलवाएँ!

---

## ⏱️ Quick Navigation Index

| Section | Topic Covered | Jump |
| :---: | :--- | :--- |
| 🧰 | [Downloads, Platforms & Tech Stack](#-overview-downloads-platforms--tech-stack) | macOS, Windows, Linux, Docker, Server |
| 🚀 | [What's New in v0.7.x & 9 TTS Engines](#-step-1-9-tts-engines-23-languages--v07-upgrades) | Commercial Licenses vs CC-BY-NC |
| 🎨 | [UI Walkthrough: Cloning, Stories & Effects](#-step-2-workspace-walkthrough-cloning-stories--dictation) | 4 UI Screenshots + Pedalboard + Whisper/Parakeet |
| 🔌 | [REST API, OpenAI `/v1/audio/speech` & MCP Server](#-step-3-rest-api-openai-endpoint--mcp-agent-voice) | `127.0.0.1:17493`, Claude Code, Cursor |
| 🛠️ | [Local Build from Source (`just setup` / `just dev`)](#-step-4-build-from-source-hardware-gpu-setup) | CUDA, ROCm, Metal MLX, DirectML |
| ⌨️ | [Quick Command Cheat Sheet & Checklist](#%EF%B8%8F-quick-command-cheat-sheet) | Copy-Ready Commands |

---

## 🧰 Overview: Downloads, Platforms & Tech Stack

### 📥 Official `v0.7.3` Installers (`2026-12-11`)

| Platform | Asset / Method | Size | Link |
| :--- | :--- | :---: | :--- |
| 🍎 **macOS (`Apple Silicon`)** | `Voicebox_0.7.3_aarch64.dmg` (MLX Metal, 4–5x faster) | `623 MB` | [⬇️ Download DMG](https://github.com/jamiepine/voicebox/releases/download/v0.7.3/Voicebox_0.7.3_aarch64.dmg) |
| 🍎 **macOS (`Intel` — Final release)** | `Voicebox_0.7.3_x64.dmg` | `567 MB` | [⬇️ Download DMG](https://github.com/jamiepine/voicebox/releases/download/v0.7.3/Voicebox_0.7.3_x64.dmg) |
| 🪟 **Windows (`x64` EXE / MSI)** | `Voicebox_0.7.3_x64-setup.exe` / `.msi` (CPU + CUDA download in-app) | `540 MB` | [⬇️ Download EXE](https://github.com/jamiepine/voicebox/releases/download/v0.7.3/Voicebox_0.7.3_x64-setup.exe) |
| 🐧 **Linux (`AppImage` / `.deb`)** | `Voicebox_0.7.3_amd64.AppImage` / `.deb` (glibc `2.35+`) | `714–792 MB` | [⬇️ Download DEB](https://github.com/jamiepine/voicebox/releases/download/v0.7.3/Voicebox_0.7.3_amd64.deb) |
| 🐳 **Docker & CUDA/ROCm Server** | `docker compose up` / `voicebox-server-cuda-linux-x86_64.tar.gz` | `604–1387 MB` | [⬇️ All v0.7.3 Assets](https://github.com/jamiepine/voicebox/releases/latest) |

### 🔄 Voicebox Bidirectional Voice I/O Architecture

```mermaid
flowchart LR
    A["🎤 Global Dictation / Audio File / Mic"] --> B["📝 Whisper / Parakeet STT + Captures"]
    B --> C["🧠 Local Qwen3 LLM (0.6B/1.7B/4B) Refinement"]
    D["🗣️ 5-15s Voice Sample / VoiceDesign Prompt"] --> E["⚡ 9 TTS Engines (Qwen3 · Chatterbox · Kokoro · LuxTTS)"]
    E --> F["🎚️ Pedalboard 8 Effects + Unlimited Chunking"]
    F --> G["🎧 Stories M4B Audiobook / REST :17493 / MCP voicebox_speak"]
```

---

## 🚀 Step 1: 9 TTS Engines, 23 Languages & `v0.7` Upgrades

### 🆕 `v0.7` Major Highlights
- **Voice Design (`Qwen VoiceDesign`):** बिना reference sample के सिर्फ description लिखकर voice बनाएँ (*"a warm, gravelly older man with a slow Scottish lilt"*)।
- **OpenAI-Compatible API:** `POST /v1/audio/speech` और `GET /v1/models` — कोई भी OpenAI TTS client सिर्फ `base_url` बदलकर चलाएँ।
- **Bring Your Own LLM:** Dictation refinement व voice personalities के लिए built-in Qwen3 या अपना OpenAI-compatible endpoint जोड़ें।
- **Native Linux GPU Backends:** Linux CUDA व ROCm binaries सीधे app के अंदर download होते हैं।
- **Audiobook Export:** Multi-voice stories को chaptered **M4B audiobooks** या **MP3** में export करें।

### 🎛️ All 9 Built-in TTS Engines & Commercial Licenses

| Engine | Languages | Strengths & Highlights | Weights License | Commercial OK? |
| :--- | :---: | :--- | :--- | :---: |
| **Qwen3-TTS (`0.6B` / `1.7B`)** | `10` | Multilingual voice cloning + delivery cues (`"speak slowly"`, `"whisper"`) | `Apache-2.0` | **Yes** ✅ |
| **Qwen CustomVoice** | `10` | `9` curated preset voices + delivery style control (zero sample needed) | `Apache-2.0` | **Yes** ✅ |
| **Qwen VoiceDesign (`1.7B`)** | `10` | Text description से नई custom voice build करना | `Apache-2.0` | **Yes** ✅ |
| **LuxTTS** | English | Ultra-light (`~1 GB VRAM`), `48 kHz` output, **`150x` realtime on CPU** | `Apache-2.0` | **Yes** ✅ |
| **Chatterbox Multilingual** | **`23`** | सबसे ज़्यादा भाषाएँ — **Hindi**, Arabic, Japanese, Polish, Swahili, Turkish, आदि | `MIT` | **Yes** ✅ |
| **Chatterbox Turbo (`350M`)** | English | Ultra-fast + inline paralinguistic emotion tags (`/` दबाकर tags डालें!) | `MIT` | **Yes** ✅ |
| **HumeAI TADA (`1B` / `3B`)** | `10` | `700s+` तक coherent speech-language audio generation | `Llama-3.2` | **Yes** *(terms)* |
| **Kokoro (`82M`)** | `8` | `54` preset voices, tiny `82M` model, ultra-fast CPU inference | `Apache-2.0` | **Yes** ✅ |
| **OmniVoice** *(Opt-in)* | `24` | Attribute-based voice design (gender, age, pitch, accent); Apple Intel unsupported | `CC-BY-NC` | **No** ❌ |

### 🎭 Chatterbox Turbo Expressive Tags (Type `/` in Text Box)
- **Inline Sound Effects:** `[laugh]` `[chuckle]` `[gasp]` `[cough]` `[sigh]` `[groan]` `[sniff]` `[shush]` `[clear throat]`
- **Delivery Style Tags:** `[angry]` `[crying]` `[dramatic]` `[fear]` `[happy]` `[narration]` `[sarcastic]` `[surprised]` `[whispering]` `[advertisement]`

> [!NOTE]
> Paralinguistic tags केवल **Chatterbox Turbo** समझता है — Qwen3-TTS, LuxTTS, Chatterbox Multilingual, और TADA इन tags को literal text की तरह पढ़ते हैं।

---

## 🎨 Step 2: Workspace Walkthrough (Cloning, Stories, Effects & Dictation)

### 1️⃣ Voicebox Main Dashboard & Audio Waveform

![Voicebox Main UI Dashboard & Profiles](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/jamiepine_voicebox_official_setup_guide/screenshots/scene_01_voicebox_main_ui.png)

![Voicebox Speech Generation Workspace](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/jamiepine_voicebox_official_setup_guide/screenshots/scene_02_voicebox_cloning_studio.png)

- 👀 **Features On-Screen:** Left sidebar से Voices, Stories, Dictation/Captures, Models, और Settings खोलते हैं। हर voice card पर preview, download, edit, और delete buttons मिलते हैं, नीचे live yellow waveform scrubber (`0:07 / 0:10`) चलता है।
- 📄 **Unlimited Length + Provenance:** Text `50,000` characters तक जा सकता है (Indic/Arabic/CJK punctuation और `[tags]` को बचाकर `100–5,000` char chunks में split + `0–200ms` crossfade), और हर generation के **Original**, **Effects**, व **Takes** versions सुरक्षित रहते हैं।

---

### 2️⃣ Multi-Track Stories Timeline & Spotify `pedalboard` Effects

![Voicebox Stories Timeline Editor](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/jamiepine_voicebox_official_setup_guide/screenshots/scene_03_voicebox_stories_effects.png)

- 🎬 **Stories Editor:** Conversations, podcasts और audiobooks के लिए multi-track timeline (drag-and-drop, inline trim/split, synchronized playhead, per-clip version pinning, और **M4B/MP3 Export Audio**)।
- 🎚️ **8 `pedalboard` Audio Effects + 4 Built-in Presets (`Robotic`, `Radio`, `Echo Chamber`, `Deep Voice`):**
  - `Pitch Shift` (`±12` semitones), `Reverb`, `Delay`, `Chorus / Flanger`, `Compressor`, `Gain` (`-40` to `+40 dB`), `High-Pass Filter`, `Low-Pass Filter`।

---

### 3️⃣ Clone Voice (`Upload` / `Record` / `System Audio`) & Global Dictation

![Voicebox Clone Voice Modal](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/jamiepine_voicebox_official_setup_guide/screenshots/scene_04_voicebox_models_dictation.png)

- 🛠️ **3 Ways to Clone a Voice:** **Upload** audio file, सीधे mic से **Record**, या **System Audio** capture करें + optional **Reference Text** व Language (`English`, Hindi via Chatterbox, आदि) चुनकर **Create Profile** दबाएँ!
- 🎤 **Global Dictation (`WisprFlow` Alternative):** System-wide hotkey (push-to-talk या tap-toggle — hold के बीच `Space` दबाने पर toggle mode में upgrade!) + floating pill (`recording → transcribing → refining → speaking`)। macOS में focused text box में auto-paste भी काम करता है।
- 📝 **STT (`Whisper` + `Parakeet TDT 0.6B v3`):** Whisper Base/Small/Medium/Large/`Turbo` (`~8x` faster, ~99 languages) + NVIDIA **Parakeet TDT 0.6B v3** (`25` European languages, `CC-BY-4.0`)।
- 🧠 **Voice Personalities (`Qwen3` `0.6B`/`1.7B`/`4B`):** किसी भी profile को custom persona देकर **Compose** और **Speak in character** use करें।

---

## 🔌 Step 3: REST API, OpenAI Endpoint & MCP Agent Voice (`127.0.0.1:17493`)

### 🌐 REST & OpenAI-Compatible Endpoints

```bash
# Generate speech
curl -X POST http://127.0.0.1:17493/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world", "profile_id": "abc123", "language": "en"}'

# Make any script speak with the floating overlay pill
curl -X POST http://127.0.0.1:17493/speak \
  -H "Content-Type: application/json" \
  -H "X-Voicebox-Client-Id: my-script" \
  -d '{"text": "Deploy complete.", "profile": "Morgan"}'

# OpenAI-compatible TTS endpoint (change base_url to http://127.0.0.1:17493/v1)
curl -X POST http://127.0.0.1:17493/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"model": "tts-1", "voice": "Morgan", "input": "Hello world"}' \
  --output hello.wav

# Transcribe audio
curl -X POST http://127.0.0.1:17493/transcribe \
  -F "file=@recording.wav" -F "model=turbo"
```

### 🤖 MCP Server Integration (`voicebox_speak`, `voicebox_transcribe`, `voicebox_list_captures`, `voicebox_list_profiles`)

- **Claude Code 1-Liner (`HTTP` Transport):**

```bash
claude mcp add --transport http voicebox \
  http://127.0.0.1:17493/mcp \
  --header "X-Voicebox-Client-Id: claude-code"
```

- **Cursor / Windsurf / VS Code JSON:**

```json
{
  "mcpServers": {
    "voicebox": {
      "url": "http://127.0.0.1:17493/mcp",
      "headers": { "X-Voicebox-Client-Id": "cursor" }
    }
  }
}
```

- **Stdio Fallback (`voicebox-mcp`):**

```json
{
  "mcpServers": {
    "voicebox": {
      "command": "/Applications/Voicebox.app/Contents/MacOS/voicebox-mcp",
      "env": { "VOICEBOX_CLIENT_ID": "claude-desktop" }
    }
  }
}
```

> Full interactive API docs run locally at `http://127.0.0.1:17493/docs`!

---

## 🛠️ Step 4: Build from Source & GPU Support

### ⚡ Prerequisites & Local Dev Commands
- **Prerequisites:** `Bun`, `Rust`, `Python 3.12`, `Tauri Prerequisites`, `just` (`brew install just` / `cargo install just`), (`Xcode` on macOS).

```bash
git clone https://github.com/jamiepine/voicebox.git
cd voicebox

just setup   # creates Python venv and installs dependencies
just dev     # starts FastAPI backend + Tauri desktop app
```

- **Build Binaries Locally:** `just build` (CPU server + Tauri app) · `just build-local` (Windows CPU + CUDA + Tauri) · Agent TTS engine skill: `.agents/skills/add-tts-engine/SKILL.md`.
- **Docker:** Run `docker compose up` inside repo root (custom models path via `VOICEBOX_MODELS_DIR`).

### 🖥️ GPU Acceleration Matrix

| Platform | Backend | Notes |
| :--- | :--- | :--- |
| **macOS Apple Silicon** | `MLX (Metal)` | `4–5x` faster via Metal GPU |
| **Windows NVIDIA** | `PyTorch (CUDA)` | Auto-downloads native CUDA binary inside app |
| **Linux NVIDIA** | `PyTorch (CUDA)` | Auto-downloads native CUDA binary inside app |
| **Linux AMD** | `PyTorch (ROCm)` | Auto-downloads native ROCm binary + sets `HSA_OVERRIDE_GFX_VERSION` |
| **Windows Any GPU / Intel Arc** | `DirectML` / `PyTorch XPU` | Source build only (`torch-directml` / XPU PyTorch) |
| **Any Platform** | `CPU` | Works everywhere (Kokoro `82M` & LuxTTS `150x` CPU friendly!) |

---

## ⌨️ Quick Command Cheat Sheet

| Purpose | Exact Command |
| :--- | :--- |
| **Clone Repo (or Archived Copy)** | `git clone https://github.com/jamiepine/voicebox.git` |
| **Setup & Run Dev (`just`)** | `just setup && just dev` |
| **Connect Claude Code MCP** | `claude mcp add --transport http voicebox http://127.0.0.1:17493/mcp --header "X-Voicebox-Client-Id: claude-code"` |
| **OpenAI-Compatible Speech API** | `POST http://127.0.0.1:17493/v1/audio/speech` |
| **Interactive Swagger Docs** | `http://127.0.0.1:17493/docs` |

---

## 📋 Actionable Setup Checklist

- [ ] Desktop (`macOS` DMG / `Windows` `.exe` or `.msi` / `Linux` `.AppImage` or `.deb`) या Docker (`docker compose up`) install करें।
- [ ] First launch पर GPU backend (`Metal` / `CUDA` / `ROCm`) और **Kokoro (`82M`)**, **LuxTTS**, या Hindi के लिए **Chatterbox Multilingual (`23` langs)** डाउनलोड करें।
- [ ] `Clone voice` में `Upload` / `Record` / `System Audio` से कम से कम एक clean voice profile बनाएँ।
- [ ] Global Dictation hotkey (`Settings`) और AI agents के लिए `MCP` (`http://127.0.0.1:17493/mcp`) connect करें।
- [ ] Client work के लिए **OmniVoice (`CC-BY-NC`)** से बचें और केवल `Apache-2.0` / `MIT` engines चुनें।

---

## ⚠️ Common Mistakes & Pro Tips

- ⚠️ **Mistake 1 — Emotion Tags गलत Engine में डालना:** `[laugh]`, `[sigh]` जैसे tags केवल **Chatterbox Turbo** में काम करते हैं — बाकी engines उन्हें पढ़ देते हैं।
- ⚠️ **Mistake 2 — Reverse Proxy / Docker Port Security Error (`v0.7`):** `0.7` में DNS rebinding protection strict है — LAN hostname या Docker proxy से access करने से पहले `0.7.0` changelog का Security section पढ़ें।
- ⚠️ **Mistake 3 — Commercial Work में OmniVoice चुनना:** OmniVoice `CC-BY-NC` (non-commercial) है; commercial projects के लिए **Qwen3-TTS (`Apache-2.0`)**, **Kokoro (`Apache-2.0`)**, **LuxTTS (`Apache-2.0`)**, या **Chatterbox (`MIT`)** चुनें।
- 💡 **Pro Tip:** AI agents (`Claude Code`, `Cursor`, `Cline`) में अलग-अलग per-client voices bind करें (`Settings → MCP`) ताकि बिना स्क्रीन देखे पता चले कौन-सा agent बोल रहा है!

---

## 🔑 Key Terms & Glossary

- **Tauri (`Rust`):** Electron की तुलना में हल्का desktop framework जो Voicebox की native UI व global hotkey/auto-paste चलाता है।
- **`pedalboard`:** Spotify की open-source C++/Python audio effects library (`8` effects in Voicebox)।
- **Paralinguistic Tags:** Speech में हँसी, साँस या फुसफुसाहट जैसे expressions (`[laugh]`, `[whispering]`)।
- **Captures Tab:** Dictation, mic recording और uploaded audio + STT transcript का searchable archive।

---

## ❓ Frequently Asked Questions (FAQ)

1. **क्या Voicebox में Hindi (हिंदी) voice cloning व TTS चलता है?**  
   हाँ — **Chatterbox Multilingual (`MIT`)** `23` languages में **Hindi** भी support करता है।
2. **VoiceStudio (`debpalash/VoiceStudio`) और Voicebox (`jamiepine/voicebox`) में मुख्य अंतर क्या है?**  
   **Voicebox (`MIT`, Tauri Rust desktop + Docker)** पर **Chatterbox Turbo tags (`[laugh]`)**, **Global Dictation**, **Spotify `pedalboard` effects**, **OpenAI `/v1/audio/speech` API**, और **`voicebox_speak` MCP** खास मजबूत हैं; वहीं **VoiceStudio (`AGPL-3.0`)** में `646` languages, **VoxCPM2**, और **Android `.apk`** भी मिलता है — दोनों अब एक ही **`Voice_Studio/`** folder में हैं!
3. **क्या Android पर Voicebox का direct APK मिलता है?**  
   v0.7.3 release में केवल Desktop (`macOS`, `Windows`, `Linux`) और Server binaries (`CUDA`/`ROCm`) आते हैं (`Mobile companion` roadmap में है)। Phone से use करने के लिए Desktop/Docker backend या Android APK वाले [`debpalash/VoiceStudio`](../debpalash_voicestudio_official_setup_guide/debpalash_voicestudio_official_setup_guide.md) का उपयोग करें।

---

## 💰 Prerequisites & Cost Breakdown

| Component | License / Scope | Storage / Requirements | Cost |
| :--- | :--- | :--- | :---: |
| **Voicebox App + Backend** | `MIT` *(Bundled GPL binaries notice)* | `~540–792 MB` installer + Models | **100% Free** |
| **Qwen3-TTS / Kokoro / LuxTTS / Chatterbox** | `Apache-2.0` / `MIT` | Commercial Use Allowed ✅ | **100% Free** |
| **Whisper / Parakeet STT + Local Qwen3 LLM** | `Apache-2.0` / `MIT` / `CC-BY-4.0` | Runs locally (CPU / GPU) | **100% Free** |
| **OmniVoice (`CC-BY-NC`)** | Opt-in engine | Non-commercial only ❌ | **100% Free** |
