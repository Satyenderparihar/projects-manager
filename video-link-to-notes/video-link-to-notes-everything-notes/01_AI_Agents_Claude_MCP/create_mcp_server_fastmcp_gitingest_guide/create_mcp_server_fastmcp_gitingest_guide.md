# 🛠️ बिना कोडिंग अपना MCP Server बनाओ — FastMCP + Gitingest + ChatGPT Complete Guide

> 🚀 **Genius Trading Wallah** • 🌐 **Blog & Inline Player:** [Open Blog View](https://satyenderparihar.github.io/projects-manager/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/) • 📄 **Best View (GitHub MD):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/create_mcp_server_fastmcp_gitingest_guide.md)


| Metadata | Details |
| :--- | :--- |
| **📺 Video Title** | Create MCP Server in Easy Steps! Fun, Crazy & Cartoon-Style Guide – Watch Now!" |
| **👤 Creator / Channel** | [Aru Code (@Aru_code)](https://www.youtube.com/@Aru_code) |
| **⏱️ Duration** | `01:37` (96.3 seconds) |
| **🎞️ Resolution & FPS** | `1080×1920` (Vertical Short, 30 fps) |
| **📅 Upload Date** | `2025-05-05` |
| **📊 Stats (at capture)** | `42,634` Views • `3,005` Likes • `34` Comments |
| **🔗 Source URL** | [https://youtube.com/shorts/PMPrtvqrLo8](https://youtube.com/shorts/PMPrtvqrLo8) |
| **📝 Raw Transcript** | [full_transcript.txt](file:///data/user/0/ai.antialp/files/home/projects/video-link-to-notes-bot/output/yt_guide_PMPrtvqrLo8/full_transcript.txt) |
| **⚡ Difficulty & Setup Time** | Beginner-Friendly • `10–15 मिनट` (No-Code Prompt Trick + Ready Working Code) |
| **🏷️ Tags** | `#MCPServer #FastMCP #Gitingest #ChatGPT #TwilioAPI #WhatsAppAutomation #BlenderMCP #AIAutomation #NoCode #Python` |

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 🧩 **MCP Server क्या है?** यह एक **bridge (पुल)** है जो किसी AI app (जैसे ChatGPT, Claude, Gemini) को बाहर के apps/tools (जैसे **WhatsApp**, **Email**, **Files**, **Database**, **Blender**) से जोड़ता है — ताकि AI सिर्फ जवाब न दे, बल्कि असली काम भी कर सके।
- ⚡ **Zero-Code Trick (Video Method):** `github.com/jlowin/fastmcp` URL में बस `hub` हटाकर `ingest` लिखो → **`gitingest.com/jlowin/fastmcp`** से पूरा repository एक `.txt` file (`jlowin-fastmcp.txt`) में download करो → उसे **ChatGPT 4o** (या Gemini/Claude) में upload करके एक सिंपल English prompt दो।
- 🔄 **2026 Live Update (महत्वपूर्ण!):** वीडियो (May 2025) में दिखाया गया `jlowin/fastmcp` अब officially **`PrefectHQ/fastmcp`** (`29,070+ ⭐`, latest **`v4.2.10`**) पर transfer हो चुका है, और इसके docs में अब AI-friendly **`https://gofastmcp.com/llms.txt`** पहले से built-in है!
- 🚨 **Critical Code Fix Included:** वीडियो में ChatGPT 4o ने **`from fastmcp import tool`** लिख दिया था, जो कि **गलत (hallucinated) import** है! इस guide में वीडियो वाला exact screen output **और** नीचे **100% live-verified, काम करने वाला Python code (`@mcp.tool` decorator)** दोनों दिए गए हैं।

---

## ⏱️ Clickable Timestamp Index

| Timestamp | Section | Kya Sikhaya Gaya Hai |
| :---: | :--- | :--- |
| [00:00](https://youtu.be/PMPrtvqrLo8?t=0) | **Hook & MCP Concept** | Non-technical beginners के लिए MCP Server का simple WhatsApp example |
| [00:16](https://youtu.be/PMPrtvqrLo8?t=16) | **Step 1: Open FastMCP Repo** | `github.com/jlowin/fastmcp` खोलना (`FastMCP v2` page) |
| [00:21](https://youtu.be/PMPrtvqrLo8?t=21) | **Step 2: Gitingest URL Trick** | URL में `hub` → `ingest` बदलकर `gitingest.com/jlowin/fastmcp` खोलना |
| [00:27](https://youtu.be/PMPrtvqrLo8?t=27) | **Step 3: Download Context File** | `jlowin-fastmcp.txt` file (153 files, `324.2k` tokens) download करना |
| [00:34](https://youtu.be/PMPrtvqrLo8?t=34) | **Step 4: Upload to ChatGPT 4o** | ChatGPT 4o (या Gemini) में `+` → `Upload from computer` से file attach करना |
| [00:46](https://youtu.be/PMPrtvqrLo8?t=46) | **Step 5: Give Twilio Prompt** | Exact prompt लिखकर WhatsApp MCP server बनवाना |
| [01:00](https://youtu.be/PMPrtvqrLo8?t=60) | **Step 6: Generated `server.py`** | ChatGPT द्वारा बनाया गया `server.py` code (FastMCP + Twilio + dotenv) |
| [01:07](https://youtu.be/PMPrtvqrLo8?t=67) | **Step 7: Real-World Use Cases & Blender MCP** | Email reading, file read/write, database queries, और Blender + AI combo |
| [01:23](https://youtu.be/PMPrtvqrLo8?t=83) | **Wrap-up (Zero Code Written)** | बिना खुद एक line code लिखे MCP server बनाने का takeaway |

---

## 🧰 Overview & All Tools Table (Live-Verified)

> ❗ **IMPORTANT:** 
> वीडियो May 2025 का है। नीचे दिए गए **GitHub Stars, Forks, License और Repository Owners** `2026-12-21` को live `gh api` से verify किए गए हैं। जो repos rename/transfer हो चुके हैं, उन्हें साफ mark किया गया है।

| Tool / Resource | Category | Live Stats / License | Purpose | Official Link |
| :--- | :--- | :--- | :--- | :--- |
| **FastMCP** (`PrefectHQ/fastmcp`) ⚠️ *video में `jlowin/fastmcp`* | MCP Framework (Python & TS) | `29,070 ⭐` • `2,778` forks • `Apache-2.0` • Latest `v4.2.10` | Python में सबसे आसान और standard तरीके से MCP servers/clients बनाने का framework | [GitHub](https://github.com/PrefectHQ/fastmcp) • [Docs](https://gofastmcp.com) • [llms.txt](https://gofastmcp.com/llms.txt) |
| **Gitingest** (`coderamp-labs/gitingest`) ⚠️ *पहले `cyclotruc/gitingest`* | Repo-to-Prompt Tool | `16,390 ⭐` • `1,237` forks • `MIT` | किसी भी GitHub URL में `hub` → `ingest` लिखकर पूरी repo को एक LLM-ready `.txt` file में बदलता है | [Web](https://gitingest.com) • [GitHub](https://github.com/coderamp-labs/gitingest) • [Chrome Ext](https://chromewebstore.google.com/detail/adfjahbijlkjfoicpjkhjicpjpjfaood) • [Firefox](https://addons.mozilla.org/firefox/addon/gitingest) |
| **ChatGPT 4o** | AI Code Assistant | Web / App (Free tier + Plus) | Downloaded `.txt` context के आधार पर `server.py` code generate करने के लिए | [chatgpt.com](https://chatgpt.com/?model=gpt-4o) |
| **Google Gemini App** *(speaker alternative)* | AI Code Assistant | Web / App (Free tier + Advanced) | ChatGPT के विकल्प के रूप में बड़ी context files (`324k+` tokens!) के लिए और भी बेहतर | [gemini.google.com](https://gemini.google.com) |
| **Twilio Python SDK** (`twilio/twilio-python`) | Messaging API SDK | `2,090 ⭐` • `823` forks • `MIT` | Python से WhatsApp messages भेजने के लिए Official Twilio API library | [GitHub](https://github.com/twilio/twilio-python) • [WhatsApp Quickstart](https://www.twilio.com/docs/whatsapp/quickstart/python) |
| **python-dotenv** (`theskumar/python-dotenv`) | Config / Security | `8,923 ⭐` • `657` forks • `BSD-3-Clause` | `.env` file से secret keys (`TWILIO_ACCOUNT_SID`, `AUTH_TOKEN`) safely load करने के लिए | [GitHub](https://github.com/theskumar/python-dotenv) |
| **MCP Reference Servers** (`modelcontextprotocol/servers`) | Ready-Made Servers | `93,046 ⭐` • `12,087` forks | Files, Git, Fetch, Memory जैसे official ready-made MCP servers | [GitHub](https://github.com/modelcontextprotocol/servers) • [Docs](https://modelcontextprotocol.io) |
| **MCP for Blender** (`ahujasid/mcp-for-blender`) ⚠️ *पहले `ahujasid/blender-mcp`* | 3D + AI MCP Server | `40,336 ⭐` • `3,799` forks • `GPL-3.0` | वीडियो में mentioned **Blender + ChatGPT/Claude** वाला popular community MCP plugin | [Web](https://www.mcp-for-blender.com/) • [GitHub](https://github.com/ahujasid/mcp-for-blender) |

### 🔄 End-to-End Workflow Diagram

```mermaid
flowchart LR
    A["1. FastMCP Repo<br/>github.com/PrefectHQ/fastmcp"] --> B["2. Swap 'hub' → 'ingest'<br/>gitingest.com/..."]
    B --> C["3. Download .txt<br/>jlowin-fastmcp.txt"]
    C --> D["4. Upload to AI<br/>ChatGPT 4o / Gemini"]
    D --> E["5. Prompt<br/>Twilio WhatsApp MCP"]
    E --> F["6. Fix & Save<br/>server.py + .env"]
    F --> G["7. Connect Client<br/>Claude / Cursor / App"]
    G --> H["8. Live Action<br/>Send WhatsApp Message"]

    style A fill:#1e293b,stroke:#38bdf8,color:#f8fafc
    style B fill:#312e81,stroke:#818cf8,color:#f8fafc
    style C fill:#0f766e,stroke:#2dd4bf,color:#f8fafc
    style D fill:#1e3a5f,stroke:#60a5fa,color:#f8fafc
    style E fill:#7c2d12,stroke:#fb923c,color:#f8fafc
    style F fill:#713f12,stroke:#facc15,color:#f8fafc
    style G fill:#4c1d95,stroke:#c084fc,color:#f8fafc
    style H fill:#14532d,stroke:#4ade80,color:#f8fafc
```

---

## 📖 Step-by-Step Guide (Spoken Content + Screen Breakdown + Working Code)

### 🧩 Step 0: MCP Server क्या होता है? (`00:00 – 00:16`)

- 🗣️ **Speaker ने क्या कहा:** *"अगर तुम्हें नॉन-टेक्निकल बंदे हो तो भी वीडियो देखो। तुम्हें इस वीडियो में बताऊंगा तुम MCP Server कैसे बना सकते हो। मान लो तुम्हें ChatGPT है, उसको बोलोगे तुम WhatsApp पे किसी को मैसेज सेंड करना है — वो नहीं कर पाएगा। पर तुम MCP Server की हेल्प से उस ChatGPT को और WhatsApp को कनेक्ट कर सकते हो। बस इतना ही है MCP Server!"*
- 👀 **Screen पर क्या दिख रहा है:** क्रिएटर लैपटॉप पर `FastMCP v2` का GitHub README दिखा रहे हैं (Apache-2.0 license, `#1 Repository Of The Day` GitHub Trending badge, `docs gofastmcp.com`, `pypi v2.2.7`, `Used by 1.3k`, `Contributors 18`, `Releases 23`)।
- 💡 **आसान मतलब:**
  - Normal ChatGPT/Gemini सिर्फ text सोच और लिख सकता है — उसके पास आपके WhatsApp, Email या कंप्यूटर की files तक पहुँच नहीं होती।
  - **MCP (Model Context Protocol)** को AI दुनिया का **"USB-C Port"** समझो: आप एक छोटा Python script (`server.py`) बनाते हो जो किसी app (जैसे Twilio WhatsApp API) को "Tool" की तरह AI को पकड़ा देता है।


![FastMCP v2 GitHub Repository Overview](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_01_fastmcp_github_overview.jpg)


> ℹ️ **NOTE:** 
> **Live Update (Dec 2026):** वीडियो में `FastMCP v2` (`v2.2.7`) दिख रहा है। अब यह project **`PrefectHQ/fastmcp`** पर move हो गया है और latest release **`v4.2.10: Hang Ten`** (2026-12-15) है — `jlowin/fastmcp` URL अपने-आप नए repo पर redirect हो जाता है।

---

### 🔗 Step 1: FastMCP GitHub Repository खोलो (`00:16 – 00:21`)

- 🗣️ **Speaker ने क्या कहा:** *"उसको बनाने के लिए बस तुम्हें इस वाले URL पे आ जाना है।"*
- 👀 **Screen पर Exact URL:** Browser address bar में दिख रहा है:
  - `github.com/jlowin/fastmcp` (folders दिख रहे हैं: `.cursor/rules`, `.github`, `docs`, `examples`, `src/fastmcp`, `tests`, `.gitignore`, `.pre-commit-config.yaml`, `.python-version`, `LICENSE`, `README.md`)।
- 🛠️ **Exact Step:** अपना browser खोलो और नीचे दिए गए official GitHub repo URL पर जाओ:
  - Old (video): `https://github.com/jlowin/fastmcp`
  - New (live canonical): `https://github.com/PrefectHQ/fastmcp`


![GitHub URL Bar Showing jlowin/fastmcp](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_02_github_url_bar.jpg)


---

### 🪄 Step 2: URL में `hub` हटाकर `ingest` लिखो (`00:21 – 00:31`)

- 🗣️ **Speaker ने क्या कहा:** *"इस वाले URL पे जाने के बाद तुम्हें बस GitHub की 'hub' हटाने के बाद तुम्हें लिखना है 'ingest'। इसको लिखने के बाद तुम एक नए टैब पे स्विच हो जाओगे।"*
- 👀 **Screen पर क्या दिख रहा है:**
  - Address bar में क्रिएटर `github.com` को बदलकर **`https://gitingest.com/jlowin/fastmcp`** लिखते हैं।
  - Gitingest का loading page खुलता है जिसमें दिखते हैं:
    - Input box: `jlowin/fastmcp`
    - Filter dropdown: **`Exclude`** (placeholder: `*.md, src/`)
    - Slider: **`Include files under: 50kb`**
    - Footer: `made with ♥ by @rom2` • `Suggest a feature`
- 🛠️ **Exact Steps:**
  1. Browser address bar पर click करो।
  2. `github` में से `hub` हटाकर `ingest` लिखो → पूरा URL बनेगा: `https://gitingest.com/PrefectHQ/fastmcp` (या `https://gitingest.com/jlowin/fastmcp`)।
  3. **Enter** दबाओ और कुछ सेकंड loading पूरी होने का इंतज़ार करो।


![Changing GitHub URL to Gitingest](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_03_gitingest_url_swap.jpg)


![Gitingest Loading Screen with Filters](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_04_gitingest_loading.jpg)


> 💡 **TIP:** 
> **Smart Filter Tip:** अगर repo बड़ा है तो `Exclude` dropdown में `tests/*, docs/*, uv.lock, .github/*` डालो या `Include` में सिर्फ `src/fastmcp/*, README.md` रखो। इससे file छोटी बनेगी और AI बिना token-limit के बेहतर code देगा!

---

### 📥 Step 3: Generated `.txt` File Download करो (`00:31 – 00:35`)

- 🗣️ **Speaker ने क्या कहा:** *"वहां से तुम्हें एक फाइल डाउनलोड कर लेनी है। उस फाइल की हेल्प से तुम्हें वह चीज बनानी है। इस फाइल को डाउनलोड करने के बाद इसको सेव कर दो।"*
- 👀 **Screen पर Exact Details:**
  - Repository: **`jlowin/fastmcp`**
  - Files analyzed: **`153`**
  - Estimated tokens: **`324.2k`**
  - Buttons: **`Download`** (hover करने पर bottom-left URL दिखा `https://gitingest.com/download/...`) और **`Copy all`**
  - Right box: **`Directory structure`** (`README.md`, `justfile`, `LICENSE`, `pyproject.toml`, `uv.lock`, `Windows_Notes.md`, `.pre-commit-config...`, `.python-version`)
  - Bottom box: **`Files Content`** (note दिख रहा है: `Files content cropped to 300k characters, download full ingest to see more...`)
- 🛠️ **Exact Step:** **`Download`** button पर click करके **`jlowin-fastmcp.txt`** को अपने computer/phone में save कर लो।


![Gitingest Summary and Download Button](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_05_gitingest_download.jpg)


> ⚠️ **WARNING:** 
> **Context Window Catch (`324.2k` tokens!):** ChatGPT 4o की usual context limit `128k` tokens होती है। `324.2k` tokens वाली `.txt` file upload करने पर ChatGPT उसे पूरी तरह नहीं पढ़ पाता (retrieval/chunking करता है) — इसी वजह से आगे उसने गलत import लिख दिया!
>
> **बेहतर Modern Alternative (Official FastMCP `llms.txt`):**
> अब Gitingest से पूरा repo download करने की भी ज़रूरत नहीं है! FastMCP खुद LLM-ready documentation देता है:
> - Lightweight sitemap: **`https://gofastmcp.com/llms.txt`** (AI के लिए best!)
> - Full docs (Gemini / large context): **`https://gofastmcp.com/llms-full.txt`**

---

### 🤖 Step 4: ChatGPT 4o (या Gemini) में File Upload करो (`00:35 – 00:46`)

- 🗣️ **Speaker ने क्या कहा:** *"उसके बाद तुम ChatGPT पे चले जाओ, Gemini app पे चले जाओ, कहीं भी चले जाओ। उसको उस फाइल को अपलोड कर देना है जो तुमने अभी डाउनलोड करी है।"*
- 👀 **Screen पर क्या दिख रहा है:**
  - Website: **`chatgpt.com/?model=gpt-4o`** (`ChatGPT 4o`)
  - Input box के नीचे **`+`** icon पर click करने से 3 options दिखते हैं:
    1. `Connect to Google Drive`
    2. `Connect to Microsoft OneDrive >`
    3. **`Upload from computer`** (क्रिएटर इसे select करते हैं)
  - File select करने के बाद input box के अंदर pink document chip दिखता है: **`jlowin-fastmcp.txt`** (`Document`).
- 🛠️ **Exact Steps:**
  1. [chatgpt.com](https://chatgpt.com/?model=gpt-4o) या [gemini.google.com](https://gemini.google.com) खोलो।
  2. Prompt bar के **`+`** icon पर click करो।
  3. **`Upload from computer`** चुनकर **`jlowin-fastmcp.txt`** attach करो।


![ChatGPT 4o Upload Menu](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_06_chatgpt_upload_menu.jpg)


![jlowin-fastmcp.txt Attached in ChatGPT 4o](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_07_file_attached_chatgpt.jpg)


---

### ✍️ Step 5: Exact Prompt दो (`00:46 – 01:00`)

- 🗣️ **Speaker ने क्या कहा:** *"उस फाइल को अपलोड करने के बाद बस मुझे जिस चीज का MCP server बनाना है, उसका prompt यहाँ पे दे देना है कि मान लो मुझे एक WhatsApp पर एक मैसेज सेंड करने का MCP server बनाना है, जिसको मैं अपने वेबसाइट और ऐप पे यूज़ कर पाऊं। मैंने लिखा है 'build an MCP server using Twilio API to send message on whatsapp'।"*
- 👀 **Screen पर Verbatim Exact Prompt:**
  ```text
  build an MCP server using Twilio API to send message on whatsapp
  ```
- 🛠️ **Exact Step:** File attach करने के बाद ऊपर वाला exact prompt type करो (या अपना use-case बदल दो) और **Enter** दबाओ।


![Exact Prompt Typed in ChatGPT 4o](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_08_exact_prompt_twilio.jpg)


> 💡 **TIP:** 
> **Better Pro Prompt (गलतियाँ रोकने के लिए):** सिंपल 1-line prompt के बजाय नीचे वाला prompt use करोगे तो AI `.env`, error handling, `@mcp.tool`, `requirements.txt`, और MCP client config JSON भी सही-सही बना देगा:
> ```text
> Using the attached FastMCP docs, build a working
> Python MCP server (`server.py`) that sends WhatsApp
> messages via the Twilio API (`twilio.rest.Client`).
> Use `@mcp.tool` decorator on `mcp = FastMCP(...)`.
> Load `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and
> `TWILIO_WHATSAPP_NUMBER` from `.env` via python-dotenv.
> Also provide `.env.example`, `pip install` command,
> and Claude Desktop MCP JSON config.
> ```

---

### 💻 Step 6: ChatGPT द्वारा Generated `server.py` (Video vs 2026 Verified Working Code!) (`01:00 – 01:07`)

- 🗣️ **Speaker ने क्या कहा:** *"जैसे मैं इसको एंटर करूंगा, यह मेरे लिए पूरा का पूरा MCP server बना देगा, जिसको अपने हिसाब से मैं कहीं भी यूज़ कर सकता हूं — वेबसाइट पे, ऐप पे।"*
- 👀 **Screen पर क्या दिख रहा है:** ChatGPT 4o पहले एक छोटा intro लिखता है (*"To build an MCP server using the Twilio API to send WhatsApp messages, you can leverage... framework for building MCP-compatible tools and integrate the Twilio WhatsApp API with... Here's a complete working example in Python:"*) और फिर **`Step-by-Step: server.py`** code block देता है।


![ChatGPT 4o Intro Response](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_09_chatgpt_intro_response.jpg)


![Generated server.py Shown on Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/create_mcp_server_fastmcp_gitingest_guide/screenshots/scene_10_generated_server_py.jpg)


#### 📹 (A) वीडियो की Screen पर जो Code दिखा (Verbatim)
```python
from fastmcp import FastMCP
from fastmcp import tool  # ⚠️ BUG: यह import FastMCP में मौजूद नहीं है!
from twilio.rest import Client
import os
from dotenv import load_dotenv

# Load credentials from .env file
load_dotenv()

# Twilio credentials from environment variables
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_WHATSAPP_NUMBER = os.getenv("TWILIO_WHATSAPP_NUMBER")  # format: 'whatsapp:...'
```
*(वीडियो में इस से आगे नीचे का हिस्सा scroll नहीं किया गया था, और लाइन 2 में ChatGPT ने गलत import दिया था।)*

> ⚠️ **WARNING:** 
> **Critical Bug Caught:** `from fastmcp import tool` चलाते ही Python में **`ImportError: cannot import name 'tool' from 'fastmcp'`** आ जाएगा! Official `PrefectHQ/fastmcp` README के अनुसार tool बनाने के लिए `mcp = FastMCP("...")` बनाकर **`@mcp.tool`** decorator लगाना होता है।

#### ✅ (B) Live-Verified, Working `server.py` (2026 Official FastMCP + Twilio Syntax)

```python
import os
from dotenv import load_dotenv
from fastmcp import FastMCP
from twilio.rest import Client

# Load secrets from .env
load_dotenv()

mcp = FastMCP("WhatsApp Twilio MCP")

ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
FROM_NUMBER = os.getenv(
    "TWILIO_WHATSAPP_NUMBER",
    "whatsapp:+14155238886",  # Twilio Sandbox default
)


@mcp.tool
def send_whatsapp_message(to_number: str, message: str) -> str:
    """Send a WhatsApp message using the Twilio API.

    Args:
        to_number: Recipient in E.164 format, e.g. '+919876543210'
        message: Text content to send on WhatsApp
    """
    if not ACCOUNT_SID or not AUTH_TOKEN:
        return "Error: Missing Twilio credentials in .env"

    client = Client(ACCOUNT_SID, AUTH_TOKEN)
    to_wa = (
        to_number
        if to_number.startswith("whatsapp:")
        else f"whatsapp:{to_number}"
    )

    msg = client.messages.create(
        from_=FROM_NUMBER,
        body=message,
        to=to_wa,
    )
    return f"Sent! Message SID: {msg.sid}"


if __name__ == "__main__":
    mcp.run()
```

#### 🔐 `.env` File (उसी folder में बनाओ — इसे GitHub पर कभी upload मत करो!)
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

#### 📦 Install & Run (Verified `gofastmcp.com` commands)
```bash
# Option 1: Recommended (uv)
uv init whatsapp-mcp && cd whatsapp-mcp
uv add fastmcp twilio python-dotenv

# Option 2: Standard pip
pip install fastmcp twilio python-dotenv

# Run the MCP server
python server.py
```

#### 🔌 Connect to Claude Desktop / Cursor / Any MCP Client (`mcp_config.json`)
```json
{
  "mcpServers": {
    "whatsapp-twilio": {
      "command": "uv",
      "args": [
        "run",
        "--directory",
        "/ABSOLUTE/PATH/TO/whatsapp-mcp",
        "python",
        "server.py"
      ]
    }
  }
}
```

---

### 🚀 Step 7: Real-World Scope & Beyond WhatsApp (`01:07 – 01:37`)

- 🗣️ **Speaker ने क्या कहा:** *"और इसका स्कोप बस इतना ही नहीं है कि भाई मैंने मैसेज सेंड किया। तुम ईमेल पढ़वा सकते हो, अपनी फाइल को read/write करा सकते हो, डेटाबेस से डेटा ले सकते हो — बल्कि दो tool को ऐड करके तुम यूज़ भी कर सकते हो। जैसे तुम Blender वगैरह और ChatGPT को मिला के यूज़ कर सकते हो। N number of scope है इसका! अभी तक मैंने एक भी line of code नहीं लिखा, तब भी मैंने यह server बना चुका हूं।"*
- 🔍 **इन सभी ideas के Live Official Options:**
  1. 📧 **Email Read / Send:** Gmail API / IMAP ke saath FastMCP `@mcp.tool` या existing Gmail MCP servers।
  2. 📂 **File Read / Write:** Official [`modelcontextprotocol/servers`](https://github.com/modelcontextprotocol/servers) में ready-made **Filesystem** server मौजूद है।
  3. 🗄️ **Database Queries:** SQLite / PostgreSQL MCP servers (`SELECT` queries read-only mode में safely run करो)।
  4. 🎨 **Blender + AI (3D Modeling via Chat!):** Live repo [`ahujasid/mcp-for-blender`](https://github.com/ahujasid/mcp-for-blender) (`40,336 ⭐` — पहले `ahujasid/blender-mcp`)। One-command setup:
     - macOS/Linux: `curl -LsSf https://www.mcp-for-blender.com/install.sh | sh`
     - Windows PowerShell: `irm https://www.mcp-for-blender.com/install.ps1 | iex`
     - Cross-platform (`uv`): `uvx mcp-for-blender setup`

---

## ⌨️ Quick Command & Prompt Cheat Sheet

### 1. URL Swap Trick (Gitingest)
```text
Original: https://github.com/PrefectHQ/fastmcp
Swapped:  https://gitingest.com/PrefectHQ/fastmcp
```

### 2. Official AI-Friendly Docs (FastMCP `llms.txt`)
```text
Sitemap:   https://gofastmcp.com/llms.txt
Full Docs: https://gofastmcp.com/llms-full.txt
```

### 3. Original Video Prompt (Verbatim)
```text
build an MCP server using Twilio API to send message on whatsapp
```

### 4. Upgraded Zero-Bug Prompt (Recommended)
```text
Using FastMCP v4 syntax (`from fastmcp import FastMCP`
and `@mcp.tool` decorator), build a complete Python
MCP server `server.py` to send WhatsApp messages via
Twilio API. Load credentials from `.env` with
`python-dotenv`, handle missing env vars cleanly, and
include install + MCP client JSON config.
```

### 5. Local Setup Commands
```bash
# Install dependencies (choose uv OR pip)
uv add fastmcp twilio python-dotenv
# OR
pip install fastmcp twilio python-dotenv

# Optional: Gitingest CLI (for local repos)
pip install gitingest

# Optional: Blender MCP (one-command setup)
uvx mcp-for-blender setup
```

---

## 📋 Actionable Setup Checklist

- [ ] **Step 1:** Official [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp) repo या [gofastmcp.com/llms.txt](https://gofastmcp.com/llms.txt) open करो।
- [ ] **Step 2:** अगर Gitingest use कर रहे हो, तो URL में `hub` → `ingest` बदलकर **Exclude filters** (`tests/*, docs/*, uv.lock`) लगाओ और `.txt` download करो।
- [ ] **Step 3:** ChatGPT / Gemini / Claude में `.txt` (या `llms.txt`) upload करके upgraded zero-bug prompt दो।
- [ ] **Step 4:** [Twilio Console](https://www.twilio.com/docs/whatsapp/quickstart/python) पर free trial account बनाकर **Account SID**, **Auth Token**, और **WhatsApp Sandbox** opt-in (`join <code-word>` भेजकर) पूरा करो।
- [ ] **Step 5:** Project folder में `server.py` और `.env` save करो (`.gitignore` में `.env` ज़रूर जोड़ो!)।
- [ ] **Step 6:** `pip install fastmcp twilio python-dotenv` (या `uv add ...`) चलाओ।
- [ ] **Step 7:** MCP client config (`claude_desktop_config.json` / Cursor `mcp.json`) में server add करके AI app restart करो।
- [ ] **Step 8:** Test prompt दो: *"Send 'Hello from my MCP server!' to +91XXXXXXXXXX on WhatsApp."*

---

## ⚠️ Common Mistakes & Pro Tips

> ⚠️ **WARNING:** 
> **इन 5 गलतियों से ज़रूर बचें:**
> 1. **`from fastmcp import tool` Crash:** ChatGPT जैसे LLMs पुराने/hallucinated imports दे देते हैं। हमेशा **`@mcp.tool`** (FastMCP instance पर decorator) ही use करो।
> 2. **Full Repo Context Overflow (`324.2k` tokens):** पूरी repo download करके ChatGPT में डालने से file truncate हो जाती है। या तो Gitingest में **`src/fastmcp`** filter करो, या **`gofastmcp.com/llms.txt`** use करो!
> 3. **Old GitHub Owner Confusion:** `jlowin/fastmcp` अब **`PrefectHQ/fastmcp`** हो गया है, `cyclotruc/gitingest` अब **`coderamp-labs/gitingest`**, और `ahujasid/blender-mcp` अब **`ahujasid/mcp-for-blender`**!
> 4. **Hardcoding API Keys:** `TWILIO_ACCOUNT_SID` और `TWILIO_AUTH_TOKEN` कभी भी सीधे `server.py` में mat लिखो और `.env` को कभी GitHub पर commit मत करो।
> 5. **Twilio Sandbox Join भूलना:** WhatsApp Sandbox में message सिर्फ उन्हीं numbers पर जाता है जिन्होंने पहले आपके sandbox number (`+14155238886`) को **`join <sandbox-keyword>`** भेजा हो!

> 💡 **TIP:** 
> **Bonus Pro Tip — CLI से Gitingest:** अगर आप developer हो या Termux/Linux use करते हो, तो browser की जगह सीधे terminal में भी चला सकते हो: `gitingest https://github.com/PrefectHQ/fastmcp -e "tests/*" -e "docs/*" -o digest.txt`!

---

## 🔑 Key Terms & Glossary

- **MCP (Model Context Protocol):** Anthropic द्वारा बनाया गया open standard जो AI models (LLMs) को external tools, APIs और local files से सुरक्षित तरीके से जोड़ता है।
- **FastMCP:** Python (और अब TypeScript) का सबसे popular open-source framework (`29K+ ⭐`) जो boilerplate code हटाकर सिर्फ `@mcp.tool` decorator से MCP server बना देता है।
- **Gitingest:** Open-source tool जो किसी GitHub repo के folders और code को एक single, clean, LLM-friendly `.txt` prompt file में convert कर देता है।
- **`llms.txt`:** एक standard plain-text/markdown format जिसे websites खासतौर पर AI assistants के पढ़ने के लिए publish करती हैं।
- **Twilio WhatsApp Sandbox:** Twilio का free testing environment जिससे बिना Meta Business approval के आप अपने खुद के WhatsApp पर API messages test कर सकते हैं।
- **`.env` File & `python-dotenv`:** API passwords/tokens को code से अलग सुरक्षित रखने वाली hidden file और उसे Python में load करने वाली library।
- **`@mcp.tool` Decorator:** Python function के ऊपर लगने वाला tag जो AI को बताता है कि यह function एक callable tool है (उसके parameters और docstring अपने-आप JSON schema बन जाते हैं)।

---

## ❓ Frequently Asked Questions (FAQ)

**Q1. क्या सच में बिना coding जाने MCP Server बन सकता है?**
हाँ, prototype/code generation ChatGPT/Gemini से 2 मिनट में हो जाता है। लेकिन उसे **run करने, Twilio keys सेट करने और errors fix करने** के लिए basic terminal commands (`pip install`, `python server.py`, `.env`) की समझ होना बहुत मददगार है।

**Q2. वीडियो में `jlowin/fastmcp` दिखाया है — क्या वह अभी भी काम करता है?**
हाँ, GitHub `jlowin/fastmcp` को automatically **`PrefectHQ/fastmcp`** पर redirect कर देता है। यह project अब और भी mature हो चुका है (`v4.2.10`, `29,070+ ⭐`)।

**Q3. क्या ChatGPT Plus लेना ज़रूरी है? Free में कैसे करें?**
बिल्कुल ज़रूरी नहीं! आप **ChatGPT free tier** (limited uploads), **Google Gemini** (`1M+` token context window — बड़े Gitingest files के लिए सबसे अच्छा!), या **Claude free tier** पर भी यह कर सकते हो।

**Q4. क्या मैं अपनी website या mobile app के लिए भी FastMCP use कर सकता हूँ?**
हाँ! Local AI apps के लिए default `stdio` transport चलता है (`mcp.run()`), और web/remote apps के लिए FastMCP **Streamable HTTP / SSE** transport को भी natively support करता है (`mcp.run(transport="http", host="0.0.0.0", port=8000)` — production में auth ज़रूर लगाओ)।

**Q5. क्या WhatsApp message भेजने का कोई 100% Free तरीका भी है?**
Testing के लिए **Twilio WhatsApp Sandbox** free trial credit देता है। Production में WhatsApp Business Cloud API (Meta) या Twilio per-message charge करते हैं (कुछ free service conversation tiers के साथ)।

---

## 💰 Prerequisites & Cost Breakdown

| Item / Requirement | Purpose | Cost |
| :--- | :--- | :--- |
| **Python 3.10+** & **`uv` / `pip`** | MCP server locally run करने के लिए | **100% Free** |
| **FastMCP (`PrefectHQ/fastmcp`)** | Open-source MCP framework (Apache-2.0) | **100% Free** |
| **Gitingest (`gitingest.com`)** | GitHub repo → `.txt` converter (MIT) | **100% Free** |
| **python-dotenv** | `.env` secret loader (BSD-3-Clause) | **100% Free** |
| **MCP for Blender** *(optional)* | 3D Blender + AI integration (GPL-3.0) | **100% Free** |
| **ChatGPT / Gemini / Claude** | AI prompt से code generate करने के लिए | **Free Tier** *(Paid optional: Plus/Pro)* |
| **Twilio Account (WhatsApp API)** | असल में WhatsApp message भेजने के लिए | **Free Trial Sandbox** *(Production: Pay-as-you-go Paid)* |
| **VS Code / Cursor / Claude Desktop** | Server edit व connect करने के लिए | **Free Tier** *(Paid optional)* |

---

*Guide generated from [Aru Code (@Aru_code)](https://www.youtube.com/@Aru_code)'s YouTube Short ([PMPrtvqrLo8](https://youtube.com/shorts/PMPrtvqrLo8)) with 10 inspected full-res frames and live GitHub/docs verification on `2026-12-21`.*

---

## 📜 Full Transcript (Verbatim)

<details>
<summary>Tap to expand complete transcript</summary>

```text
# Full Timestamped Transcript — Create MCP Server in Easy Steps!
# Creator: Aru Code (@Aru_code)
# Source: https://youtube.com/shorts/PMPrtvqrLo8
# Upload Date: 2025-05-05 | Duration: 01:37 (96.3s) | Resolution: 1080x1920
# Note: Auto-generated Hindi YouTube captions, cleaned with [bracketed] corrections verified from on-screen frames.

[00:00.08] अच्छा अगर तुम्हें नॉन टेक्निकल बंदे हो
[00:01.84] तो भी वीडियो देखो। तुम्हें इस वीडियो में
[00:02.88] बताऊंगा तुम्हें एमसीपी सर्वर [MCP Server] कैसे बना
[00:04.40] सकते हो। एमसीपी सर्वर का नहीं पता। मान
[00:06.08] लो तुम्हें चैट जीपीटी [ChatGPT] उसको बोलोगे तुम
[00:07.92] WhatsApp पे किसी को सेंड करना है मैसेज
[00:09.44] वो नहीं कर पाएगा। ठीक है? पर तुम एमसीपी
[00:11.76] सर्वर की हेल्प से उस चैट जीपीटी को और
[00:13.52] WhatsApp को कनेक्ट कर सकते हो। बस इतना
[00:14.88] ही एमसीपी सर्वर। ठीक है? उसको बनाने के
[00:16.80] लिए बस तुम्हें इस क्या करना है? इस वाले
[00:18.48] यूआरएल [https://github.com/jlowin/fastmcp] पे आ जाना है। इस वाले यूआरएल पे
[00:20.64] जाने के बाद तुम्हें बस गीब की हब की [GitHub की 'hub']
[00:22.64] हटाने के बाद तुम्हें लिखना है इन गेस्ट ['ingest' -> https://gitingest.com/jlowin/fastmcp]।
[00:24.64] ठीक है? इसको लिखने के बाद तुम एक नए टैब
[00:26.40] पे स्विच हो जाओगे। वहां से तुम्हें एक
[00:28.00] फाइल डाउनलोड कर लेनी है। उस फाइल की ऐप [हेल्प]
[00:29.76] से तुम्हें वह चीज बनानी है। ठीक है? इस
[00:32.40] फाइल को डाउनलोड करने के बाद इसको सेव कर
[00:34.72] दो। उसके बाद तुम चैट GPT [ChatGPT 4o] पे चले जाओ,
[00:36.48] जेमिनाइन ऐप [Gemini app] पे चले जाओ, कहीं भी चले जाओ।
[00:38.08] उसको उस फाइल को अपलोड कर देना है जो [jlowin-fastmcp.txt]
[00:40.08] तुमने अभी डाउनलोड करी
[00:43.96] है। ठीक है? उस फाइल को डाउनलोड [अपलोड] करने के
[00:46.56] बाद बस मुझे जिस चीज का एमसीपी सर्वर
[00:48.08] बनाना है, उसका प्रप [prompt] यहां पे दे देना है
[00:49.44] कि मान लो मुझे एक WhatsApp पर एक मैसेज
[00:51.12] सेंड करने का एमसीपी सर्वर बनाना है,
[00:52.32] जिसको मैं अपने वेबसाइट और ऐप पे यूज़ कर
[00:54.72] पाऊं। ठीक है? मैंने लिखा है बिल्ड एमसीपी
[00:57.04] सर्वर यूजिंग टेल एपीआई [Twilio API] टू सेंड मैसेज ऑन
[00:59.52] WhatsApp। ठीक है? [On-screen prompt: "build an MCP server using Twilio API to send message on whatsapp"]
[01:01.04] जैसे मैं इसको एंटर
[01:02.72] करूंगा, यह मेरे लिए पूरा का पूरा एमसीपी
[01:04.56] सर्वर बना देगा। जिसको अपने हिसाब से मैं
[01:06.16] कहीं भी यूज़ कर सकता हूं वेबसाइट पे, ऐप
[01:07.92] पे। ठीक है? और इसका स्कोप बस इतना ही
[01:09.36] नहीं है कि भाई मैंने मैसेज सेंड किया।
[01:11.28] तुम ईमेल पढ़वा सकते हो। अपनी फाइल को रीडा
[01:12.80] राइट [read/write] करा सकते हो। डेटाबेस से डाटा ले
[01:14.96] सकते हो। बल्कि दो टूल को ऐड करके तुम यूज़
[01:17.52] भी कर सकते हो। जैसे तुम ब्लंडर [Blender] वगैरह और
[01:19.60] चैट जीपीटी को यूज़ करके मिला के यूज़ कर
[01:21.44] सकते हो। ठीक है? n नंबर ऑफ़ स्कोप है
[01:23.28] इसका। तुम जाओ एक्सप्लोर करो चीज़। बल्कि
[01:24.72] अभी तक मैंने एक भी लाइन ऑफ कोड नहीं
[01:26.40] लिखा। तब भी मैंने यह सर्वर बना चुका हूं।
[01:28.56] ठीक है? और तुम तो बल्कि थोड़ा सा अगर
[01:30.40] दिमाग लगाओगे तो और अच्छा सर्वर बना सकते
[01:32.48] हो। कुछ इफेक्टिव चीजें। ठीक है? बस बताने
[01:34.16] का तरीका बस इतना ही था। जाओ चीज
[01:35.00] एक्सप्लोर करो, मजे करो।
```

</details>
