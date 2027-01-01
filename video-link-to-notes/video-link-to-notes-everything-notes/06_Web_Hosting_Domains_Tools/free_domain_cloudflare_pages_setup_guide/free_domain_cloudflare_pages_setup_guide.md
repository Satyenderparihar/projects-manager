# 🌐 Free Domain (`*.pages.dev`, `*.github.io`, `.me`, `.dev`) & Free Website Hosting — Complete Step-by-Step Guide

> 🚀 **Genius Trading Wallah** • 🌐 **Blog View:** [Open Blog View](https://satyenderparihar.github.io/projects-manager/video-link-to-notes/video-link-to-notes-everything-notes/free_domain_cloudflare_pages_setup_guide/) • 📄 **Best View (GitHub MD):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/free_domain_cloudflare_pages_setup_guide/free_domain_cloudflare_pages_setup_guide.md)

> **📌 Topic Title:** Free Domain & Free Website Hosting Kaise Banayein? (Cloudflare Pages `*.pages.dev`, GitHub Pages `*.github.io`, Vercel, Netlify & GitHub Student Developer Pack)
> **👤 Creator / Channel:** [Genius Trading Wallah](https://github.com/Satyenderparihar/projects-manager)
> **📅 Upload Date:** `2026-12-24`
> **🔗 Source URL:** [https://pages.cloudflare.com/](https://pages.cloudflare.com/)
> **⚡ Difficulty & Setup Time:** `Beginner` • Free `*.pages.dev` website live करने में `~2–5 min`
> **🏷️ Searchable Metadata Tags:** `#FreeDomain` `#FreeHosting` `#CloudflarePages` `#PagesDev` `#GitHubPages` `#Vercel` `#Netlify` `#GitHubStudentPack` `#CustomDomain` `#BeginnerGuide` `#HindiGuide`

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 🆓 **Lifetime Free Subdomain:** **Cloudflare Pages** (`yourname.pages.dev`), **GitHub Pages** (`yourname.github.io`), **Vercel** (`yourname.vercel.app`), और **Netlify** (`yourname.netlify.app`) पर **domain + hosting + HTTPS SSL तीनों 100% free** मिलते हैं — बिना credit card के।
- 🏆 **Best Overall Free Choice:** **Cloudflare Pages (`*.pages.dev`)** क्योंकि इसमें **unlimited static bandwidth & requests**, **500 builds/month**, **100 projects**, और **100,000 Pages Functions requests/day** free मिलते हैं।
- 🎓 **Free Real Custom Domain (`.me`, `.dev`, `.app`, `.live`):** अगर आप student हैं, तो **GitHub Student Developer Pack** से **1 year के लिए** Namecheap (`.me` + free SSL) या Name.com (`.live`, `.studio`, `.software`, `.app`, `.dev`) से **free custom domain** मिल सकता है।
- 💵 **Paid Custom Domains:** Student verification के बिना `.dev` domain लगभग **\$12 – \$15/year** (Cloudflare Registrar at-cost) पड़ता है।

---

## 🗂️ Quick Jump Index

| # | Section | क्या cover किया गया है |
| :-: | :--- | :--- |
| 1 | [🧰 Overview & Comparison Table](#-overview-all-free-domain--hosting-options) | Subdomain vs Custom Domain, Cloudflare Pages vs GitHub Pages vs Vercel vs Netlify |
| 2 | [🗺️ Mermaid Workflow Diagram](#️-end-to-end-workflow-diagram) | Idea → Code → Deploy → Live URL |
| 3 | [🚀 Step 1: Starter Website Ready करो](#-step-1-starter-website-folder-ready-करो-copy-paste-html) | Mobile / PC पर 1 minute में `index.html` बनाओ |
| 4 | [☁️ Step 2: Cloudflare Pages (`*.pages.dev`) Deploy](#️-step-2-cloudflare-pages-pagesdev-पर-free-website-कैसे-बनाएं) | Method A (Drag & Drop) · Method B (GitHub Auto-Deploy) · Method C (Wrangler CLI) |
| 5 | [🐙 Step 3: GitHub Pages (`*.github.io`) Setup](#-step-3-github-pages-githubio-पर-free-website-कैसे-बनाएं) | GitHub repo से 1 minute में free site |
| 6 | [🎓 Step 4: Free Real Custom Domain (Student Pack)](#-step-4-free-real-custom-domain-कैसे-लें-github-student-developer-pack) | Namecheap `.me` & Name.com `.dev`/`.app`/`.live` (1 साल free) |
| 7 | [🔗 Step 5: Custom Domain Connect करो](#-step-5-apna-custom-domain-cloudflare-pages-से-कैसे-जोड़ें) | DNS / CNAME setup + Free SSL |
| 8 | [💎 Step 6: `.dev` Domain कैसे लें?](#-step-6-dev-domain-कैसे-लें-free--paid--mandatory-https-rule) | Free (Student Pack) · Paid (Cloudflare / Porkbun / Namecheap) · HSTS/HTTPS rule |
| 9 | [⚠️ Mistakes, Checklist, Glossary, FAQ & Cost](#️-common-mistakes--pro-tips) | Safe tips, step tracker, Q&A, Free vs Paid table |

---

## 🧰 Overview: All Free Domain & Hosting Options

| Platform / Option | Free URL / Domain | Bandwidth & Hosting | SSL (`https://`) | Best For | Official Link |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Cloudflare Pages** | `yourname.pages.dev` | **Unlimited** static bandwidth · 500 builds/mo · 100 projects | ✅ Free | Landing pages, portfolios, APK promo sites, React/Vite apps | [pages.cloudflare.com](https://pages.cloudflare.com/) |
| **GitHub Pages** | `username.github.io/repo` | Public repos free · easy Markdown/HTML hosting | ✅ Free | Notes blogs, docs, open-source project pages | [pages.github.com](https://pages.github.com/) |
| **Vercel** | `yourname.vercel.app` | Free hobby tier (Next.js / frontend apps) | ✅ Free | Next.js / React / AI web apps | [vercel.com](https://vercel.com/) |
| **Netlify** | `yourname.netlify.app` | Free starter tier + drag-and-drop deploys | ✅ Free | Quick static demos, forms | [netlify.com](https://www.netlify.com/) |
| **Namecheap (Student Pack)** | `yourname.me` *(1 year)* | Free domain only (host on Cloudflare/GitHub) | ✅ Free | Students को custom brand domain | [nc.me](https://nc.me/) |
| **Name.com (Student Pack)** | `.live` / `.studio` / `.app` / `.dev` *(1 year)* | Free domain only (host on Cloudflare/GitHub) | ✅ Via CF | Students को pro tech domain | [education.github.com](https://education.github.com/pack) |
| **Cloudflare Registrar (Paid)** | `yourname.dev` *(at-cost)* | Paid domain (`~\$12–\$15/yr`), no markup + free WHOIS privacy | ✅ Free | Permanent brand domain without student ID | [cloudflare.com/registrar](https://www.cloudflare.com/products/registrar/) |

---

## 🗺️ End-to-End Workflow Diagram

```mermaid
flowchart LR
    A["💡 Idea / Portfolio /<br/>Product Page"] --> B["📝 Website Files Ready<br/>(index.html, style.css, script.js)"]
    B --> C{"🎯 Choose Free Path"}
    C -->|Fastest: No Git| D["☁️ Cloudflare Pages<br/>Direct Folder Upload"]
    C -->|Auto-Update| E["🐙 Push to GitHub Repo<br/>Connect to Cloudflare Pages"]
    D --> F["🌐 LIVE FREE URL!<br/>https://yourname.pages.dev"]
    E --> F
    F --> G{"✨ Need Custom Domain?"}
    G -->|Student| H["🎓 GitHub Student Pack<br/>Free 1-yr .me / .dev / .app"]
    G -->|Non-Student Paid| I["💵 Buy .dev at-cost<br/>Cloudflare Registrar (~$12-15/yr)"]
    H --> J["🔗 Connect Custom Domain<br/>+ Free SSL on Cloudflare"]
    I --> J
```

---

## 🚀 Step 1: Starter Website Folder Ready करो (Copy-Paste HTML)

सबसे पहले एक folder बनाओ (जैसे `my-site/`) और उसके अंदर `index.html` file बनाओ:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
    content="width=device-width,initial-scale=1">
  <title>My Free Website</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      background: #0f172a; color: #f8fafc;
      display: grid; place-items: center;
      min-height: 100vh; margin: 0;
      text-align: center;
    }
    .card {
      padding: 2rem; border-radius: 16px;
      background: #1e293b; max-width: 420px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>🚀 Live on Free Domain!</h1>
    <p>Hosted free on Cloudflare Pages.</p>
  </div>
</body>
</html>
```

> [!TIP]
> Single HTML page हो या React/Vite build (`dist/` folder) — दोनों Cloudflare Pages पर सीधे upload हो जाते हैं। Max limit: **20,000 files** per site और **25 MiB** per individual file।

---

## ☁️ Step 2: Cloudflare Pages (`*.pages.dev`) पर Free Website कैसे बनाएं?

### 🟢 Method A: Direct Upload (सबसे आसान — बिना coding/Git के!)
1. 🌐 [dash.cloudflare.com](https://dash.cloudflare.com/) खोलें और **Sign Up** करें (free email account — credit card नहीं चाहिए)।
2. 🧭 Left menu में **Workers & Pages** → **Create** → **Pages** टैब चुनें।
3. 📁 **Upload assets** (Direct Upload) पर क्लिक करें।
4. 🏷️ **Project name** डालें — यही आपका free URL बनेगा (जैसे `mera-app` → `https://mera-app.pages.dev`)।
5. 📤 अपना `my-site/` folder (या `.zip`) drag & drop / select करें → **Deploy site** दबाएं।
6. 🎉 30–60 seconds में आपकी website **`https://mera-app.pages.dev`** पर live हो जाएगी (free HTTPS SSL के साथ)!

### 🔵 Method B: GitHub Auto-Deploy (Best — हर push पर auto-update!)
1. 🐙 [github.com](https://github.com/) पर अपनी website files एक repository (public या private) में push करें।
2. ☁️ Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**।
3. 🔐 GitHub account connect करें और अपनी repository select करें।
4. ⚙️ Build settings:
   - Plain HTML/CSS/JS site हो तो **Framework preset: `None`**, **Build command:** खाली छोड़ें, **Build output directory:** `/` (या जहाँ `index.html` है)।
   - Vite / React app हो तो `Build command: pnpm build` और `Output directory: dist`।
5. 🚀 **Save and Deploy** दबाएं — अब भविष्य में जब भी `git push` करेंगे, site **automatically update** हो जाएगी!

### 🟣 Method C: Terminal / Termux CLI (`Wrangler` से Deploy)
```text
# 1. Login to Cloudflare (browser opens)
npx wrangler login

# 2. Deploy folder directly to *.pages.dev
npx wrangler pages deploy ./my-site \
  --project-name=mera-app
```

> [!NOTE]
> **Cloudflare Pages Free Plan Exact Limits:**
> - **Bandwidth & Static Requests:** **Unlimited**
> - **Builds:** **500 builds/month** (1 concurrent, 20 min timeout; Direct Upload से build count भी नहीं कटता)
> - **Projects:** **100 projects** per account
> - **Files:** max **20,000 files** / deployment · max **25 MiB** / file
> - **Pages Functions (API/SSR):** **100,000 requests/day** (Workers Free tier, 10 ms CPU/request)
> - **Custom Domains:** up to **100** per project + free SSL/TLS

---

## 🐙 Step 3: GitHub Pages (`*.github.io`) पर Free Website कैसे बनाएं?

1. 🐙 GitHub पर एक नया **public repository** बनाएं (जैसे `my-portfolio`)।
2. 📄 Repository में `index.html` upload/push करें।
3. ⚙️ Repo की **Settings** → **Pages** खोलें।
4. 🌿 **Source:** `Deploy from a branch` → Branch `main` / `/ (root)` → **Save**।
5. 🎉 1–2 मिनट में site `https://<username>.github.io/my-portfolio/` पर live हो जाएगी!

---

## 🎓 Step 4: Free Real Custom Domain कैसे लें? (GitHub Student Developer Pack)

अगर आप `yourname.pages.dev` की जगह अपना **real custom domain** (जैसे `yourname.me` या `yourname.dev`) बिल्कुल free चाहते हैं:

1. 📝 [education.github.com/pack](https://education.github.com/pack) पर जाएं।
2. 🎓 Student status verify करें (college/school email ID, student ID card, या class schedule)।
3. 🎁 Approval मिलने पर **Domains** section में जाएं:
   - **Namecheap:** **1 free `.me` domain** (1 year) + free SSL certificate।
   - **Name.com:** Free 1-year domain selected extensions पर (जैसे `.live`, `.studio`, `.software`, `.app`, `.dev`)।
4. ⚠️ **Renewal reminder:** Student free domain **1 year** के लिए होता है — auto-renew off रखें ताकि एक साल बाद surprise charge न लगे। (आपकी Cloudflare Pages hosting और `*.pages.dev` URL हमेशा free रहेंगे!)

---

## 🔗 Step 5: अपना Custom Domain Cloudflare Pages से कैसे जोड़ें?

1. ☁️ Cloudflare Dashboard → **Workers & Pages** → अपना project खोलें → **Custom domains** → **Set up a custom domain**।
2. ✍️ अपना domain लिखें (जैसे `meraapp.me` या `meraapp.dev`) → **Continue**।
3. 🔧 अगर domain Cloudflare DNS पर है तो **automatic CNAME** add हो जाएगा। अगर Namecheap/Name.com पर है तो वहां CNAME record set करें:
   - **Type:** `CNAME`
   - **Name:** `@` (या `www`)
   - **Target:** `mera-app.pages.dev`
4. 🔒 2–10 minutes में **Free SSL (`https://`)** active हो जाएगा!

---

## 💎 Step 6: `.dev` Domain कैसे लें? (Free + Paid + Mandatory HTTPS Rule)

> [!IMPORTANT]
> **`.dev` Domain का Mandatory HTTPS (HSTS Preload) Rule:**
> पूरा `.dev` TLD (managed by **Google Registry**) सभी major browsers (Chrome, Firefox, Safari, Edge) की **HSTS preload list** में hardcoded है। इसका मतलब है कि **`http://` पर `.dev` website कभी नहीं खुलेगी** — आपके hosting पर **SSL/TLS (`https://`) active होना अनिवार्य** है। Checkout के समय registrar एक mandatory HTTPS notice भी दिखाता है। (Cloudflare Pages, Vercel, Netlify और GitHub Pages सभी **free automatic SSL** देते हैं!)

### 🆓 तरीका 1: Free `.dev` Domain (1 Year — Students के लिए)
1. 🎓 [education.github.com/pack](https://education.github.com/pack) पर Student status verify करें।
2. 🎁 Pack में **Name.com** offer खोलें और available extensions (`.dev`, `.app`, `.live`, `.studio`, `.software`) में अपना नाम search करें।
3. ✅ Checkout में `$0` coupon apply करें → domain 1 साल के लिए **100% free** मिल जाएगा (auto-renew off रखना न भूलें)।
4. 🔗 Nameservers / CNAME को Cloudflare Pages (`yourname.pages.dev`) पर point करें → Free SSL automatically मिल जाएगा।

### 💵 तरीका 2: Paid `.dev` Domain (Best 3 Registrars — Non-Students / Permanent)

| Registrar | Best For | Pricing Model | WHOIS Privacy | Nameserver Flexibility | Link |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Cloudflare Registrar** | 🏆 **Best Overall** (zero markup, fast DNS, auto SSL) | **At-cost wholesale** (~\$12–\$15/yr, no renewal spike) | ✅ Free | Cloudflare DNS required (Pages के साथ perfect) | [cloudflare.com/registrar](https://www.cloudflare.com/products/registrar/) |
| **Porkbun** | Transparent renewal + friendly support | Competitive flat pricing | ✅ Free | कहीं भी point कर सकते हैं (CF / Vercel / Netlify / VPS) | [porkbun.com](https://porkbun.com/) |
| **Namecheap** | First-year promo discounts + email/hosting bundles | Year-1 discount (renewal price पहले check करें) | ✅ Free | कहीं भी point कर सकते हैं | [namecheap.com](https://www.namecheap.com/domains/registration/gtld/dev/) |

### 🛒 Step-by-Step: `.dev` Domain खरीदकर Live करना (5 Minutes)
1. 🔎 **Search & Checkout:** [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) (`Domain Registration → Register Domains`) या **Porkbun / Namecheap** पर जाएं → अपना नाम `.dev` के साथ search करें (e.g., `meraapp.dev`) → available हो तो **Purchase** पर क्लिक करें।
2. ✅ **HTTPS Notice Accept करें:** Google Registry का mandatory HTTPS/SSL warning box tick करें।
3. 💳 **Payment Complete करें:** Card / international payment से 1 साल की registration करें (auto-renew चाहें तो on/off सेट करें)।
4. 🧭 **Hosting / DNS Configure करें:**
   - **Cloudflare Registrar से खरीदा हो:** DNS पहले से Cloudflare में है — सीधे **Workers & Pages → अपना project → Custom domains → `meraapp.dev`** डालें!
   - **Porkbun / Namecheap से खरीदा हो:** Nameservers को Cloudflare पर point करें **या** hosting provider (Cloudflare Pages / Vercel / Netlify) के दिए `CNAME` record को DNS में add करें।
5. 🔒 **Force HTTPS On रखें:** Cloudflare Dashboard → **SSL/TLS → Edge Certificates → Always Use HTTPS = ON** चेक करें। 2–10 मिनट में `https://meraapp.dev` live हो जाएगी!

---

## ⚠️ Common Mistakes & Pro Tips

> [!WARNING]
> - **"Lifetime free `.com`/`.dev`" scams से बचें:** कोई भी legitimate registrar `.com` या `.dev` हमेशा के लिए free नहीं देता — या तो वो subdomain (`*.pages.dev`) होता है, या 1-year promo (जैसे Student Pack)।
> - **Auto-renew check करें:** Student Pack या cheap first-year offer पर card add किया हो तो **auto-renew बंद** रखें।
> - **Single file 25 MiB limit:** Cloudflare Pages पर videos/APKs (> 25 MiB) सीधे न डालें — उनके लिए GitHub Releases, YouTube, या Cloudflare R2 use करें।
> - **Project Name Permanent Feel:** `*.pages.dev` URL आपके project name से बनता है — साफ, छोटा और memorable नाम चुनें (जैसे `arfacut`, `myportfolio`)।

---

## 📋 Actionable Checklist

- [ ] Website files (`index.html`, `style.css`, `script.js`) एक folder में ready करें
- [ ] [dash.cloudflare.com](https://dash.cloudflare.com/) पर free account बनाएं
- [ ] **Workers & Pages → Create → Pages** में folder upload करें या GitHub repo connect करें
- [ ] Live URL `https://<your-project>.pages.dev` browser में खोलकर test करें
- [ ] *(Optional — Students)* [GitHub Student Developer Pack](https://education.github.com/pack) से 1-year free `.me` / `.dev` claim करें
- [ ] *(Optional — Permanent `.dev`)* Cloudflare Registrar / Porkbun / Namecheap से `.dev` खरीदें और HTTPS notice accept करें
- [ ] `.dev` domain जोड़ते समय **Always Use HTTPS = ON** (SSL/TLS) verify करें
- [ ] *(Optional)* Custom domain को **Custom domains** tab से connect करें और auto-renew reminder सेट करें

---

## 🔑 Key Terms & Glossary

- **Subdomain (`yourname.pages.dev`):** किसी बड़े domain (`pages.dev`) के आगे आपका नाम लगाकर बनाया गया free web address।
- **Custom Domain / TLD (`.com`, `.dev`, `.in`, `.me`):** आपका अपना अलग web address जिसे registry (जैसे Google Registry for `.dev`) से साल में एक बार renew करना पड़ता है।
- **Hosting:** वह server/cloud जहाँ आपकी HTML, CSS, JS, images save रहती हैं ताकि दुनिया में कोई भी उन्हें खोल सके।
- **SSL / HTTPS (🔒):** Browser और website के बीच encrypted connection (Cloudflare Pages इसे automatically free देता है)।
- **DNS / CNAME:** Internet की phonebook जो आपके custom domain (`meraapp.dev`) को Cloudflare Pages (`mera-app.pages.dev`) की तरफ redirect करती है।
- **Bandwidth:** Visitors द्वारा आपकी website download करते समय खर्च हुआ data (Cloudflare Pages पर static assets के लिए **unlimited**)।

---

## ❓ FAQ Section

**Q1. क्या `*.pages.dev` domain सच में हमेशा के लिए free है?**
हाँ। Cloudflare Pages पर `*.pages.dev` subdomain और static hosting **100% free** है, बिना credit card और बिना monthly expiry के।

**Q2. क्या मैं `yourname.pages.dev` से पैसे कमाने वाली / business site चला सकता हूँ?**
हाँ, बिल्कुल — जैसे `arfacut.pages.dev` एक paid app landing page Cloudflare Pages पर free में चला रहा है।

**Q3. Free domain लेने के लिए क्या coding आनी ज़रूरी है?**
नहीं। आप किसी भी AI (Gemini/Claude) से `index.html` बनवाकर **Upload assets** से drag & drop करके 1 मिनट में live कर सकते हैं।

**Q4. बिना student ID के सबसे सस्ता `.dev` domain कहाँ से लें?**
**Cloudflare Registrar** पर at-cost (zero markup) मिलता है — आम तौर पर लगभग **\$12 – \$15 per year**, free WHOIS privacy और SSL के साथ।

**Q5. क्या Cloudflare Pages और GitHub Pages दोनों में से कौन बेहतर है?**
Static speed, unlimited bandwidth, private repo deploy, और API Functions (`100K/day`) के लिए **Cloudflare Pages** बेहतर है; Markdown notes/docs blogging के लिए **GitHub Pages** भी शानदार है।

**Q6. `.dev` domain खरीदने के बाद site नहीं खुल रही / browser error आ रहा है — क्यों?**
क्योंकि `.dev` **HSTS preloaded** है और केवल **`https://`** पर चलता है। Hosting पर **SSL/TLS certificate active** करें और **Always Use HTTPS** ON करें।

**Q7. `.dev` domain के लिए सबसे सस्ता और reliable registrar कौन सा है?**
Permanent use के लिए **Cloudflare Registrar** (wholesale at-cost, zero markup, free WHOIS privacy & SSL) या **Porkbun** (transparent renewal, flexible nameservers)। Students के लिए **Name.com** via **GitHub Student Pack** (1 year free)।

---

## 💰 Prerequisites & Cost Breakdown

| Item | Free / Paid | Cost / Details |
| :--- | :---: | :--- |
| **Cloudflare Account** | 🆓 **100% Free** | Email signup only, no credit card needed |
| **`*.pages.dev` Subdomain + Hosting** | 🆓 **100% Free** | Unlimited bandwidth, free SSL, 500 builds/mo, 100 projects |
| **GitHub Account + `*.github.io`** | 🆓 **100% Free** | Public repo free hosting + auto CI/CD |
| **Vercel / Netlify Free Tier** | 🆓 **100% Free** | `*.vercel.app` / `*.netlify.app` subdomains |
| **Student Custom Domain (`.me`/`.dev`/`.app`)** | 🆓 **Free (1 yr)** | Via GitHub Student Developer Pack |
| **Custom `.dev` Domain (Non-Student)** | 💰 Paid | ~**\$12 – \$15 / year** (Cloudflare Registrar at-cost) |
