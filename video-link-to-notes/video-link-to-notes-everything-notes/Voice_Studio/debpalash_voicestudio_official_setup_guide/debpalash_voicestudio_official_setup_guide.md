# 🎙️ VoiceStudio (`debpalash/VoiceStudio`) — Official Complete Setup, Models, Android APK, Docker & MCP Guide

> 🚀 **Genius Trading Wallah** • 🌐 **Best View (All Images & Diagrams):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/debpalash_voicestudio_official_setup_guide.md)

| Field | Details |
| :--- | :--- |
| 📦 **Repository / Project** | `debpalash/VoiceStudio` (Latest Release: **`v0.6.3`**, `2026-12-24`) |
| 👤 **Creator / Maintainer** | [Palash Debnath (`@debpalash`)](https://github.com/debpalash) · Shimul Debnath (`@velixio`) |
| 📁 **Category** | `Voice_Studio` |
| ⭐ **GitHub Stars & License** | `135,736 ⭐` · App License: **`AGPL-3.0`** |
| 📅 **Upload Date** | `2026-12-26` |
| 🔗 **Source URL** | [https://github.com/debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) |
| 📦 **Archived Mirror (`all-repos`)** | [Satyenderparihar/all-repos/Voice_Studio/VoiceStudio](https://github.com/Satyenderparihar/all-repos/tree/main/Voice_Studio/VoiceStudio) (`5,530` files archived) |
| 📝 **Full Repo Docs** | [full_repo_docs.txt](full_repo_docs.txt) |
| ⚡ **Difficulty & Setup Time** | Beginner (1-Click App / APK) → Advanced (Docker / Source) · ~5–15 minutes |
| 🏷️ **Tags** | `#Voice_Studio` `#VoiceStudio` `#VoxCPM2` `#OmniVoice` `#ElevenLabsAlternative` `#VoiceCloning` `#VideoDubbing` `#AndroidAPK` `#OpenSource` |

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 🎙️ **100% Free, Fully-Local ElevenLabs Alternative:** [`debpalash/VoiceStudio`](https://github.com/debpalash/VoiceStudio) (`135K+ ⭐`, `v0.6.3`) एक open-source device-native AI audio studio है जो बिना किसी account या cloud API के **Voice Cloning (`5–15s` sample)**, **Voice Design**, **Video Dubbing**, **Dictation**, **Transcription**, और **Audiobook / Multi-speaker Stories** **`646` languages** में चलाता है।
- 🧠 **18+ Built-in TTS Engines (Including `VoxCPM2`):** Default **`OmniVoice` (`2.40 GB`, `600+` languages)** के साथ-साथ Settings → Models में **`VoxCPM2` (`5.00 GB`, `30` languages, `48 kHz`, studio voice design — Commercial OK!)**, **`CosyVoice 3`**, **`KittenTTS` (`81.9 MB`)**, **`GPT-SoVITS`**, **`IndexTTS 2.5`**, **`MOSS-TTS-Nano`**, **`Supertonic-3`**, और **`Sherpa-ONNX`** सीधे app के अंदर install होते हैं।
- 📱 **Cross-Platform (Android, Windows, macOS, Linux, iOS & Docker):** Android `10+` के लिए official **`VoiceStudio-0.6.3-android.apk` (`134 MB`)**, Windows `.exe`, macOS Homebrew/DMG, Linux `.deb`/AppImage/Snap/AUR, और Docker images (CPU / CUDA / ROCm) तैयार मिलते हैं।
- ⚙️ **Developer Integrations:** Local REST API (`:3900`), **MCP Server** (PIN-protected LAN share + private Tailscale Serve), CLI, `npx skills add debpalash/VoiceStudio`, और optional paid **Pro** / upcoming **Cloud** tiers भी उपलब्ध हैं।

---

## ⏱️ Quick Navigation Index

| Section | Topic Covered | Jump |
| :---: | :--- | :--- |
| 🧰 | [Platform Installers & Model Engines Overview](#-overview-platforms--built-in-engines) | Platforms + `VoxCPM2` / `OmniVoice` Matrix |
| 📱 | [Step 1: Android APK, F-Droid & Obtainium Setup](#-step-1-android--ios-mobile-setup-v063-apk) | Direct `134 MB` APK + Offline Models |
| 💻 | [Step 2: Windows, macOS, Linux & Docker Setup](#-step-2-desktop-windows-macos-linux--docker-setup) | 1-Line Installers, Vulkan/ROCm, Docker |
| 🎛️ | [Step 3: Workspace Walkthrough (Clone, Dub, Design, Stories)](#-step-3-workspace-walkthrough-all-core-tools) | UI Screens + Settings + MCP / LAN |
| 🧠 | [Step 4: Local Models, `VoxCPM2`, Model Packs & Licenses](#-step-4-model-manager-voxcpm2-model-packs--licensing) | Commercial OK vs CC-BY-NC |
| 🛠️ | [Step 5: Run from Source, Coding Agent & Agent Skills](#-step-5-run-from-source-cli--agent-skills) | `bun run dev` & `npx skills` |
| ⌨️ | [Quick Command Cheat Sheet & Checklist](#%EF%B8%8F-quick-command-cheat-sheet) | Copy-Ready Commands |

---

## 🧰 Overview: Platforms & Built-in Engines

### 📥 Official `v0.6.3` Downloads (`2026-12-24`)

| Platform | Direct Asset / Method | Size | Direct Link |
| :--- | :--- | :---: | :--- |
| 🤖 **Android (`10+`)** | `VoiceStudio-0.6.3-android.apk` / F-Droid / Obtainium | `134 MB` | [⬇️ Download APK](https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-android.apk) |
| 🪟 **Windows (`x64` / `ARM64`)** | `VoiceStudio-0.6.3-win-x64.exe` / PowerShell / Store | `169 MB` | [⬇️ Download EXE](https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-win-x64.exe) |
| 🍎 **macOS (`ARM64` / `x64`)** | `VoiceStudio-0.6.3-mac-arm64.dmg` / Homebrew | `186 MB` | [⬇️ Download DMG](https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-mac-arm64.dmg) |
| 🐧 **Linux (`x64`)** | `.AppImage` / `.deb` / Snap / AUR / Nix | `157–191 MB` | [⬇️ All Releases](https://github.com/debpalash/VoiceStudio/releases/latest) |
| 📱 **iPhone / iPad (`iOS 17+`)** | App Store / `VoiceStudio-0.6.3-ios-unsigned.ipa` | `27 MB` | [🍏 App Store](https://apps.apple.com/app/id6825961700) |
| 🐳 **Docker** | `ghcr.io/debpalash/voicestudio:stable` (CPU / CUDA / ROCm) | Cloud/Server | [🐳 Docker Guide](https://github.com/debpalash/VoiceStudio/blob/main/docs/install/docker.md) |

### 🔄 VoiceStudio End-to-End Architecture

```mermaid
flowchart LR
    A["🎙️ Reference Audio (5-15s) / Video / Script"] --> B["⚡ VoiceStudio Engine Hub"]
    B --> C["🧠 Local TTS (OmniVoice · VoxCPM2 · CosyVoice3 · KittenTTS)"]
    B --> D["🎬 Dubbing + Whisper ASR + Argos Translator"]
    B --> E["🔌 Dev Automation (Local API :3900 · MCP · Watch Folders)"]
    C --> F["🎧 48 kHz Cloned Speech / Multi-Speaker Audiobook / MP4 Dub"]
```

---

## 📱 Step 1: Android & iOS Mobile Setup (`v0.6.3` APK)

Android `10+` और iOS `17+` दोनों के लिए VoiceStudio on-device (model download के बाद **100% offline**) चलता है:

- ⬇️ **Direct APK Install (Android 10+):**
  - Direct APK download link: [`VoiceStudio-0.6.3-android.apk`](https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-android.apk) (`134 MB`, Preview release)
  - USB (`adb`) से install करने के लिए:

```sh
adb install -r VoiceStudio-*-android.apk
```

- 📦 **F-Droid Repository (Auto-Updates के लिए):** अपने F-Droid compatible client में नीचे दिया URL add करें:

```text
https://debpalash.github.io/VoiceStudio/fdroid/repo
```

- 🔄 **Obtainium (`GitHub Releases` Auto-Tracker):** Obtainium में सीधे repo जोड़ें:

```text
https://github.com/debpalash/VoiceStudio
```

> [!NOTE]
> Phone पर lightweight & fast inference के लिए Model Manager में **KittenTTS (`81.9 MB`)**, **MOSS-TTS-Nano (`409.6 MB`, CPU realtime)**, या **Sherpa-ONNX** जैसे CPU-friendly models चुनना सबसे तेज़ रहता है; बड़े models (`OmniVoice 2.4 GB`, `VoxCPM2 5.0 GB`) desktop GPU/Apple Silicon या server backend पर बहुत तेज़ चलते हैं।

---

## 💻 Step 2: Desktop (Windows, macOS, Linux) & Docker Setup

### 🪟 Windows (`10/11 x64` · NVIDIA CUDA · AMD ROCm · Vulkan · CPU)
PowerShell में एक command चलाएँ:

```powershell
irm https://voicestudio.sh/install.ps1 | iex
```

- **GPU Notes:** Windows & Linux `x64` desktop installers में **OmniVoice GGUF (Vulkan)** included है। Experimental AMD **ROCm** support `RX 6000` RDNA2 GPUs (`gfx1030`, `gfx1031`, `gfx1032`) के लिए उपलब्ध है (`RX 6500 XT` excluded)। Non-ROCm Radeon cards भी **Settings → Performance → Auto (recommended)** पर Vulkan से run हो सकते हैं।

### 🍎 macOS (`13.3+` · Apple Silicon Metal MPS)
Homebrew से:

```sh
brew tap debpalash/tap
brew trust --cask debpalash/tap/voicestudio
brew install --cask debpalash/tap/voicestudio
```

या 1-command installer:

```sh
curl -fsSL https://voicestudio.sh/install | sh
```

*(Note: अगर macOS पर "VoiceStudio is damaged and can't be opened" दिखे, तो यह Gatekeeper block है — download corrupt नहीं है; [macOS Gatekeeper fix](https://github.com/debpalash/VoiceStudio/blob/main/docs/install/macos.md#gatekeeper-quarantine) देखें।)*

### 🐧 Linux (`x64` · CUDA · CPU · Vulkan)
- **One-Command Installer:**

```sh
curl -fsSL https://voicestudio.sh/install | sh
```

*(अगर `voicestudio.sh` unreachable हो, तो सीधा GitHub script चलाएँ: `curl -fsSL https://raw.githubusercontent.com/debpalash/VoiceStudio/main/scripts/install.sh | sh`)*

- **Ubuntu / Debian (`.deb`):**
```sh
sudo apt install ./VoiceStudio-*-linux-x64.deb
```
- **AppImage:**
```sh
chmod +x VoiceStudio-*-linux-x64.AppImage
./VoiceStudio-*-linux-x64.AppImage
```
- **Snap Store (mic permission के साथ):**
```sh
sudo snap install voicestudio
sudo snap connect voicestudio:audio-record
```
- **Arch Linux (`AUR`):** `yay -S voicestudio-bin` (या `paru -S voicestudio-bin`)

### 🐳 Docker Server Mode (`CPU / CUDA / ROCm` — Port `3900`)
किसी भी PC, VPS या cloud server (e.g., Google Colab / Docker host) पर local server और Web UI चलाने के लिए:

```sh
export OMNIVOICE_API_KEY="$(openssl rand -hex 32)"
docker run -d --name omnivoice \
  -p 127.0.0.1:3900:3900 \
  -e OMNIVOICE_API_KEY \
  -e OMNIVOICE_DATA_DIR=/app/omnivoice_data \
  -v omnivoice-data:/app/omnivoice_data \
  ghcr.io/debpalash/voicestudio:stable
printf 'API key: %s\n' "$OMNIVOICE_API_KEY"
```

- Browser में खोलें: `http://localhost:3900` और printed API key डालें (Docker Hub mirror: `palashdeb/omnivoice-studio:stable`)।

---

## 🎛️ Step 3: Workspace Walkthrough (All Core Tools)

### 🏠 1. Workspace Overview & Main Modules

![VoiceStudio Workspace Overview](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_01_voicestudio_overview.png)

- 👀 **Home Dashboard Modules:**
  - **Voice cloning:** `5–15 seconds` की साफ आवाज से किसी भी आवाज का clone बनाएँ।
  - **Design:** Text description लिखकर बिल्कुल नई आवाज generate करें।
  - **Dubbing:** Videos को translate करके original timing के साथ dub करें।
  - **Stories & Audiobook:** Multiple voices के scenes और chapter-wise audiobooks बनाएँ।
  - **Gallery:** सैकड़ों पहले से designed ready-made voices एक click में चुनें।
  - **Transcribe & Workflows & Tools:** Speech-to-text, local automation pipelines, audio format conversion, और **ACE Music (`Music → Make Music`)** से instrumental tracks/songs।

---

### 🧬 2. Voice Cloning Studio

![VoiceStudio Voice Cloning Workspace](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_02_voice_cloning_workspace.png)

- 🛠️ **Steps:**
  1. Left panel में अपना saved voice (`Demo Voice` या नई `5–15s` recording) चुनें।
  2. Center editor में script टाइप या `Import script` / `Paste` करें।
  3. Language dropdown (`Auto` या `646` supported languages में से चुनें) व expression preset (`Standard` / **Fish Audio Drama 3** में inline laughter/whispers!) set करें।
  4. **`Synthesize audio`** (shortcut: `Ctrl + Enter`) दबाएँ — तुरंत machine पर audio generate हो जाता है।

---

### 🎬 3. Video Dubbing Studio (`MP4 · MOV · MKV · WEBM · MP3 · WAV · FLAC · M4A`)

![VoiceStudio Video Dubbing Workspace](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_03_video_dubbing_workspace.png)

- 🛠️ **Dubbing Workflow (On-Screen Features):**
  1. **Upload and transcribe:** Local file drag/choose करें या सीधे **video URL paste** करें; Spoken language (`Auto`) और Speakers (`Auto` + optional **Diarisation**) detect होता है।
  2. **Dub into:** Target language (e.g., Hindi, Spanish, Français, 中文, 日本語) + Dialect चुनें।
  3. **Translator Mode:** **Argos (`Local, Fast`, 100% offline)** या **Agent (LLM)**; Translation quality में **`Fast`** (literal), **`Autofit`**, या **`Cinematic`** (LLM natural timing) चुन सकते हैं।
  4. **Sync Playheads:** स्क्रीन पर `A ORIGINAL` और `B DUBBED` waveforms साथ-साथ play करके line-by-line edit कर सकते हैं।

---

### 🎨 4. Voice Design Studio

![VoiceStudio Voice Design Workspace](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_04_voice_design_workspace.png)

- 🛠️ **Text Prompt से नई Voice बनाएँ:**
  - `Describe your voice` box में लिखें (e.g., `"A middle-aged British male narrator with a low pitch."`) या built-in **Starting points** चुनें (`Narrator`, `Casual`, `News Anchor`, `Storyteller`, `Corporate`, `Energetic`, `Authoritative`, `Excited child`, `Whisper`, `Surprised`, `Elder`, `Sichuan`)।
  - Pre-built showcases सुनें (`The Librarian`, `The Anchor`, `The Helpdesk`, `Captain Crusty`, `The Podcaster`, `Junior Quacks`, `The Sichuan Friend`) और **`Save as voice profile`** से हमेशा के लिए save कर लें।

---

## 🧠 Step 4: Model Manager (`VoxCPM2`), Model Packs & Licensing

![VoiceStudio Local Models Manager Including VoxCPM2](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_05_local_models_manager.png)

![VoiceStudio Model Packs Tiers](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/Voice_Studio/debpalash_voicestudio_official_setup_guide/screenshots/scene_06_model_packs_catalog.png)

App कभी भी बिना पूछे model download नहीं करता — आप **Settings → Models** से जरूरत के हिसाब से **`Fast` / `Balanced` / `Quality` / `Max` Model Packs** (या individual models + Hugging Face mirror toggle) डाउनलोड कर सकते हैं:

| Engine (`Settings → Models → TTS`) | Languages & Features | Size | Hardware | License |
| :--- | :--- | :---: | :--- | :--- |
| **VoiceStudio (`k2-fsa/OmniVoice`)** *(Default)* | `600+` (`646` langs) zero-shot | `2.40 GB` | Apple MPS / GPU / CPU | **Non-commercial** (`CC-BY-NC`) |
| **`VoxCPM2`** | `30` langs, **studio `48 kHz`**, voice design | `5.00 GB` | Apple MPS / GPU | **Commercial OK** ✅ |
| **CosyVoice 3** | `9` langs, zero-shot, instruct | `9.80 GB` | GPU / CPU | **Commercial OK** ✅ (`Apache-2.0`) |
| **KittenTTS** | English, `8` preset voices | `81.9 MB` | **CPU Realtime** | **Commercial OK** ✅ |
| **MOSS-TTS-Nano** | `20` langs, `48 kHz` | `409.6 MB` | **CPU Realtime** | **Commercial OK** ✅ |
| **GPT-SoVITS** | `5` langs, zero-shot (`RTF 0.014`) | `2.00 GB` | GPU / CPU | **Commercial OK** ✅ (`MIT`) |
| **MLX-Audio (`mac-ARM`)** | `14+` engines (`Kokoro`, `CSM`, `Dia`, `Qwen3`...) | Varies | Apple Silicon | Check per model |
| **OmniVoice (GGUF)** | Hardware-adaptive local GGUF | Adaptive | **Vulkan** / CPU | Check model card |
| **Supertonic-3** | `31` langs, `7` preset voices | Lightweight | **CPU ONNX** | `OpenRAIL-M` |
| **Sherpa-ONNX & IndexTTS 2.5** | `20+` universal WASM engines / Emotion cloning | Varies | CPU / GPU | Open source |

> [!IMPORTANT]
> **Commercial Work Warning (Client Projects):**  
> VoiceStudio का **code `AGPL-3.0`** (free & commercial use under AGPL terms) है, **लेकिन model weights के licenses अलग हैं!** Default **OmniVoice (`CC-BY-NC`)** non-commercial है — client काम के लिए **VoxCPM2**, **CosyVoice 3 (`Apache-2.0`)**, **KittenTTS**, **MOSS-TTS-Nano**, या **GPT-SoVITS (`MIT`)** जैसे **`Commercial OK`** badges वाले models चुनें।

---

## 🛠️ Step 5: Run from Source, CLI, MCP Sharing & Agent Skills

### 🔌 MCP, LAN & Tailscale Remote Sharing
- **Settings → Sharing & Remote Access** में जाकर:
  - **PIN-protected LAN Share** (default ON) से घर/ऑफिस के phone और PC एक-दूसरे के models/GPU share कर सकते हैं।
  - **Tailscale Serve** (default OFF) से private remote device पर भी MCP server access कर सकते हैं।

### 💻 Source Build (`Git + Bun + Python`)

```bash
git clone https://github.com/debpalash/VoiceStudio.git
cd VoiceStudio
bun run dev
```

*(सिर्फ Python environment rebuild करने के लिए: `bun run setup:api`; UI की 50 languages, CLI, Local API & MCP docs repo के `/docs/` folder में शामिल हैं।)*

### 🤖 AI Coding Agent Auto-Install & Skills
Claude Code, Codex या Cursor जैसे agent में सीधे यह prompt देकर setup कराएँ:

```text
Install the VoiceStudio app on this device and verify it works, following
https://github.com/debpalash/VoiceStudio/blob/main/docs/install/agent.md
```

या reusable agent skills add करें (`voicestudio` और `voicestudio-maintainer`):

```sh
npx skills add debpalash/VoiceStudio
```

---

## ⌨️ Quick Command Cheat Sheet

| Purpose | Exact Command |
| :--- | :--- |
| **Download Android APK (`v0.6.3`)** | `https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-android.apk` |
| **Install via USB `adb`** | `adb install -r VoiceStudio-*-android.apk` |
| **F-Droid Repo URL** | `https://debpalash.github.io/VoiceStudio/fdroid/repo` |
| **Obtainium Repo URL** | `https://github.com/debpalash/VoiceStudio` |
| **macOS / Linux 1-Line Install** | `curl -fsSL https://voicestudio.sh/install \| sh` |
| **Windows PowerShell Install** | `irm https://voicestudio.sh/install.ps1 \| iex` |
| **Run Docker CPU Server (`:3900`)** | `docker run -d -p 127.0.0.1:3900:3900 ghcr.io/debpalash/voicestudio:stable` |
| **Clone & Run from Source** | `git clone https://github.com/debpalash/VoiceStudio.git && cd VoiceStudio && bun run dev` |
| **Install Agent Skills** | `npx skills add debpalash/VoiceStudio` |

---

## 📋 Actionable Setup Checklist

- [ ] अपनी device चुनें: Android (`VoiceStudio-0.6.3-android.apk` `134 MB`), Windows (`.exe`/PowerShell), macOS (Homebrew/DMG), Linux, या Docker (`:3900`)।
- [ ] App open करें → **Settings → Models** से CPU/GPU के हिसाब से **`Balanced` Model Pack** या **`VoxCPM2` (`Commercial OK`) / `KittenTTS` / `OmniVoice`** डाउनलोड करें।
- [ ] Radeon GPU users: **Settings → Performance → Processing device → Auto** चुनकर **OmniVoice (GGUF) Self-test** run करें (`Vulkan` GPU verify हो जाएगा)।
- [ ] Client projects के लिए model badge (`Commercial OK` vs `Non-commercial`) जरूर check करें।
- [ ] Video Dubbing के लिए **Argos (`Local, Fast`)** या **Cinematic (LLM)** + `Sync playheads` test करें।

---

## ⚠️ Common Mistakes & Pro Tips

- ⚠️ **Mistake 1 — Default OmniVoice से Commercial Client Work करना:** OmniVoice weights `CC-BY-NC` (non-commercial) हैं — client काम के लिए **VoxCPM2** (`5 GB`), **CosyVoice 3** (`Apache-2.0`), **GPT-SoVITS** (`MIT`), या **KittenTTS** चुनें।
- ⚠️ **Mistake 2 — Phone पर 5–10 GB भारी Model बिना Check किए चुनना:** Mobile CPU पर `KittenTTS (81.9 MB)` या `MOSS-TTS-Nano (409.6 MB)` बहुत fast चलते हैं, या LAN/Tailscale से अपने PC के GPU backend को connect करें।
- ⚠️ **Mistake 3 — macOS पर "Damaged" Dialog से डर जाना:** यह macOS Gatekeeper warning है; repo के `docs/install/macos.md#gatekeeper-quarantine` से 1 command में खुल जाता है।
- 💡 **Pro Tip — Inline Reactions:** हँसी, फुसफुसाहट (whisper) और expressive reactions के लिए model list में **Fish Audio Drama 3** चुनें (license check करके)।

---

## 🔑 Key Terms & Glossary

- **OmniVoice (`k2-fsa`):** VoiceStudio का default `2.40 GB` multilingual TTS model जो `600+` (`646`) भाषाओं में zero-shot cloning करता है।
- **`VoxCPM2`:** VoiceStudio Model Manager में integrated `5.00 GB` studio-grade `48 kHz` engine (`30` languages, voice design, **Commercial OK** — इस repo और [`voxcpm2_free_elevenlabs_alternative_guide`](../voxcpm2_free_elevenlabs_alternative_guide/voxcpm2_free_elevenlabs_alternative_guide.md) दोनों इसी category में आते हैं!)।
- **Diarisation:** Audio/video में एक से ज़्यादा speakers होने पर यह पहचानना कि किस समय कौन बोल रहा है।
- **Argos Translate:** App के अंदर मिलने वाला 100% offline local translator engine।
- **Model Packs (`Fast` / `Balanced` / `Quality` / `Max`):** Hardware RAM/architecture के अनुसार pre-tuned TTS + Whisper + Parakeet bundles।

---

## ❓ Frequently Asked Questions (FAQ)

1. **क्या VoiceStudio पूरी तरह Free और Offline चलता है?**  
   हाँ — app **`AGPL-3.0`** open-source है, 100% आपके device पर बिना account या cloud API के चलता है (एक बार model download करने के बाद offline)।
2. **`VoiceStudio Pro` और `VoiceStudio Cloud` क्या हैं?**  
   **Pro** (optional closed-source commercial code license) multi-device GPU offloading और commercial license email देता है (`3 devices`, `7-day` refund); **Cloud** बिना GPU वाले users के लिए आने वाली hosted API है। Free local desktop/mobile app हमेशा free रहता है।
3. **क्या Android Termux में पूरा Electron/Python source चलाना सही है?**  
   Android पर Electron source compile करने की बजाय official [`VoiceStudio-0.6.3-android.apk`](https://github.com/debpalash/VoiceStudio/releases/download/v0.6.3/VoiceStudio-0.6.3-android.apk) (या LAN Share से PC Docker backend `:3900`) इस्तेमाल करना सबसे आसान और fast है।
4. **`VoxCPM2` और `VoiceStudio` का आपस में क्या संबंध है?**  
   **`VoxCPM2` खुद VoiceStudio के Model Manager (`Settings → Models → TTS`) के अंदर built-in engine के रूप में उपलब्ध है** — इसलिए दोनों को एक ही **`Voice_Studio/`** folder में रखा गया है!

---

## 💰 Prerequisites & Cost Breakdown

| Edition / Component | Scope | Hardware Needed | Cost |
| :--- | :--- | :--- | :---: |
| **VoiceStudio Local App (`AGPL-3.0`)** | Desktop (Win/Mac/Linux), Android APK, iOS, Docker | CPU, NVIDIA CUDA, Apple MPS, Radeon Vulkan/ROCm | **100% Free** |
| **Built-in Models (`VoxCPM2`, `CosyVoice 3`, `KittenTTS`, `OmniVoice`)** | `646` languages, cloning, dubbing, transcription | `82 MB – 10 GB` disk per engine | **100% Free** |
| **VoiceStudio Pro** *(Optional)* | Commercial code license + 3-device GPU sharing | Your own machines (`account required`) | Paid (Optional) |
| **VoiceStudio Cloud** *(Coming Soon)* | Hosted cloud GPU dubbing & TTS API | No local GPU required | Usage Credits |
