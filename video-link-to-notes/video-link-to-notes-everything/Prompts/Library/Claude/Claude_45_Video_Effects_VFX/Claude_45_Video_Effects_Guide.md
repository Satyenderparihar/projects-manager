# ✨ 45 Video Effects, One Command (`Claude Code /effects`)

> 🎬 **Source**: `@theharshchouksey · Claude Code` (`v1 · Oct 2026`)  
> 📦 **Repository**: `https://github.com/harsh0332/claude-video-effects` (Free · MIT License · Local execution)  
> 📄 **Original PDF**: [Claude-45-Video-Effects-Guide.pdf](Claude-45-Video-Effects-Guide.pdf) (5 Pages)  
> ⚡ **Highlights**: 2-minute setup • Face tracking • 45 effects • Copy-paste prompts • Zero external upload

---

## 🧭 Overview

Install a free open-source skill in Claude Code, drop in your talking video, and type `/effects`.  
Apply **Orbit**, **Spotlight**, **Glass Graphs**, **Message Pop-Ups**, and **41 more** directly from Claude Code with zero external editing apps.

---

## 🛠️ 01 SETUP — Install in 2 Minutes

### 1. Open Claude Code
Use the **Claude desktop app** (`https://claude.ai/download`) and open the **Code** tab, or run **Claude Code** in your terminal *(requires a paid Claude plan: Pro or above)*.

### 2. Paste this Prompt
```text
Install the skill from github.com/harsh0332/claude-video-effects into ~/.claude/skills/effects, then run its setup.
```
Claude downloads the skill and configures dependencies automatically (~2 minutes on first run). If `ffmpeg` or Python is missing, Claude walks you through installing them.

### 3. Restart Claude Code
Close and reopen Claude Code, then type `/effects` to verify the skill is active.

- **License & Privacy**: Open source (MIT). Everything runs locally on your computer; your video is never uploaded anywhere.
- **Best Video to Start With**: Vertical phone video, face centered, a bit of headroom above your head, plain wall behind you, good front light, `10 to 30 seconds` duration.

---

## 🎯 02 HOW TO USE — Drop the Video, Type `/effects`

Drag your video into the Claude chat, then specify the **effect** and **timing**.  
Claude inspects preview frames first, automatically adjusts anything blocking your face, and renders `<yourvideo>_effects.mp4` beside your original file with your original audio preserved.

### 📋 Copy-Paste Prompts

**1. Orbit (screenshots around head)**
```text
/effects orbit from 0 to 3 seconds, using the screenshots in my reels folder
```

**2. Spotlight (darkened scene + glowing text behind subject)**
```text
/effects spotlight from 4 to 7 seconds with the word CLAUDE behind me
```

**3. Messages (iMessage stack pop-ups)**
```text
/effects messages from 1 to 4 seconds: how did you edit this??|which app is this?|send me the effects pls
```

**4. Liquid Glass Graph (animated frosted card counter)**
```text
/effects liquid-glass-graph from 5 to 9 seconds, label Followers, from 0 to 10K
```

**5. Glass Widgets (floating frosted widgets)**
```text
/effects glass-widgets for the last 3 seconds
```

**6. Comment Box (Instagram comment typing trigger)**
```text
/effects comment-box at the end, typing GUIDE
```

### ⚡ Stack Several Effects in One Go
```text
Add orbit from 0 to 3s, then spotlight from 4 to 7s with the word CLAUDE, then a comment-box at the end typing GUIDE.
```

---

## 🔥 03 TOP 10 — Best Effects to Try First

| Effect | What It Does |
| :--- | :--- |
| **`orbit`** | Your reels / screenshots circle smoothly around your head |
| **`spotlight`** | Lights drop, only you remain lit with a glowing word behind you |
| **`messages`** | iMessage pop-ups stack dynamically onto the screen |
| **`liquid-glass-graph`** | A frosted glass card where a graph climbs and a number counts up |
| **`glass-widgets`** | Frosted UI widgets float around your head |
| **`comment-box`** | An Instagram comment box types your keyword and posts it |
| **`tap`** | A Follow button pops up and flips to Following |
| **`locked-on`** | Corner tracking brackets snap onto your face while the camera follows |
| **`reject-stamp`** | A bold red stamp slams onto the screen |
| **`led-sign`** | Lights dim and an animated LED sign types itself behind you |

### 💡 Production Tips
- Keep each effect short: **1.5 to 4 seconds** looks cleanest.
- Say `"when I say ..."` and Claude automatically locates the exact spoken timestamp from your audio.
- Watch the draft render before posting: Claude drafts, you approve.
- Add final voiceover tweaks, captions, and SFX afterwards in your editor (or follow the companion [Edit Reels with Claude Guide](../%F0%9F%93%81%20%F0%9F%8E%9E%EF%B8%8F%20Claude%20Reels%20Video%20Editing%20Guides/%F0%9F%93%9D%20Edit_Reels_with_Claude_Mood_Board_First_Guide.md)).

---
*Maintained with ❤️ by Satyender Parihar & Antigravity Autonomous Agent.*  
*Category: `📁 🧠 Claude / 📁 ✨ Claude 45 Video Effects & VFX`*
