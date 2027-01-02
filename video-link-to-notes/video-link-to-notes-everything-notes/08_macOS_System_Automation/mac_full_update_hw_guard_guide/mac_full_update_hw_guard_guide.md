# 💻 macOS Full Auto-Update Shortcut + Broken Internal Keyboard OFF & Volume 50% Lock

> 🚀 **Genius Trading Wallah** • 🌐 **Best View:** [Open formatted guide on GitHub](https://github.com/Satyenderparihar/projects-manager/blob/main/video-link-to-notes/video-link-to-notes-everything-notes/08_macOS_System_Automation/mac_full_update_hw_guard_guide/mac_full_update_hw_guard_guide.md)

| Metadata | Details |
| :--- | :--- |
| **📌 Guide Title** | Non-Interactive Full Mac Update Shortcut + Permanent Internal Keyboard OFF & Volume 50% Lock |
| **📂 Category** | `08_macOS_System_Automation` |
| **🖥️ Tested Hardware & OS** | `MacBookPro11,4` (Intel `x86_64`) • macOS `12.7.6` Monterey (`SIP: enabled`) |
| **📅 Date Created** | `2027-01-02` |
| **⚡ Difficulty & Setup Time** | **Intermediate** • ~2 Minutes (1-time `sudo` for full 238-key lock) |
| **🏷️ Searchable Tags** | `#macOS` `#MacBookPro` `#Automation` `#Homebrew` `#LaunchAgent` `#LaunchDaemon` `#hidutil` `#KeyboardDisable` `#VolumeLock` `#ShellScript` |

---

## ⚡ 1-Minute Quick Summary (TL;DR)

- **1-Click Desktop Shortcut (`Full Mac Update.command`):** बिना किसी Yes/No prompt के `macOS Updates`, `Homebrew`, `Mac App Store (mas)`, `npm / pnpm`, `uv tools`, और `Hardware Guard` को एक ही बार में run करता है। सिर्फ़ शुरुआत में ज़रूरत पड़ने पर एक बार `sudo` password मांगता है।
- **Daily Background Auto-Update (`auto-mac-update.sh`):** LaunchAgent (`com.user.auto-mac-update`) रोज़ **सुबह 10:00 बजे** बिना password के `brew`, `mas`, `npm/pnpm`, और `uv` update करता है और नया macOS system update आने पर Desktop notification देता है।
- **Broken Internal Keyboard Permanent OFF (`238 keys`):** macOS `hidutil` की `--matching` property से **सिर्फ़ internal Apple keyboard** (`VendorID: 1452, ProductID: 628, PrimaryUsagePage: 1, PrimaryUsage: 6`) की सभी **238 keys** permanently disable हो जाती हैं — जबकि **External USB Keyboard** और **Internal Trackpad** 100% normal काम करते रहते हैं।
- **Volume Buttons OFF & Startup Volume 50%:** Hardware volume/mute keys (`Mute`, `Vol Up`, `Vol Down` — 6 HID codes) disable रहते हैं ताकि खराब बटन अपने-आप volume न बदलें; login/reboot पर default volume **50%** set होता है, और दिन में आप Menu Bar / Control Center से manually adjust कर सकते हैं।

---

## 📁 Included Scripts & Templates (`scripts/`)

| File | Destination Path on Mac | Purpose |
| :--- | :--- | :--- |
| [`Full Mac Update.command`](scripts/Full%20Mac%20Update.command) | `~/Desktop/Full Mac Update.command` | Double-clickable non-interactive full update + hardware guard shortcut |
| [`auto-mac-update.sh`](scripts/auto-mac-update.sh) | `~/.local/bin/auto-mac-update.sh` | Daily 10:00 AM background updater (no `sudo` needed) |
| [`mac-hw-guard`](scripts/mac-hw-guard) | `~/.local/bin/mac-hw-guard` | Python CLI to lock/unlock internal keyboard, volume keys & install root daemon |
| [`com.user.mac-hw-guard.plist.template`](scripts/com.user.mac-hw-guard.plist.template) | `~/Library/LaunchAgents/com.user.mac-hw-guard.plist` | Login LaunchAgent (sets volume 50% + preserves key locks) |
| [`com.user.auto-mac-update.plist.template`](scripts/com.user.auto-mac-update.plist.template) | `~/Library/LaunchAgents/com.user.auto-mac-update.plist` | Daily 10:00 AM LaunchAgent for `auto-mac-update.sh` |

*(Root LaunchDaemon `/Library/LaunchDaemons/com.user.internal-kb-off.plist` और `/usr/local/bin/internal-kb-guard` को `mac-hw-guard install-daemon` खुद safely create करता है।)*

---

## 🏗️ Architecture & Important macOS Technical Gotchas

1. **SIP Enabled पर `kextunload` क्यों Avoid करें:**
   - `MacBookPro11,4` में `AppleUSBTopCaseDriver` internal keyboard **और trackpad दोनों** को control करता है। इसलिए `kextunload` से trackpad भी बंद हो सकता है।
   - `hidutil property --matching` सुरक्षित रूप से सिर्फ़ keyboard usage (`PrimaryUsagePage: 1, PrimaryUsage: 6`) को target करता है, trackpad (`PrimaryUsage: 2`) को नहीं।

2. **macOS 12+ Non-Root vs Root `hidutil` Rule:**
   - **Without `root` (`sudo`):** `hidutil` सिर्फ़ **36 keys** (Modifiers, Caps Lock, F1–F12, Return, Space, Media/Brightness, Volume/Mute, Fn) remap करने देता है।
   - **With `root` (`LaunchDaemon`):** सभी **238 keys** (`A–Z`, `0–9`, punctuation, arrows सहित) remap/disable हो सकती हैं।

3. **Global `--set` vs Per-Device `--matching`:**
   - User LaunchAgent को global `hidutil --set` नहीं चलाना चाहिए जब root LaunchDaemon active हो, वरना वह internal keyboard के 238-key map को overwrite कर देगा।
   - इसलिए `mac-hw-guard` पहले `live mapped keys > 40` check करता है और volume-key lock केवल **external keyboards** पर per-device apply करता है।

4. **`zsh` Read-Only Variable Gotcha:**
   - `zsh` में `status` एक built-in read-only variable (`$?` का alias) होता है। Script में हमेशा `state` जैसा custom नाम इस्तेमाल करें।

5. **Non-Interactive Updates (Zero Yes/No Prompts):**
   - `NONINTERACTIVE=1`, `HOMEBREW_NO_ASK=1`, `npm_config_yes=true`, `npm_config_fund=false`, `npm_config_audit=false` सेट करने से `brew` और `npm` बीच में prompts नहीं पूछते।
   - `sudo -v` केवल शुरुआत में **एक बार** run होता है (clean keep-alive loop + `trap EXIT` के साथ) ताकि Step 1 और Step 6 दोनों बिना दोबारा password मांगे चलें।

---

## 🛠️ Step-by-Step Setup

```bash
# 1. Scripts copy करके executable बनाएँ
mkdir -p ~/.local/bin ~/Library/LaunchAgents
cp "scripts/Full Mac Update.command" "$HOME/Desktop/"
cp "scripts/auto-mac-update.sh" "scripts/mac-hw-guard" "$HOME/.local/bin/"
chmod +x "$HOME/Desktop/Full Mac Update.command" "$HOME/.local/bin/auto-mac-update.sh" "$HOME/.local/bin/mac-hw-guard"

# 2. Plist templates में <YOUR_USERNAME> replace करके LaunchAgents में डालें
sed "s/<YOUR_USERNAME>/$USER/g" scripts/com.user.mac-hw-guard.plist.template > ~/Library/LaunchAgents/com.user.mac-hw-guard.plist
sed "s/<YOUR_USERNAME>/$USER/g" scripts/com.user.auto-mac-update.plist.template > ~/Library/LaunchAgents/com.user.auto-mac-update.plist

# 3. Initial state set करें (Internal KB OFF + Volume 50% & Volume Keys OFF)
~/.local/bin/mac-hw-guard kb-off
~/.local/bin/mac-hw-guard vol-lock 50

# 4. LaunchAgents load करें
launchctl load -w ~/Library/LaunchAgents/com.user.mac-hw-guard.plist
launchctl load -w ~/Library/LaunchAgents/com.user.auto-mac-update.plist

# 5. (सिर्फ़ एक बार) सभी 238 internal keyboard keys permanently बंद करने के लिए
sudo ~/.local/bin/mac-hw-guard install-daemon
```

*(Step 5 अपने-आप `Full Mac Update.command` double-click करने पर भी पहली बार run हो जाता है।)*

---

## 🎛️ Useful Management Commands

| Action | Command |
| :--- | :--- |
| Live Status Check | `~/.local/bin/mac-hw-guard status` |
| Internal Keyboard **ON** (permanently) | `~/.local/bin/mac-hw-guard kb-on && sudo /usr/local/bin/internal-kb-guard on` |
| Internal Keyboard **OFF** (permanently) | `~/.local/bin/mac-hw-guard kb-off && sudo /usr/local/bin/internal-kb-guard off` |
| Startup Volume Level बदलें (e.g. `50%`) | `~/.local/bin/mac-hw-guard vol-lock 50` |
| Volume Keys वापस **ON** करें | `~/.local/bin/mac-hw-guard vol-unlock` |
| Auto-Update Log देखें | `tail -n 50 ~/Library/Logs/auto-mac-update.log` |
| Auto-Update बंद करें | `launchctl unload -w ~/Library/LaunchAgents/com.user.auto-mac-update.plist` |

---

## ⚠️ macOS 12 Monterey Notes

- **`go`, `gh`, `google-chrome`, `tradingview`:** इनके latest Homebrew versions अब **macOS 13 Ventura+** मांगते हैं। Monterey पर Homebrew इन्हें skip कर देता है (Chrome अपने built-in updater से खुद update होता है)।
- **`Power` button & pre-login screen:** Hardware `Power` button (SMC) और boot से पहले login screen पर `hidutil` लागू नहीं होता, लेकिन daemon load होते ही **238 keys lock** लागू हो जाता है।
- **Optional App Store Auto-Update:** `brew install mas` करने पर Mac App Store updates भी automatic हो जाते हैं।
- **Optional `pnpm` scripts:** `npm config set allow-scripts=pnpm --location=user`
