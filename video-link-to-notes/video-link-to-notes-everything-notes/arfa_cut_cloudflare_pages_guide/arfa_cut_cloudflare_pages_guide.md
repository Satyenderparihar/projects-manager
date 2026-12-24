# 🚀 Arfa Cut (arfacut.pages.dev) + Cloudflare Pages (`*.pages.dev`) Free Hosting Complete Guide

> 🚀 **Genius Trading Wallah** • 🌐 **Blog View:** [Open Blog View](https://satyenderparihar.github.io/projects-manager/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/) • 📄 **Best View (GitHub MD):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/arfa_cut_cloudflare_pages_guide.md)

> **📌 Topic Title:** Arfa Cut — AI Animation Video Maker App for Android (`APK v1.3.0`) & Cloudflare Pages (`*.pages.dev`) Free vs Paid Domain Guide
> **👤 Creator / Channel:** [arfadev.in](https://instagram.com/arfadev.in) · Telegram: [t.me/arfadev.in](https://t.me/arfadev.in)
> **📅 Upload Date:** `2026-12-24`
> **🔗 Source URL:** [https://arfacut.pages.dev/](https://arfacut.pages.dev/)
> **💳 Payment Page:** [ZapUPI (₹99 launch offer)](https://pay.zapupi.com/s/629F01A492)
> **⚡ Difficulty & Setup Time:** `Beginner` • Arfa Cut info/setup: `5–10 min` | Cloudflare Pages free site deploy: `~2 min`
> **🏷️ Searchable Metadata Tags:** `#ArfaCut` `#AIAnimation` `#AndroidAPK` `#MotionGraphics` `#CloudflarePages` `#PagesDev` `#FreeHosting` `#CustomDomain` `#ZapUPI` `#HindiGuide`

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 💰 **Arfa Cut free नहीं है:** `arfacut.pages.dev` एक **paid Android APK** (`v1.3.0`, ~`3.3 MB`) का landing page है। Launch offer price **₹99** one-time (regular **₹999**) है, payment **ZapUPI** से होता है, और सफल payment के बाद ही download link मिलता है।
- 🤖 **AI API Key ज़रूरी (या External Chat Import):** App के अंदर videos बनाने के लिए अपनी खुद की AI API key (`Google Gemini`, `Groq`, `OpenRouter` आदि) डालनी होती है — या **Prompt tab** से master prompt copy करके `Claude` / किसी भी AI chat app से code import किया जा सकता है।
- 🌐 **`*.pages.dev` 100% Free है:** `arfacut.pages.dev` **Cloudflare Pages** का **free subdomain** है — Unlimited static bandwidth, free SSL (`https://`), 500 builds/month, 100 projects, 100,000 Pages Functions requests/day।
- 💵 **Custom `.dev` domain Paid है:** `arfacut.dev` जैसा custom `.dev` domain Google Registry का paid TLD है — लगभग **\$12 – \$15 per year** (Cloudflare Registrar पर at-cost)।

---

## 🗂️ Quick Jump Index

| # | Section | क्या cover किया गया है |
| :-: | :--- | :--- |
| 1 | [🧰 Overview, Tools & Mermaid Flow](#-overview-all-tools--workflow-diagram) | Arfa Cut, ZapUPI, Cloudflare Pages, `.dev` vs `*.pages.dev`, alternatives |
| 2 | [📱 Arfa Cut Features & Screenshots](#-step-1-arfa-cut-app-overview--real-screens) | Chat, Video Plan, Edit by Chat, Master Prompt, Media, API & Profile UI |
| 3 | [🎬 Two Ways to Make Videos](#-step-2-two-ways-to-make-videos-in-arfa-cut) | Way 1: In-app API key · Way 2: Claude / AI chat app prompt import |
| 4 | [🛠️ Install & Setup Guide](#-step-3-install--setup-guide-apk-sideload--api-key) | Payment → APK sideload → AI key → First export |
| 5 | [✨ 12 Ready-to-Copy Prompts](#-verbatim-ready-to-copy-prompts-all-12-from-arfacutpagesdevprompts) | Shop sale, Festival, Restaurant, Coaching, Launch, Intro आदि सभी 12 prompts |
| 6 | [🌐 Cloudflare Pages (`*.pages.dev`) Free Guide](#-step-4-cloudflare-pages-pagesdev-free-hosting--domain-guide) | Free limits, `*.pages.dev` vs `.dev`, deploy steps & free alternatives |
| 7 | [⚠️ Verification Notes & Risks](#️-common-mistakes-site-inconsistencies--pro-tips) | `/config.js` vs `/pricing` date mismatch, demo videos missing, sideload safety |
| 8 | [📋 Checklist, Glossary, FAQ & Cost Table](#-actionable-checklist) | Step tracker, technical terms, Q&A, Free vs Paid breakdown |

---

## 🧰 Overview, All Tools & Workflow Diagram

| Tool / Resource | Category | Cost | Purpose | Official Links |
| :--- | :--- | :---: | :--- | :--- |
| **Arfa Cut (`v1.3.0`)** | Android AI Animation App | **₹99** one-time (launch) / ₹999 regular | Script से motion-graphics MP4 (HTML/CSS/GSAP/SVG/Lottie) बनाने वाला Android APK | [Website](https://arfacut.pages.dev/) · [Pricing](https://arfacut.pages.dev/pricing) · [FAQ](https://arfacut.pages.dev/faq) |
| **ZapUPI** | Payment Gateway | Payment channel | Arfa Cut की one-time payment (`UPI`/card) process करता है | [Pay Page](https://pay.zapupi.com/s/629F01A492) |
| **Google AI Studio / Gemini** | AI Provider | Free tier + Paid | App में API key से script → storyboard → animation code generate करना | [AI Studio](https://aistudio.google.com/) |
| **Groq / OpenRouter** | AI Providers | Free tier + Paid | Alternative AI API keys (`Cerebras`, `Mistral`, `NVIDIA NIM`, `Cloudflare Workers AI`, `Hugging Face`, `Cohere`, `Z.ai` भी supported) | [Groq](https://console.groq.com/) · [OpenRouter](https://openrouter.ai/) |
| **Cloudflare Pages** | Static Hosting & CDN | **100% Free** (`*.pages.dev`) | Unlimited static bandwidth, free SSL, 500 builds/mo, GitHub deploy | [Cloudflare Pages](https://pages.cloudflare.com/) |
| **Cloudflare Registrar (`.dev`)** | Custom Domain TLD | **~\$12 – \$15/year** | At-cost custom `.dev` domain registration (zero markup, free WHOIS privacy) | [Cloudflare Domains](https://www.cloudflare.com/products/registrar/) |
| **Free Hosting Alternatives** | Static Hosting | **100% Free** subdomains | `GitHub Pages` (`*.github.io`), `Vercel` (`*.vercel.app`), `Netlify` (`*.netlify.app`) | [GitHub Pages](https://pages.github.com/) · [Vercel](https://vercel.com/) · [Netlify](https://www.netlify.com/) |

### End-to-End Workflow Diagram

```mermaid
flowchart LR
    A["💡 User Idea / Script<br/>(English or Hinglish)"] --> B{"🛠️ Choose Workflow"}
    B -->|Way 1: API Key| C["🔑 Add AI Key in Arfa Cut<br/>(Gemini / Groq / OpenRouter)"]
    B -->|Way 2: No Key| D["📋 Copy Master Prompt<br/>(Prompt Tab → Claude / Any AI)"]
    C --> E["📝 Review Scene-by-Scene Plan<br/>(Tick/Untick or Edit)"]
    D --> F["📦 Import ZIP / Folder / Paste Code"]
    E --> G["🎬 Approve & Live Preview<br/>(Chat Edits: Text, Colors, Confetti)"]
    F --> G
    G --> H["📤 Export MP4 (720p)<br/>9:16 · 16:9 · 1:1 · 24/30/60 fps"]
```

---

## 📱 Step 1: Arfa Cut App Overview & Real Screens

> [!IMPORTANT]
> **Arfa Cut realistic AI video (faces/people/places) नहीं बनाता।** यह **motion-graphics animation** (`HTML`, `CSS`, `GSAP`, `SVG`, `Lottie`) render करके MP4 में record/export करता है।

![Arfa Cut Cover Banner — Write a script, Get an animated video](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/og_cover.jpg)

### 🔍 Key Specs (Website से Verified)
- 📱 **Platform:** Android `8.0+` only (iPhone या PC version नहीं है; **Play Store पर नहीं** है — direct APK sideload)
- 📦 **Version & Size:** `v1.3.0`, लगभग `3.3 MB`
- 🎞️ **Export Output:** `MP4 (H.264)` at `720p`, max **30 seconds**, ratios `9:16`, `16:9`, `1:1`, frame rates `24`, `30`, या `60 fps` (saves to `Movies/Arfa Cut`, **no watermark**, **no ads**)
- 🎨 **Themes (8):** `sunset`, `ocean`, `forest`, `neon`, `gold`, `mono`, `paper`, `candy`
- 🔤 **Fonts (9):** `Inter`, `Montserrat`, `Playfair Display`, `Poppins`, `Bebas Neue`, `Anton`, `Caveat`, `Orbitron`, + **`Baloo 2` (Hindi text के लिए)**
- 🧊 **Assets Built-in:** 3D shapes (cube, pyramid, gem, diamond, coin, ring, star, heart), `2000+` Lucide icons, Lottie presets (confetti, sparkle, check, burst, rings), custom SVG art, web photos (`Openverse`, `Wikimedia Commons`)
- 🔒 **Privacy / Security Claims:** API key **Android Keystore** में encrypt होती है, logs में नहीं लिखी जाती, और direct चुने हुए provider को HTTPS से जाती है; no ads/analytics kits।

### 🖼️ App UI Walkthrough (Official Screenshots Inspected)

1. **💬 Chat Screen (`screen_chat.webp`)**:
   - Top bar पर project title (`Chai Adda promo`), provider dropdown (screenshot में `Google Gemini · gemini-3.8-flash` UI mockup दिखता है), और folder icon है।
   - User Hinglish में script लिखकर photo attach कर सकता है (`"Meri chai shop ke liye ek short promo video banao. Yeh photo use karo."`)।
   - AI पहले **Video plan · 5 items** (`Review` button) बनाता है, फिर `3 files` (`index.html, style.css, kulhad.svg`) generate करके `Regenerate` option देता है।
   - Bottom navigation: `Chat` | `Plan` | `Preview`।

![Arfa Cut Chat Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_chat.webp)

2. **📋 Video Plan Screen (`screen_plan.webp`)**:
   - Header पर `3 scenes · 9 s · 5 of 5 items selected` और `9:16 · 30 fps` badge दिखता है।
   - हर scene का preview card (Scene 1 `2.8 s`, Scene 2 `2.8 s`, Scene 3 `3.4 s`) + checkboxes (`Scenes` & `Style` points) जिन्हें tick/untick कर सकते हैं।
   - नीचे input (`Ask for a change, or add a point`) और `Cancel` / `Retry` / `Approve` buttons हैं।

![Arfa Cut Video Plan Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_plan.webp)

3. **✏️ Editing by Chat (`screen_edit.webp`)**:
   - बिना manual timeline के chat में बोलो: *"Title ko bada karo aur gold colour me karo."* → AI `style.css` update कर देता है।
   - *"Last scene me confetti bhi daalo."* → instant preview update + `Undo` support।

![Arfa Cut Editing by Chat Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_edit.webp)

4. **🧩 Workspace — Prompt Tab (`screen_prompt.webp`)**:
   - बिना API key के video बनाने के लिए **Claude या किसी भी AI** का flow: `Code` | `Media (3)` | `Prompt` tabs।
   - यहाँ से **Master prompt** (`8915 characters`) copy या **Share to Claude** कर सकते हैं — opening text:
     > *"You are a world-class motion designer and front-end animator. Your videos look like they were made in After Effects, Alight Motion and Premiere Pro. Write ONE finished short video as web code for the Android app \"Arfa Cut\", which records the page frame by frame into an MP4..."*
   - Reply मिलने पर नीचे **`Import files`** (`ZIP`, folder या file) या **`Paste reply`** से import हो जाता है।

![Arfa Cut Workspace Prompt Tab](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_prompt.webp)

5. **📁 Workspace — Media Tab (`screen_media.webp`)**:
   - Exported MP4 (e.g., `ArfaCut_Chai_Adda_promo_20261222_183012.mp4`, `2.3 MB`) के लिए **Share**, **Gallery**, और **Delete** buttons।
   - Attached user clips (`Your videos`: `0:03 · 1080×1920 · sound`) और `Pictures` (`photo1`) यहाँ manage होते हैं।

![Arfa Cut Workspace Media Tab](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_media.webp)

6. **🔑 API Setup & Profile Screens (`screen_api.webp`, `screen_profile.webp`)**:
   - `API`: Provider चुनें (`Google Gemini`), **`Log in`** से key लें, paste करें, **`Save`** और **`Test`** दबाएं।
   - `Profile`: Default `Ratio` (`9:16`), `Frame rate` (`30 fps`), `Colours`, `Vibration`, `Auto error fix`, `Custom instructions`, `HTML reference`, `Memory`, और `AI provider and API key`। Bottom में `Arfa Cut 1.3.0` लिखा है।

![Arfa Cut API Setup Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_api.webp)

![Arfa Cut Profile Settings Screen](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/arfa_cut_cloudflare_pages_guide/screenshots/screen_profile.webp)

---

## 🎬 Step 2: Two Ways to Make Videos in Arfa Cut

### 🟢 Way 1: Inside the App (अपनी AI API Key से)
1. 🔑 `Profile` → `AI provider and API key` खोलें। Provider चुनें (`Google Gemini`, `Groq`, `OpenRouter`, आदि), key paste करें → **Save** → **Test**।
2. 💬 `Chat` में English या Hinglish में script लिखें; चाहें तो paperclip icon से photos/clips attach करें।
3. 📋 **Video plan** देखें — scene-by-scene checklist tick/untick करें या बदलाव बोलें।
4. ✅ **Approve** दबाएं — AI animation code (`HTML/CSS/SVG/GSAP`) लिखेगा और Preview में play होगा।
5. ✏️ Chat में tweaks बोलें (`Fix error` button भी available है), फिर **Export MP4** → **Save to Gallery** या **Share**।

### 🟣 Way 2: Without API Key in Arfa Cut (Claude / External AI Chat App से)
1. 📂 Workspace में **Prompt** tab खोलें और अपनी script लिखें।
2. 📋 **Master prompt** copy करें या **Share to Claude** दबाएं।
3. 🤖 AI chat app से files (`index.html`, `style.css`, `script.js`) या code reply लें।
4. 📥 Arfa Cut में **Import files** (`ZIP`, folder या file) या **Paste reply** करें — तुरंत live preview बन जाएगा और MP4 export हो जाएगा।

---

## 🛠️ Step 3: Install & Setup Guide (APK Sideload + API Key)

1. 💳 **Buy & Download:** [ZapUPI payment page](https://pay.zapupi.com/s/629F01A492) पर **₹99** (offer) pay करें → payment confirmation screen (या email/SMS) पर `APK` download link मिलेगा।
2. 📲 **Install APK:** Downloaded `.apk` खोलें → Android अगर *"Install unknown apps"* permission पूछे तो browser/Files app के लिए allow करें → install करें → उसके बाद permission फिर से **off** कर दें।
3. 🔄 **Updating Tip:** नया APK हमेशा पुराने के ऊपर install करें — पहले uninstall करने से आपके projects delete हो जाएंगे।
4. 🔑 **Add Free-Tier API Key:** `Google AI Studio (Gemini)`, `Groq`, या `OpenRouter` से API key बनाएं (private रखें) → Home में `API` → paste → `Save` → `Test`।

### 📜 Seller, Delivery & Refund Policy Summary
- **Seller:** `arfadev.in` · **Email:** `arfatech.in@gmail.com` · **Telegram:** [t.me/arfadev.in](https://t.me/arfadev.in) · **Instagram:** [@arfadev.in](https://instagram.com/arfadev.in) · **Address:** `India`
- **Delivery:** Digital only (immediate after payment; अगर 24 घंटे में link न मिले तो payment ID के साथ contact करें)।
- **Refund Policy:** Digital download होने के कारण delivery के बाद **no refund / cancellation** — केवल **2 cases** में refund मिलता है: (1) **Double payment**, (2) **File not received** (timeline: `5–7 working days`)।

---

## ✨ Verbatim Ready-to-Copy Prompts (All 12 from `arfacut.pages.dev/prompts`)

### 1. 🛍️ Shop Sale
```text
20 second 9:16 reel for my clothing shop sale.
Flat 40% off this weekend. Neon theme, big
counting discount, three product categories, end
with shop address: [your address].
```

### 2. 🪔 Festival Wishes
```text
15 second Diwali wishes video from [shop name].
Warm gold theme, diyas drawn in SVG, sparkle
animation, Hindi greeting 'Shubh Deepawali'.
```

### 3. 🍽️ Restaurant Menu
```text
Menu highlight reel for [restaurant name]: 3 best
dishes with price, warm sunset theme, steam
animation, end with 'Order on [phone number]'.
```

### 4. 🎓 Coaching Admission
```text
Admission open video for [coaching name].
Courses: Class 9-12 Maths and Science. Show 3
benefits as cards, end with batch date and phone
number.
```

### 5. 🚀 Product Launch
```text
Launch teaser for [product]. Ocean theme, product
drawn as SVG, three features one by one, price
reveal, 'Pre-order now' button at the end.
```

### 6. 💌 Event Invite
```text
Invitation video for [event] on [date] at
[place]. Elegant paper theme, date and time as a
big stat, floral decorations.
```

### 7. 📺 YouTube Intro
```text
5 second 16:9 channel intro for '[channel name]'.
Tech font, glitch style zoom, 3D cube spinning
behind the name.
```

### 8. 💬 Motivation Quote
```text
15 second quote video: '[your quote]' - word by
word animation, starry background, author name at
the end.
```

### 9. ⏳ Offer Countdown
```text
Countdown video: offer ends in 3 days. Big
numbers 3, 2, 1 with whip transitions, then 'Aaj
hi order karein' with WhatsApp number [number].
```

### 10. 🏠 Real Estate
```text
Property reel: 2BHK flat at [location]. Attach my
photos, show carpet area, price and 3 highlights,
calm mono theme, contact at the end.
```

### 11. 💪 Gym Promo
```text
Gym promo for [gym name]: energetic, condensed
font, 'New year, new you', monthly plan price,
timings and address.
```

### 12. 📦 Explainer
```text
30 second explainer: how my home delivery works
in 3 steps - order on WhatsApp, we pack,
delivered in 1 hour. Icons for each step.
```

> [!TIP]
> **Better Video Prompt Tips (Official):** Length + ratio + theme स्पष्ट लिखें (`20s, 9:16, gold`), exact prices/phone numbers दें, product photos attach करके बताएं कहाँ use होंगी, और readability के लिए **3–5 scenes** रखें।

---

## 🌐 Step 4: Cloudflare Pages (`*.pages.dev`) Free Hosting & Domain Guide

### `*.pages.dev` vs `.dev` Custom Domain

| Feature | `*.pages.dev` (जैसे `arfacut.pages.dev`) | Custom `.dev` (जैसे `arfacut.dev`) |
| :--- | :---: | :---: |
| **Price** | **100% Free** | **Paid** (~\$12 – \$15 / year, Cloudflare Registrar at-cost) |
| **Provider** | Cloudflare Pages (free subdomain) | Google Registry TLD (ICANN + registry fee) |
| **SSL (`https://`)** | Free automatic | Free automatic (via Cloudflare DNS) |
| **Static Bandwidth & Requests** | **Unlimited** | **Unlimited** (when hosted on Cloudflare Pages) |
| **WHOIS Privacy** | Not applicable | Free redaction on Cloudflare Registrar |

### Cloudflare Pages Free Plan Limits (Verified)
- 🚀 **Bandwidth & Static Requests:** **Unlimited** (HTML, CSS, JS, images के लिए zero charge)
- 🔨 **Builds:** **500 builds/month** (Git CI/CD; 1 concurrent build, 20-min build timeout) — local build + Direct Upload से यह limit bypass रहती है
- 📁 **Projects:** **100 projects** per account
- 📄 **Site Size Limits:** max **20,000 files** per deployment, max **25 MiB** per individual file
- ⚡ **Pages Functions (Dynamic API / SSR):** **100,000 requests/day** (Workers Free tier, 10 ms CPU/request)
- 🌍 **Custom Domains:** up to **100 custom domains** per project with free SSL/TLS
- 🗂️ **Retention:** Latest 100 deployments + production kept indefinitely; others kept 30 days

### ⌨️ Quick Cheat Sheet — Deploy Your Own Free `*.pages.dev` Site
1. [dash.cloudflare.com](https://dash.cloudflare.com/) पर free account बनाएं।
2. **Workers & Pages** → **Create** → **Pages**।
3. **Connect to Git** (GitHub repo) **या** **Upload assets** (direct folder upload)।
4. Project name चुनें → 1 minute में `https://<your-project>.pages.dev` live हो जाएगी!
5. *(Alternative CLI — Wrangler):*
```text
npx wrangler pages deploy ./dist \
  --project-name=my-free-site
```

> [!NOTE]
> **Other 100% Free Static Hosting Subdomains:**
> - **GitHub Pages:** `*.github.io`
> - **Vercel:** `*.vercel.app`
> - **Netlify:** `*.netlify.app`

---

## ⚠️ Common Mistakes, Site Inconsistencies & Pro Tips

> [!WARNING]
> **Arfa Cut खरीदने से पहले ध्यान दें (Observed on `arfacut.pages.dev` on 24 Dec 2026):**
> 1. **Offer Date Mismatch:** `/config.js` में `offerEndsAt: "2026-12-31T23:59:59+05:30"` है, जबकि `/pricing` page के HTML text में `5 January 2027` और एक जगह raw placeholder `{OFFER_END_TEXT}` दिखा।
> 2. **Empty Video IDs:** `/config.js` में `demoYouTubeId` और `setupYouTubeId` दोनों `""` (empty) हैं; `/setup-video` पर *"This video is coming soon."* लिखा है।
> 3. **UI Mockup Label:** Screenshot `screen_chat.webp` में model name `gemini-3.8-flash` लिखा दिखता है (illustrative mockup)।
> 4. **Play Store Protection:** App sideload APK है — payment और download करने से पहले seller की Telegram/Instagram community में वास्तविक demo videos और user feedback जरूर verify कर लें।
> 5. **Uninstall Warning:** Update करते समय पुराना APK uninstall न करें, सीधे नया APK install करें वरना projects delete हो जाएंगे।

---

## 📋 Actionable Checklist

- [ ] Arfa Cut का demo/feedback Telegram (`@arfadev.in`) / Instagram (`@arfadev.in`) पर verify करें
- [ ] Check करें कि phone `Android 8.0+` है और API key (Gemini / Groq / OpenRouter) या Claude app उपलब्ध है
- [ ] Purchase करें (केवल अगर satisfied हों) और APK install के बाद *"Install unknown apps"* permission बंद कर दें
- [ ] API key सुरक्षित रखें (किसी public repo या chat में share न करें)
- [ ] अपनी खुद की free website launch करने के लिए Cloudflare Pages (`*.pages.dev`) account setup करें
- [ ] जरूरत पड़ने पर ही custom `.dev` domain खरीदें (~\$12–\$15/yr)

---

## 🔑 Key Terms & Glossary

- **APK Sideloading:** Google Play Store के बाहर से `.apk` file download करके directly Android phone पर install करना।
- **Motion Graphics (HTML/CSS/GSAP/SVG/Lottie):** Code से बने animated text, icons, shapes और transitions — जो realistic AI video से अलग होते हैं।
- **API Key:** एक secret password जो app को `Gemini`, `Groq` या `OpenRouter` जैसे AI providers से जोड़ती है।
- **Subdomain (`*.pages.dev`):** Main domain (`pages.dev`) के नीचे Cloudflare द्वारा free में दिया गया project address।
- **TLD (`.dev`):** Top-Level Domain जो Google Registry manage करता है और annual fee पर खरीदा जाता है।
- **At-Cost Registrar:** जैसे Cloudflare Registrar — जो बिना extra markup के सिर्फ registry + ICANN fee लेता है।

---

## ❓ FAQ Section

**Q1. क्या Arfa Cut free में download हो सकता है?**
नहीं। `arfacut.pages.dev` पर कोई free APK download नहीं है — **₹99** one-time launch offer (regular **₹999**) ZapUPI payment के बाद ही APK link मिलता है।

**Q2. क्या `arfacut.pages.dev` जैसी website बनाने के पैसे लगते हैं?**
नहीं। **`*.pages.dev` subdomain और static hosting Cloudflare Pages पर 100% free** हैं (unlimited bandwidth, free SSL, 500 builds/month)।

**Q3. क्या `.dev` domain भी free है?**
नहीं। Custom `.dev` domain (जैसे `arfacut.dev`) **paid** है — आम तौर पर लगभग **\$12 – \$15 per year**।

**Q4. क्या Arfa Cut में AI usage भी free है?**
Arfa Cut खुद कोई extra AI fee नहीं लेता। आप अपने free-tier API key (`Gemini`, `Groq`, `OpenRouter`) से चला सकते हैं, लेकिन limits के बाहर provider directly bill करेगा।

**Q5. क्या Arfa Cut से Hindi text वाले Reels बन सकते हैं?**
हाँ, website के अनुसार इसमें **`Baloo 2`** Hindi font built-in है और English/Hinglish scripts supported हैं।

---

## 💰 Prerequisites & Cost Breakdown

| Requirement | Free / Paid | Cost / Details |
| :--- | :---: | :--- |
| **Arfa Cut APK (`v1.3.0`)** | 💰 Paid | **₹99** one-time launch offer (regular **₹999**) via ZapUPI |
| **AI API Key** (`Gemini` / `Groq` / `OpenRouter`) | 🆓 Free Tier / Paid | Free limits उपलब्ध; ज्यादा usage पर provider bill करेगा |
| **Claude / AI Chat Import (Way 2)** | 🆓 Free Tier / Paid | उस AI app के खुद के plan/limits लागू होते हैं |
| **Cloudflare Pages Hosting (`*.pages.dev`)** | 🆓 **100% Free** | Unlimited static bandwidth, free SSL, 500 builds/mo |
| **Custom `.dev` Domain (`yourname.dev`)** | 💰 Paid | ~**\$12 – \$15 / year** (optional) |
| **Android Phone** | Required | Android `8.0+`, internet connection required for AI |
