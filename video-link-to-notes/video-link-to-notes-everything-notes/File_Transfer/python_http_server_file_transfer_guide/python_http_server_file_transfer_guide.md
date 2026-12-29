# 📁 Python HTTP Server (`python -m http.server 8789`) — बिना किसी App के Laptop से Phone/iPad पर Movies और Files चलाएँ (`File Transfer`)

> 🚀 **Genius Trading Wallah** • 🌐 **Blog & Inline Player:** [Open Blog View](https://satyenderparihar.github.io/projects-manager/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/) • 📄 **Best View (GitHub MD):** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/python_http_server_file_transfer_guide.md)


- **📺 Creator / Channel:** Yashdeep Pilania ([`@tech_spert`](https://www.instagram.com/tech_spert/))
- **🎬 Source Reel:** [Instagram Reel (`DhTjKbiTgj6`)](https://www.instagram.com/reel/DhTjKbiTgj6/?bqrl=MWU2OWFjY3E0N3B0Nw==)
- **📅 Upload Date:** 2026-12-23 | **⏱️ Duration:** `00:45`
- **🎬 Source Video:** [▶️ Watch Inline on Blog (Zero Download)](https://satyenderparihar.github.io/projects-manager/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/#video)
- **⚡ Difficulty & Setup Time:** `Beginner` | `1 minute` (Zero third-party app — केवल built-in `Python` command)
- **🏷️ Tags:** `#FileTransfer #PythonHTTPServer #WiFiStreaming #LaptopToPhone #ZeroApp #TechSpert #LocalNetwork`

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- 💻 **बिना Pen Drive, Cable या WhatsApp** के अपने laptop की movies, videos, PDFs, या photos को सीधे phone/iPad/tablet के browser पर stream या download कर सकते हैं।
- 📂 Laptop के target folder के address bar में `cmd` लिखकर खोलें, `ipconfig` से अपना **IPv4 Address** note करें, और **`python -m http.server 8789`** चलाएँ।
- 🌐 Tablet/phone के browser में **`http://<IPv4>:8789`** खोलें — पूरा folder browser में दिख जाएगा; किसी भी `.mp4` पर tap करते ही video **बिना पूरी file download किए** stream होने लगेगा।
- ⚠️ **Privacy Warning:** यह केवल **private home Wi-Fi / hotspot** पर इस्तेमाल करें (public Wi-Fi पर नहीं), और इस्तेमाल पूरा होते ही CMD में **`Ctrl + C`** दबाकर server बंद कर दें।

---

## ⏱️ Clickable Timestamp Index

> ℹ️ **NOTE:** 
> Instagram Reels URL में `?t=` timestamp direct jump नहीं होता; नीचे दिए links सीधे इस guide के matching sections पर ले जाते हैं और Blog page के `#video` player में आप exact second पर जा सकते हैं।

| Timestamp | Topic / Section | Jump Link |
| :--- | :--- | :--- |
| `00:00` | ⚡ Problem & Single-Line Python Command | [Step 1: Intro & Main Command](#step-1-0000-0006--बिना-cable-या-app-के-wireless-streaming-समझें) |
| `00:06` | 📂 Open Command Prompt Inside Target Folder | [Step 2: Folder Address Bar में `cmd`](#step-2-0006-0011--movie-folder-के-address-bar-में-cmd-खोलें) |
| `00:11` | 🌐 Find Local `IPv4 Address` via `ipconfig` | [Step 3: `ipconfig` से IPv4 Address निकालें](#step-3-0011-0015--ipconfig-से-अपना-ipv4-address-note-करें) |
| `00:15` | 🚀 Start `python -m http.server 8789` & Allow Firewall | [Step 4: HTTP Server Start & Firewall Allow](#step-4-0015-0023--python-http-server-चलाएँ-और-firewall-allow-करें) |
| `00:23` | 📱 Open `<IPv4>:8789` on Tablet/Phone Browser | [Step 5: Browser में Stream / Download करें](#step-5-0023-0031--tabletphone-browser-में-ip8789-से-movies-चलाएँ) |
| `00:31` | 🔒 Same Wi-Fi Rule, Public Wi-Fi Risk & `Ctrl + C` | [Step 6: Security Warning और `Ctrl + C` से Shutdown](#step-6-0031-0045--public-wi-fi-warning-और-ctrl--c-से-server-बंद-करें) |

---

## 🛠️ Overview, Tools & Workflow Diagram

### 🔄 End-to-End Local Streaming Flow

```mermaid
flowchart LR
    A["📂 Laptop पर Movies Folder खोलें"] --> B["⌨️ Address Bar में cmd लिखकर Enter दबाएँ"]
    B --> C["🌐 ipconfig चलाकर IPv4 Address note करें"]
    C --> D["🚀 python -m http.server 8789 चलाएँ (Firewall: Allow)"]
    D --> E["📱 Phone/iPad Browser में http://IP:8789 खोलकर Tap करें"]
    E --> F["🛑 काम पूरा होने पर CMD में Ctrl + C दबाएँ"]
```

### 📋 Command & Tool Overview

| Component | Purpose | Requirement / Cost |
| :--- | :--- | :--- |
| **`Windows File Explorer` + `cmd`** | सही folder के अंदर सीधे Command Prompt खोलना | Built-in (`Free`) |
| **`ipconfig`** | Laptop का local Wi-Fi `IPv4 Address` पता करना | Built-in (`Free`) |
| **`python -m http.server 8789`** | Selected folder को local Wi-Fi web server बनाना | Python 3 installed (`100% Free`) |
| **Phone / iPad Browser** | `http://<IPv4>:8789` से files देखना और stream करना | Built-in Chrome / Safari (`Free`) |

---

## 📖 Step-by-Step Guide (Spoken-Content + Visual Walkthrough)

### Step 1 (`00:00 - 00:06`) — बिना Cable या App के Wireless Streaming समझें

- 🗣️ **Speaker ने क्या कहा:** *"Laptop की movie tablet पे देखनी है? Pen drive, WhatsApp, cable — कुछ नहीं चाहिए। बस एक command: `python -m http.server 8789`।"*
- 👀 **Screen पर क्या दिख रहा है:** Laptop और ऊपर रखे tablet के बीच movie wireless stream होते दिखती है, और highlight box में एकमात्र command **`python -m http.server 8789`** दिखाई देती है।
- 🛠️ **Prerequisites:** Laptop में `Python 3` पहले से install होना चाहिए, और laptop व phone/tablet दोनों **एक ही Wi-Fi network** (या mobile hotspot) पर connected हों।


![One Command python -m http.server 8789](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_01_intro_command.jpg)


---

### Step 2 (`00:06 - 00:11`) — Movie Folder के Address Bar में `cmd` खोलें

- 🗣️ **Speaker ने क्या कहा:** *"Laptop पे movie वाला folder खोलो। ऊपर address bar में `cmd` लिखो और Enter दबाओ।"*
- 👀 **Screen पर क्या दिख रहा है:** Windows File Explorer में `This PC > Movies` खुला है (`Movie_Night.mp4`, `Trip_Goa.mp4`, `Birthday.mp4`, `Photos`)। Top address bar पर click कर के **`cmd`** type किया गया है, और नीचे **`Enter`** key highlight है।
- 🛠️ **क्यों काम करता है:** Address bar में `cmd` लिखकर `Enter` दबाने से Command Prompt सीधे उसी folder path (`C:\Movies>`) के अंदर खुलता है, तो आपको `cd` command नहीं लिखना पड़ता।


![Open cmd from File Explorer Address Bar](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_02_address_bar_cmd.jpg)


---

### Step 3 (`00:11 - 00:15`) — `ipconfig` से अपना `IPv4 Address` Note करें

- 🗣️ **Speaker ने क्या कहा:** *"अब `ipconfig` लिखो, और IPv4 address note कर लो।"*
- 👀 **Screen पर क्या दिख रहा है:** Command Prompt (`C:\Movies>`) में `ipconfig` चलाने पर **`Wireless LAN adapter Wi-Fi:`** section के अंदर **`IPv4 Address . . . : 192.168.1.25`** highlight होता है।
- 🛠️ **कैसे पढ़ें:** हमेशा **Wireless LAN adapter Wi-Fi** (या active LAN adapter) वाला IPv4 address ही note करें — `192.168.x.x` या `10.x.x.x` जैसा दिखता है (हर Wi-Fi router पर नंबर अलग हो सकता है)।


![Get IPv4 Address using ipconfig](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_03_ipconfig_ipv4.jpg)


---

### Step 4 (`00:15 - 00:23`) — `Python HTTP Server` चलाएँ और `Firewall Allow` करें

- 🗣️ **Speaker ने क्या कहा:** *"अब ये line चलाओ: `python -m http.server 8789`। Python install होना चाहिए, और firewall पूछे तो Allow दबा देना।"*
- 👀 **Screen पर क्या दिख रहा है:**
  1. `C:\Movies>python -m http.server 8789` चलाने पर output आता है: **`Serving HTTP on :: port 8789 ...`**
  2. Windows Security popup पूछता है: **`Allow Python to use this network?`** — इसमें नीले **`Allow`** button पर click करना है।
- 🛠️ **जरूरी ध्यान:** अगर Windows Firewall में `Allow` नहीं किया (या केवल Public box ticked रह गया और Private off है), तो phone से page load नहीं होगा।


![Run python -m http.server 8789 in CMD](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_04_python_http_server.jpg)


![Allow Python in Windows Security Firewall](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_05_windows_firewall_allow.jpg)


---

### Step 5 (`00:23 - 00:31`) — Tablet/Phone Browser में `<IP>:8789` से Movies चलाएँ

- 🗣️ **Speaker ने क्या कहा:** *"अब tablet के browser में वो IP लिखो, फिर colon `8789`। सारी files सामने — tap करो और movie सीधा play, बिना download!"*
- 👀 **Screen पर क्या दिख रहा है:** Tablet browser की address bar में **`192.168.1.25:8789`** खोलने पर **`Directory listing for /`** page खुलता है जहाँ folder की सारी `.mp4` files clickable links में दिख रही हैं। एक file पर tap करते ही वह सीधे player में चलने लगती है।
- 🛠️ **Tips:** आप इस server से सिर्फ़ videos ही नहीं, बल्कि `.pdf`, images, `.zip`, या `.apk` भी एक tap में wireless download कर सकते हैं।


![Directory listing on Tablet Browser](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_06_browser_directory_listing.jpg)


---

### Step 6 (`00:31 - 00:45`) — `Public Wi-Fi` Warning और `Ctrl + C` से Server बंद करें

- 🗣️ **Speaker ने क्या कहा:** *"बस दोनों devices एक ही Wi-Fi पे हों। और public Wi-Fi पे ये मत करना — वहाँ बाकी लोग भी तुम्हारी files देख सकते हैं। काम ख़त्म? `Ctrl + C` दबाओ — server बंद।"*
- 👀 **Screen पर क्या दिख रहा है:**
  1. Red `RISKY` badge के साथ warning दिखती है कि public Wi-Fi पर जुड़े `Unknown 1`, `Unknown 2`, `Unknown 3` users भी आपकी shared files access कर सकते हैं।
  2. काम पूरा होते ही CMD window में **`Ctrl + C`** दबाने पर `^C Keyboard interrupt received, exiting.` लिखकर server तुरंत बंद हो जाता है।


![Public Wi-Fi Security Risk Warning](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_07_public_wifi_risk_warning.jpg)


![Stop Server with Ctrl + C](https://raw.githubusercontent.com/Satyenderparihar/projects-manager/main/video-link-to-notes/video-link-to-notes-everything-notes/File_Transfer/python_http_server_file_transfer_guide/screenshots/scene_08_ctrl_c_stop_server.jpg)


---

## ⌨️ Verbatim Terminal Commands & Quick Cheat Sheet

```text
Step 1 (Inside Target Folder Address Bar):
cmd
```

```text
Step 2 (Find Laptop IPv4 on Windows):
ipconfig
```

```text
Step 3 (Start Local Wi-Fi File Server):
python -m http.server 8789
```

```text
Step 4 (Open in Phone / iPad Browser):
http://192.168.1.25:8789
(Replace 192.168.1.25 with your IPv4)
```

```text
Step 5 (Stop Server When Done):
Ctrl + C
```

> 💡 **TIP:** 
> अगर आप **Mac या Linux** पर यही command चलाना चाहते हैं, तो Terminal में target folder खोलकर `python3 -m http.server 8789` चलाएँ और Mac पर `ipconfig getifaddr en0` या Linux पर `hostname -I` से अपना IPv4 address देखें।

---

## 📋 Actionable Checklist

- [ ] 🐍 Confirm करें कि laptop पर Python 3 install है (`python --version`)
- [ ] 📶 Laptop और Phone/Tablet को **एक ही private Wi-Fi / personal hotspot** से जोड़ें
- [ ] 📂 उस folder में जाएं जिसकी files देखनी हैं → Address Bar में `cmd` लिखकर Enter दबाएँ
- [ ] 🌐 `ipconfig` चलाकर **IPv4 Address** copy/note करें
- [ ] 🚀 `python -m http.server 8789` चलाएँ और Windows Firewall prompt पर **Allow** करें
- [ ] 📱 Phone/Tablet browser में `http://<your-IPv4>:8789` खोलें
- [ ] 🛑 देखने/download करने के बाद CMD में **`Ctrl + C`** दबाकर server ज़रूर बंद करें

---

## ⚠️ Common Mistakes & Pro Tips

> ⚠️ **WARNING:** 
> **कभी भी Cafe, Airport, Hostel, या Public Wi-Fi पर `http.server` न चलाएँ:** यह बिना password या encryption वाला open local HTTP server होता है — उसी Wi-Fi से जुड़ा कोई भी व्यक्ति सिर्फ़ आपका IP + port जानकर folder की सभी files देख या download कर सकता है।

- 💡 **`Python was not found` आए तो:** Windows पर Microsoft Store से **Python 3** (या python.org से installer में *"Add Python to PATH"* tick कर के) install करें; वरना CMD `python` नहीं पहचानेगा।
- 💡 **Browser में MKV audio न चले तो:** Chrome/Safari `.mp4` (H.264 + AAC) को सीधे stream करते हैं; अगर आपके पास `.mkv` या HEVC file है तो file पर tap कर के VLC mobile app में *"Open Network Stream"* पर `http://<IPv4>:8789/<filename>` paste कर के देखें।
- 💡 **CMD Window खुली रखें:** `python -m http.server 8789` तब तक ही काम करेगा जब तक वह CMD window चल रही है। केवल personal/sensitive folder न चुनें — हमेशा केवल वही specific `Movies` या `Share` folder से command चलाएँ।

---

## 🔑 Key Terms & Glossary

- **IPv4 Address:** आपके local Wi-Fi router द्वारा laptop को दिया गया पहचान नंबर (जैसे `192.168.1.25`)।
- **Port (`8789`):** Computer पर चल रही specific service का gate नंबर। URL में IP के बाद `:8789` जोड़कर server तक पहुँचते हैं (आप चाहें तो `8000` या `8080` भी चुन सकते हैं)।
- **`python -m http.server`:** Python में पहले से बना-बनाया light web server module जो current directory की files browser में serve करता है।
- **Directory Listing:** Web browser में किसी folder की सभी sub-folders और files की clickable list दिखना।

---

## ❓ FAQ (Frequently Asked Questions)

**1. क्या इसमें internet data खर्च होता है?**  
नहीं। Server और browser केवल आपके local Wi-Fi router पर आपस में बात करते हैं (zero internet bandwidth consumed)।

**2. क्या iPhone / iPad के Safari browser में भी यह काम करता है?**  
हाँ, Safari या Chrome किसी भी mobile/tablet browser में `http://<IPv4>:8789` खोलते ही पूरी directory list और video player काम करता है।

**3. क्या phone से laptop में भी file भेजी जा सकती है इस command से?**  
नहीं — built-in `python -m http.server` **read-only (download / stream)** के लिए है। दोनों तरफ़ drag-and-drop upload के लिए `File_Transfer/` folder में मौजूद **Slightdrop** या **Syncthing** guide इस्तेमाल करें।

**4. Video बीच में रुक जाए या network न जुड़े तो क्या check करें?**  
Check करें कि Windows Firewall में Python को **Private network** access मिला है, दोनों devices एक ही Wi-Fi पर हैं (AP Isolation off है), और CMD window बंद नहीं हुई है।

---

## 💰 Prerequisites & Cost Breakdown

| Requirement | Purpose | Cost |
| :--- | :--- | :--- |
| **Python 3** | Built-in `http.server` चलाने के लिए | **100% Free** |
| **Local Private Wi-Fi / Hotspot** | Laptop और Phone/Tablet connect करने के लिए | **Free (Zero Internet Data)** |
| **Any Mobile/Tablet Browser** | Video streaming व file access के लिए | **100% Free** |

---

## 📜 Full Transcript (Verbatim)

<details>
<summary>Tap to expand complete transcript</summary>

```text
[Instagram Reel] https://www.instagram.com/reel/DhTjKbiTgj6/?bqrl=MWU2OWFjY3E0N3B0Nw==
Creator: Yashdeep Pilania (@tech_spert)
Upload Date: 2026-12-23 | Duration: 00:44.53

[00:00 - 00:06]
Laptop की movie tablet पे देखनी है? Pen drive, WhatsApp, cable — कुछ नहीं चाहिए। बस एक command: `python -m http.server 8789`

[00:06 - 00:11]
Laptop पे movie वाला folder खोलो। ऊपर address bar में `cmd` लिखो और Enter दबाओ।

[00:11 - 00:15]
अब `ipconfig` लिखो, और IPv4 address (`192.168.1.25`) note कर लो।

[00:15 - 00:23]
अब ये line चलाओ: `python -m http.server 8789`
Python install होना चाहिए, और firewall पूछे तो Allow दबा देना।

[00:23 - 00:31]
अब tablet के browser में वो IP लिखो, फिर colon `8789` (`192.168.1.25:8789`)। सारी files सामने — tap करो और movie सीधा play, बिना download!

[00:31 - 00:37]
बस दोनों devices एक ही Wi-Fi पे हों। और public Wi-Fi पे ये मत करना — वहाँ बाकी लोग भी तुम्हारी files देख सकते हैं।

[00:37 - 00:44]
काम ख़त्म? `Ctrl + C` दबाओ — server बंद। ऐसे ही काम के tricks के लिए follow करो `tech_spert`।
```

</details>
