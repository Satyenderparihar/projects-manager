# ⚡ AI Animated Reels, Claude Code Se (Complete 6-Step System + Starter `SKILL.md`)

> 🎬 **Source**: `@theharshchouksey · the system` (`v1 · Oct 2026`)  
> 📄 **Original PDF**: [AI-Reels-Claude-Code-System.pdf](AI-Reels-Claude-Code-System.pdf) (8 Pages)  
> 🚀 **Promise**: *Ek line likho → poori reel ready* (Hinglish script + ElevenLabs word-synced voiceover + Remotion 9:16 1080×1920 30fps animation + 16 Mbps H.264 render)

---

## 🛠️ 01 WHAT YOU NEED — Tool Stack (One-Time Setup)

| Tool | Kaam (Role) | Cost | Official Link |
| :--- | :--- | :--- | :--- |
| **Claude (Desktop App)** | Runs Claude Code locally (script, code, animation, render) | Pro plan (`~$20/mo`; Free plan lacks Code tab) | `https://claude.ai/download` |
| **Node.js (LTS)** | Runs Remotion packages & CLI skills | Free | `https://nodejs.org` |
| **Remotion** | Renders code-driven video, motion & synced captions | Free for individuals & teams up to 3 | `https://remotion.dev` (license) |
| **Remotion Skills** | Teaches Claude Remotion best practices | Free | `https://remotion.dev/docs/ai/skills` |
| **ElevenLabs** | Neural voiceover + exact word-level timestamps (`alignment.json`) | Free tier / Starter plan | `https://elevenlabs.io` |
| **ffmpeg** | Audio/video processing & final H.264 encoding | Free | `https://ffmpeg.org` |

### Optional: AI Images & Clips + API Key Security Rule
- Need 3D props, B-roll, or AI video clips? Put your image/video API keys inside the project folder's `.env.local` file.
- **⚠ Security Warning**: API keys कभी chat में paste मत करना। फ़ोल्डर में `.env.local` फ़ाइल बनाकर वहाँ लिखें:
  ```env
  ELEVENLABS_API_KEY=your_key_here
  ```
  Claude फ़ाइल से खुद पढ़ लेगा।

---

## ⚙️ 02 STEPS 1–3 — Setup (10 Minutes)

1. **Claude Desktop App इंस्टॉल करें**: `claude.ai/download` से Mac/Windows ऐप इंस्टॉल करके लॉगिन करें और ऊपर **Code** टैब खोलें *(Browser वर्ज़न लोकल फ़ाइलों पर रेंडर नहीं कर सकता, इसलिए Desktop app आवश्यक है)*।
2. **फ़ोल्डर बनाएं (`AI Video Editor`)**: Desktop या Documents में `AI Video Editor` नाम का फ़ोल्डर बनाएं — सारी skills, scripts, voice और final reels इसी में रहेंगी।
3. **New Session → Local → वही फ़ोल्डर**: Claude Code में `+ New session` दबाएं, Environment में **Local** चुनें *(Cloud नहीं!)*, और `AI Video Editor` फ़ोल्डर सेलेक्ट करें।

---

## 🔍 03 STEP 4 — Check & Auto-Install Tools

### Setup Prompt (As-It-Is Copy & Paste)
```text
Main is folder mein Instagram ke liye 9:16 AI animated reels banana chahta hoon. Mera setup check karo aur jo missing hai woh install karo, har step mujhe simple language mein batao:
1. Node.js (LTS) aur npm
2. ffmpeg
3. Is folder mein ek Remotion project (1080x1920, 30fps)
4. Remotion agent skills: npx skills add remotion-dev/skills
5. ElevenLabs ka npm package (@elevenlabs/elevenlabs-js). API key main .env.local mein khud daalunga, mujhe sirf batao kahan.
Last mein ek chhota test video render karke dikhao.
```

### Troubleshooting Prompt (Agar Kuch Atak Jaaye)
```text
Ye error aa raha hai: [error paste karo]. Kya hua, simple mein samjhao aur fix karo.
```
> **Tip**: जब भी Claude कोई टूल इंस्टॉल करने की permission मांगे, कमांड पढ़कर **Allow** करें।

---

## 🎬 04 STEP 5 — Generate Complete Reel in One Line

### First Reel Detailed Prompt
```text
Ek 9:16 animated reel banao. Topic: "baarish mein chai itni achhi kyun lagti hai"
- Script: 40–50 second, Hinglish (English words Hindi sentence ke andar), pehle 2 second mein strong hook, chhoti lines
- Voice: ElevenLabs API se, with timestamps (har word ka time), voice.mp3 + alignment.json save karo
- Animation: Remotion mein, har ~0.8 second pe screen pe kuch naya (card, icon, number, pop-up), plain background nahi
- Captions: har word bolte hi highlight ho, important words alag colour mein
- End: "follow karo" ka CTA
- Render: final.mp4, h264, high bitrate (16 Mbps) taaki Instagram pe blur na ho
Render se pehle har scene ka ek still banake khud check karo: koi text overlap, khaali frame ya cut-off toh nahi.
```

### Prompt for All Next Reels
```text
Same style mein naya reel banao. Topic: [apna topic]
```
*(पहली रील में ~20–30 मिनट, उसके बाद हर रील कुछ ही मिनटों में तैयार!)*

---

## ✂️ 05 STEP 6 — Feedback & Rule Locking

- **Hook तेज़ करने के लिए**:
  ```text
  Hook thoda slow hai. Pehle 2 second tez karo aur screen pe pehle frame se kuch bada dikhao.
  ```
- **Visual Density बढ़ाने के लिए**:
  ```text
  Beech mein 3–4 second kuch nahi badal raha. Wahan pop-ups / icons add karo.
  ```
- **Voice Emotion के लिए**:
  ```text
  Voice thodi flat hai. [excited], [chuckles], [short pause] jaise ElevenLabs tags add karke dobara banao.
  ```
- **Length कम करने के लिए**:
  ```text
  Reel 75 second ki hai, 55–60 second tak chhoti karo. Meaning same rahe.
  ```
- **Mobile Caption Safe-Zone के लिए**:
  ```text
  Captions phone pe chhote lag rahe hain, bade karo aur neeche ke 35% area se upar rakho.
  ```
- **Bonus (Style Save Karne Ke Liye)**:
  ```text
  Jo style abhi final hua, uske rules is folder ki skill file mein likh do, taaki agli reel isi style mein bane.
  ```

---

## 📜 06 STARTER SKILL FILE (`.claude/skills/reel-maker/SKILL.md`)

अपने प्रोजेक्ट फ़ोल्डर में `.claude/skills/reel-maker/SKILL.md` बनाकर नीचे का पूरा टेक्स्ट पेस्ट करें:

```markdown
---
name: reel-maker
description: Makes 9:16 animated Instagram reels from a one-line topic: Hinglish script, ElevenLabs voice with word timings, Remotion animation with word-synced captions, and a high-quality render. Use whenever I ask for a reel, script, voiceover or render.
---
# Reel maker
1. Script → script.md
- 40–60 s, hook in the first 2 s, one idea, short spoken lines.
- Hinglish: English words inside Hindi sentences. Tech words stay in English.
- Add ElevenLabs tags for emotion across the whole reel: [excited], [curious], [chuckles], [short pause].

2. Voice → voice.mp3 + alignment.json
- ElevenLabs text-to-speech *with timestamps*. Key from .env.local (ELEVENLABS_API_KEY); never print it.
- Show the character cost before generating.

3. Scenes → scenes.json
- Split the script into scenes. Every ~0.8 s something new appears: card, icon, number, UI mockup, stamp, sticker.
- Never a plain background (grid, dots, gradient glow).

4. Remotion (1080×1920, 30 fps)
- Captions are word-synced from alignment.json; the spoken word is highlighted.
- Keep text out of the top 14% and bottom 35% (Instagram UI).

5. Check
- Render one still per scene and look at every one: no overlaps, no empty frames, nothing cut off. Fix, then render.

6. Render → final.mp4
- h264, ~16 Mbps video, 320k audio. Report the length and what it cost.

7. When I give feedback, fix only what I said, re-render, and save style rules I approve into this file.
```

---

## ✅ 07 Final Workflow Checklist

- ✓ Desktop App (`claude.ai/download` — Code tab)
- ✓ Dedicated Folder (`AI Video Editor`)
- ✓ Local Session (`Local`, never Cloud)
- ✓ One-Time Tool Setup Check (`Node`, `ffmpeg`, `Remotion`, `ElevenLabs`)
- ✓ One-Line Reel Generation (`final.mp4`, 1080×1920, 16 Mbps)
- ✓ Timestamp Feedback & Style Locking into `SKILL.md`

---
*Maintained with ❤️ by Satyender Parihar & Antigravity Autonomous Agent.*  
*Category: `📁 🧠 Claude / 📁 ⚡ Claude Code AI Animated Reels System`*
