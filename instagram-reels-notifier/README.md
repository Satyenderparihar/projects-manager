# 🎬 Instagram Reel Telegram Notifier (Cloud Auto-Pilot)

यह सिस्टम बिना आपके कंप्यूटर को चालू रखे, **GitHub Actions के Cloud Server** पर 24/7 चलता है और रोज़ाना सुबह 7:00 AM और शाम 7:00 PM (IST) पर आपके पसंदीदा Instagram क्रिएटर्स की नई Reels का डायरेक्ट लिंक आपके Telegram पर भेज देता है।

---

## 📁 प्रोजेक्ट स्ट्रक्चर

- **`creators.txt`** : यहाँ अपने पसंदीदा Instagram Creators के usernames लिखें (एक लाइन में एक username)।
- **`config.json`** : आपका Telegram Bot Token और Chat ID (लोकल टेस्टिंग के लिए)।
- **`.github/workflows/reel_tracker.yml`** : GitHub Actions का ऑटोमेशन शेड्यूल (सुबह 7:00 AM & शाम 7:00 PM IST)।
- **`tracker.py`** : मुख्य स्क्रिप्ट जो नई रील ढूंढकर Telegram पर भेजती है।
- **`test_bot.bat`** : 1-क्लिक टेस्ट जो आपके Desktop पर भी मौजूद है (`Test Insta-Telegram Bot.lnk`)।

---

## 🚀 सेटअप और उपयोग (3 आसान स्टेप्स)

### स्टेप 1: Telegram Bot Credentials भरें
1. [`config.json`](config.json) खोलें।
2. अपना `telegram_bot_token` और `telegram_chat_id` डालें:
   - **Bot Token**: Telegram में `@BotFather` से मिलता है।
   - **Chat ID**: Telegram में `@userinfobot` को `Hi` भेजने पर मिलता है।
3. Desktop पर मौजूद **`Test Insta-Telegram Bot`** शॉर्टकट पर डबल-क्लिक करके टेस्ट करें। आपके फ़ोन पर मैसेज आ जाएगा!

### स्टेप 2: पसंदीदा Instagram IDs डालें
- [`creators.txt`](creators.txt) खोलें और जिन-जिन क्रिएटर्स की रील्स देखनी हैं, उनके usernames लिख दें।

### स्टेप 3: GitHub पर अपलोड करें (Cloud Auto-Pilot)
1. GitHub पर एक नया **Private Repository** बनाएं (उदा. `insta-reels-notifier`).
2. इस फोल्डर में टर्मिनल खोलकर ये 2 कमांड्स चलाएं:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/insta-reels-notifier.git
   git push -u origin main
   ```
3. अपनी GitHub Repository की **Settings -> Secrets and variables -> Actions** में जाएं और 2 Secrets जोड़ें:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`

---

## 🛡️ सुरक्षा और लाइफटाइम गारंटी
- **Antigravity निर्भरता:** शून्य (0%)। Antigravity अनइंस्टॉल होने पर भी यह GitHub पर चलता रहेगा।
- **PC निर्भरता:** शून्य (0%)। PC बंद हो तब भी यह क्लाउड पर चलेगा।
- **Never-Expire Keepalive:** यह बॉट हर बार `last_seen.json` को ऑटो-कमिट करता है, जिससे GitHub का 60-दिन वाला शेड्यूल कभी बंद नहीं होता।
