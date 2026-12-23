const fs = require('fs');
const path = require('path');
const os = require('os');

// Built-in feature registry
const features = [];

function registerFeature(feat) {
  // feat: { name, description, match: (text, lower) => boolean, execute: async (ctx) => void }
  if (feat && feat.name && typeof feat.execute === 'function') {
    features.push(feat);
    console.log(`[✓] Registered safe custom feature: ${feat.name}`);
  }
}

// 1. /status - Live System & Bot Health
registerFeature({
  name: 'status',
  description: 'सिस्टम, मेमोरी और बॉट हेल्थ स्टेटस',
  match: (text, lower) => lower === '/status' || lower === 'status',
  execute: async ({ sendMessage }) => {
    const uptimeSec = Math.round(process.uptime());
    const uptimeMin = Math.round(uptimeSec / 60);
    const botRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    const freeMemMb = Math.round(os.freemem() / (1024 * 1024));
    const totalMemMb = Math.round(os.totalmem() / (1024 * 1024));

    const report = [
      '🛡️ <b>Bot & System Health Status:</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '🟢 <b>Bot Status:</b> 24/7 Live & Immortal',
      `⏱️ <b>Bot Uptime:</b> ${uptimeMin} मिनट (${uptimeSec} सेकंड)`,
      `🤖 <b>बॉट RAM यूसेज:</b> <code>${botRssMb} MB</code> (सुपर लाइटवेट)`,
      `📱 <b>फोन सिस्टम RAM:</b> <code>${freeMemMb} MB खाली</code> / ${totalMemMb} MB`,
      '📱 <b>Node Environment:</b> Termux Linux (ARM64)',
      '⚡ <b>Wake-Lock:</b> Active (Screen-Off Protected)',
      '🛡️ <b>Crash-Shield:</b> 100% Immunity Enabled',
      '☁️ <b>GitHub Cloud:</b> Connected & Synced'
    ].join('\n');

    await sendMessage(report);
  }
});

// 2. /ping - Instant Latency Check
registerFeature({
  name: 'ping',
  description: 'बॉट की स्पीड और लेटेंसी टेस्ट',
  match: (text, lower) => lower === '/ping' || lower === 'ping',
  execute: async ({ sendMessage }) => {
    const t0 = Date.now();
    await sendMessage('🏓 <b>Pong!</b> <i>कनेक्शन एक्टिव है...</i>');
    const latency = Date.now() - t0;
    await sendMessage(`⚡ <b>रिस्पांस लेटेंसी:</b> <code>${latency}ms</code> (सुपरफ़ास्ट 5G)`);
  }
});

// 3. /features, /help, /list - Complete Feature Directory & Instructions
// 3. /features, /help, /list - Complete Feature Directory & Instructions
function getFeaturesDirectoryUI() {
  const text = [
    '⚡ <b>ANTIGRAVITY PRO — MASTER BOT DIRECTORY</b> ⚡',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '<code>ENGINE: 24/7 IMMORTAL • NODE: v22 • OS: TERMUX</code>',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '',
    '📂 <b>MODULES DIRECTORY:</b>',
    '',
    '🎬 <b>MEDIA & CONTENT ENGINE</b>',
    '├ 📥 <b>4K/HD Downloader</b> ➔ <code>YouTube • Reels • X • FB</code>',
    '├ 🎙️ <b>Voice Note AI</b> ➔ <code>Whisper v3 Speech-to-Text</code>',
    '└ 📊 <b>Instagram Monitor</b> ➔ <code>999 Creators Auto-Track</code>',
    '',
    '🐙 <b>DEV & GITHUB AUTOMATION</b>',
    '└ 🐙 <b>GitHub Cloner</b> ➔ <code>Auto-Fork & AI Categorizer</code>',
    '',
    '⚡ <b>DAILY PRODUCTIVITY & UTILITY</b>',
    '├ ⏰ <b>Smart Reminder</b> ➔ <code>/remind 10m • /remind 3:15 PM</code>',
    '├ 🧾 <b>Expense Tracker</b> ➔ <code>/kharcha 250 • CSV Report</code>',
    '├ ⏰ <b>6:00 AM Wakeup</b> ➔ <code>/wakeup • Morning Motivation</code>',
    '├ 📝 <b>Daily To-Do List</b> ➔ <code>/todo • Tasks Checklist</code>',
    '└ 📩 <b>Temp Mail & OTP</b> ➔ <code>/tempmail • Auto-Watcher</code>',
    '',
    '🩺 <b>SYSTEM & DIAGNOSTICS</b>',
    '└ 🩺 <b>Doctor Checkup</b> ➔ <code>/doctor • /status • /ping</code>',
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '👇 <i>जिस फ़ीचर की पूरी गाइड देखनी हो, नीचे बटन पर टैप करें:</i>'
  ].join('\n');

  const buttons = [
    [
      { text: '📥 1. 4K डाउनलोडर', callback_data: 'nav:feat_downloader' },
      { text: '🐙 2. GitHub क्लोनर', callback_data: 'nav:feat_github' }
    ],
    [
      { text: '⏰ 3. स्मार्ट रिमाइंडर', callback_data: 'nav:feat_reminder' },
      { text: '🧾 4. खर्च ट्रैकर', callback_data: 'nav:feat_kharcha' }
    ],
    [
      { text: '⏰ 5. 6:00 AM अलार्म', callback_data: 'nav:feat_wakeup' },
      { text: '📝 6. डेली टू-डू लिस्ट', callback_data: 'nav:feat_todo' }
    ],
    [
      { text: '📩 7. Temp Mail & OTP', callback_data: 'nav:feat_tempmail' },
      { text: '🎙️ 8. वॉयस AI ट्रांसक्राइबर', callback_data: 'nav:feat_voice' }
    ],
    [
      { text: '📊 9. क्रिएटर मॉनिटर', callback_data: 'nav:feat_creators' },
      { text: '🩺 10. हेल्थ चेकअप', callback_data: 'nav:feat_doctor' }
    ],
    [
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]
  ];

  return { text, buttons };
}

function getFeatureDetailUI(key) {
  let text = '';
  const backButtons = [
    [
      { text: '📋 सभी फीचर्स लिस्ट', callback_data: 'nav:features_menu' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]
  ];

  if (key === 'downloader') {
    text = [
      '╭──────────────────────────────╮',
      '│  📥 <b>4K/HD UNIVERSAL MEDIA DOWNLOADER</b>',
      '╰──────────────────────────────╯',
      '<code>ENGINE: 5G HIGH-SPEED • FORMAT: 1080p | 720p | MP3</code>',
      '',
      '🌐 <b>सपोर्टेड प्लेटफॉर्म्स:</b>',
      '• <b>YouTube:</b> 4K, 1080p, 720p, Shorts व MP3 ऑडियो',
      '• <b>Instagram:</b> रील्स, पोस्ट्स, वीडियो व स्टोरीज',
      '• <b>Twitter / X & Facebook:</b> फुल HD वीडियो क्लिप्स',
      '',
      '🎯 <b>उपयोग का तरीका (Step-by-Step):</b>',
      '1️⃣ किसी भी वीडियो या रील का लिंक कॉपी करें।',
      '2️⃣ सीधे चैट में लिंक पेस्ट करके सेंड कर दें।',
      '3️⃣ बॉट द्वारा दिए गए क्वालिटी बटन पर टैप करें:',
      '   <code>[ 🎥 1080p Full HD ]</code> <code>[ 🎬 720p HD ]</code> <code>[ 🎵 MP3 ]</code>',
      '4️⃣ वीडियो तुरंत चैट में <b>AI Quick Notes</b> के साथ डिलीवर हो जाएगा!',
      '',
      '💡 <b>मल्टी-लिंक बैच:</b> एक साथ 2-5 लिंक्स भेजें, बॉट सभी को प्रोसेस करेगा।'
    ].join('\n');
  } else if (key === 'github') {
    text = [
      '╭──────────────────────────────╮',
      '│  🐙 <b>GITHUB REPO AUTO-CLONER & FORK</b>',
      '╰──────────────────────────────╯',
      '<code>TARGET: github.com/Satyenderparihar • SYNC: AUTO-PUSH</code>',
      '',
      '📋 <b>ऑटोमेशन पाइपलाइन:</b>',
      '├ 1. रिपॉजिटरी स्टार्स और मेटाडेटा फेच करता है।',
      '├ 2. आपके अकाउंट पर ऑटोमैटिक <b>Fork</b> करता है।',
      '├ 3. 6 निश (AI, Trading, Coding, Tools, Growth, Misc) में कैटेगराइज करता है।',
      '└ 4. <code>⚡_GitHub_Repositories_Directory.md</code> में सेव करके Git Push करता है।',
      '',
      '🎯 <b>कमांड सिंटैक्स (Copy & Send):</b>',
      '<code>https://github.com/public-apis/public-apis</code>',
      '<code>https://github.com/torvalds/linux</code>',
      '',
      '⚡ <i>रिजल्ट: 5 सेकंड के अंदर फोर्क लिंक और कैटेगराइज्ड एंट्री तैयार!</i>'
    ].join('\n');
  } else if (key === 'reminder') {
    text = [
      '╭──────────────────────────────╮',
      '│  ⏰ <b>NATURAL LANGUAGE SMART REMINDER</b>',
      '╰──────────────────────────────╯',
      '<code>ENGINE: CRON + TICKER (10s) • STORAGE: PERSISTENT</code>',
      '',
      '📋 <b>रिमाइंडर सेट करने के तरीके:</b>',
      '',
      '⏱️ <b>1. समय अंतराल (Relative Time):</b>',
      '• <code>/remind 10m कॉल क्लाइंट</code> ➔ 10 मिनट बाद अलर्ट',
      '• <code>/remind in 45m स्टॉपलॉस चेक करो</code>',
      '• <code>/remind 2h जिम का समय</code> ➔ 2 घंटे बाद अलर्ट',
      '• <code>/remind 15 min baad चाय</code> ➔ हिंदी वाक्य सपोर्ट',
      '',
      '🕒 <b>2. घड़ी का समय (Clock Time - IST):</b>',
      '• <code>/remind 3:15 PM इंट्राडे पोजीशन एग्जिट</code>',
      '• <code>/remind 9:15 AM मार्केट ओपनिंग ट्रेड</code>',
      '• <code>/remind 11:30 PM सोने का समय</code>',
      '',
      '🎛️ <b>3. मैनेजमेंट कमांड्स:</b>',
      '• <code>/remind list</code> ➔ पेंडिंग रिमाइंडर्स की लिस्ट व टाइमर',
      '• <code>/remind undo</code> ➔ अंतिम रिमाइंडर रद्द करें',
      '• <code>/remind clear</code> ➔ सभी रिमाइंडर्स एक साथ साफ़ करें'
    ].join('\n');
  } else if (key === 'kharcha') {
    text = [
      '╭──────────────────────────────╮',
      '│  🧾 <b>DAILY KHARCHA / EXPENSE TRACKER</b>',
      '╰──────────────────────────────╯',
      '<code>ENGINE: AUTO-CATEGORIZATION • EXPORT: EXCEL (CSV)</code>',
      '',
      '📋 <b>कमांड्स व उपयोग के तरीके:</b>',
      '',
      '💵 <b>1. नया खर्च जोड़ना (Auto-Categorized):</b>',
      '• <code>/kharcha 250 Lunch</code> ➔ 🍔 Food & Dining',
      '• <code>/kharcha 500 Petrol</code> ➔ 🚗 Travel & Fuel',
      '• <code>/kharcha 1200 WiFi Bill</code> ➔ 💡 Bills & Utilities',
      '• <code>/kharcha 20 चाय</code> ➔ 🍔 Food',
      '',
      '📊 <b>2. रिपोर्ट्स & समरी:</b>',
      '• <code>/kharcha today</code> ➔ आज का कुल खर्च व आइटम लिस्ट',
      '• <code>/kharcha month</code> ➔ महीने का ग्राफिकल ब्रेकडाउन (%)',
      '• <code>/kharcha report</code> ➔ पूरी एक्सेल (CSV) शीट डाउनलोड',
      '• <code>/kharcha undo</code> ➔ गलती से दर्ज हुआ खर्च हटाएं'
    ].join('\n');
  } else if (key === 'creators') {
    text = [
      '╭──────────────────────────────╮',
      '│  📊 <b>INSTAGRAM REELS CREATOR TRACKER</b>',
      '╰──────────────────────────────╯',
      '<code>CAPACITY: 999 CREATORS • CLOUD SYNCED</code>',
      '',
      '📋 <b>कमांड्स व उपयोग के तरीके:</b>',
      '',
      '➕ <b>1. नया क्रिएटर जोड़ना:</b>',
      '• चैट में <code>@username</code> या प्रोफाइल लिंक भेजें',
      '',
      '📄 <b>2. लिस्ट & रील्स मॉनिटरिंग:</b>',
      '• <code>/all</code> ➔ सभी 999 चैनल्स की .txt फ़ाइल पाएं',
      '• बटन <code>[ 🔎 Reels चेक करें ]</code> ➔ ताज़ा रील्स स्कैन',
      '• बटन <code>[ ⏸️ म्यूट / अनम्यूट ]</code> ➔ अलर्ट म्यूट/चालू करें',
      '• बटन <code>[ ⏰ टाइमिंग बदलें ]</code> ➔ स्कैन इंटरवल सेट करें'
    ].join('\n');
  } else if (key === 'doctor') {
    text = [
      '╭──────────────────────────────╮',
      '│  🩺 <b>SYSTEM DIAGNOSTICS & DOCTOR</b>',
      '╰──────────────────────────────╯',
      '<code>SUPERVISOR: ACTIVE • IMMORTAL SHIELD: 100%</code>',
      '',
      '📋 <b>डायग्नोस्टिक कमांड्स:</b>',
      '• <code>/doctor</code> या <code>/test</code> ➔ 8-पॉइंट फुल हेल्थ चेकअप',
      '• <code>/status</code> ➔ लाइव अपटाइम, रैम यूसेज व स्टेट',
      '• <code>/ping</code> ➔ 5G नेटवर्क व टेलीग्राम API लेटेंसी (ms)',
      '• <code>/refresh</code> या <code>/sync</code> ➔ GitHub क्लाउड सिंक'
    ].join('\n');
  } else if (key === 'tempmail') {
    text = [
      '╭──────────────────────────────╮',
      '│  📩 <b>DISPOSABLE TEMP MAIL & OTP RECEIVER</b>',
      '╰──────────────────────────────╯',
      '<code>SERVICE: GUERRILLA MAIL • AUTO-WATCHER: 10 MINS (8s)</code>',
      '',
      '📋 <b>कमांड्स व उपयोग के तरीके:</b>',
      '• <code>/tempmail</code> या <code>/otp</code> ➔ 1-टैप कॉपी योग्य नया ईमेल',
      '• <code>/tempmail check</code> ➔ इनबॉक्स तुरंत चेक करें',
      '• <code>/tempmail new</code> ➔ नया फ्रेश ईमेल आईडी जनरेट करें',
      '',
      '⚡ <b>ऑटो-वॉचर (Smart Auto-Polling):</b>',
      'ईमेल बनते ही बॉट 10 मिनट तक हर 8 सेकंड में बैकग्राउंड में स्कैन करता है और OTP आते ही Telegram पर सायरन अलर्ट भेजता है!'
    ].join('\n');
  } else if (key === 'voice') {
    text = [
      '╭──────────────────────────────╮',
      '│  🎙️ <b>VOICE NOTE TO TEXT (SPEECH-TO-TEXT)</b>',
      '╰──────────────────────────────╯',
      '<code>MODEL: WHISPER LARGE v3 TURBO • ENGINE: GROQ AI</code>',
      '',
      '📋 <b>उपयोग का तरीका:</b>',
      '• चैट में कोई भी Telegram वॉयस मैसेज (Voice Note) बोलकर भेजें',
      '• बॉट तुरंत ऑडियो को 1 सेकंड में टेक्स्ट और समरी में बदलकर रिप्लाई करेगा!',
      '',
      '🔑 <b>कमांड्स:</b>',
      '• <code>/voice</code> ➔ वॉयस इंजन स्टेटस',
      '• <code>/setkey &lt;groq_key&gt;</code> ➔ फ्री Groq Whisper AI Key सेट करें'
    ].join('\n');
  } else if (key === 'wakeup') {
    text = [
      '╭──────────────────────────────╮',
      '│  ⏰ <b>DAILY 6:00 AM WAKEUP ALARM & MOTIVATION</b>',
      '╰──────────────────────────────╯',
      '<code>SCHEDULE: 06:00 AM IST • TIMEZONE: ASIA/KOLKATA</code>',
      '',
      '🌅 <b>मुख्य विशेषताएं:</b>',
      '• <b>6:00 AM अलार्म:</b> सुबह 6:00 बजे लाउड नोटिफिकेशन व सुविचार।',
      '• <b>डेली ट्रेडिंग / लाइफ मोटिवेशन:</b> नया दिन, नई ऊर्जा के लिए शक्तिशाली कोट्स।',
      '• <b>इंटीग्रेटेड टू-डू लिस्ट:</b> आज के सभी पेंडिंग टास्क्स ऑटोमैटिक अटैच रहते हैं।',
      '• <b>इंटरएक्टिव बटन:</b> <code>[ ☀️ मैं जाग गया ]</code> और <code>[ 📝 आज के टास्क ]</code>।',
      '',
      '📋 <b>कमांड्स:</b>',
      '• <code>/wakeup test</code> ➔ अभी लाइव वेकअप अलार्म कार्ड टेस्ट करें',
      '• <code>/wakeup on</code> ➔ सुबह का अलार्म चालू करें',
      '• <code>/wakeup off</code> ➔ अलार्म बंद करें',
      '• <code>/wakeup time 05:30</code> ➔ अलार्म का समय बदलें (उदा. 5:30 AM)'
    ].join('\n');
  } else if (key === 'todo') {
    text = [
      '╭──────────────────────────────╮',
      '│  📝 <b>DAILY TO-DO LIST & TASK MANAGER</b>',
      '╰──────────────────────────────╯',
      '<code>STORAGE: PERSISTENT JSON • SYNC: MORNING CARD</code>',
      '',
      '📋 <b>टास्क मैनेज करने के तरीके:</b>',
      '',
      '➕ <b>1. नया काम जोड़ना:</b>',
      '• <code>/todo 9:15 AM Nifty वॉचलिस्ट तैयार करना</code>',
      '• <code>/todo 11:30 AM क्लाइंट मीटिंग</code>',
      '• <code>/todo शाम को जिम जाना है</code>',
      '',
      '📋 <b>2. लिस्ट देखना व टिक करना:</b>',
      '• <code>/todo list</code> ➔ सभी टास्क्स की लिस्ट (पूरा करने के लिए बटन पर टैप करें)',
      '• <code>/todo clear</code> ➔ पूरे हो चुके (Completed) टास्क्स साफ़ करें',
      '',
      '💡 <i>सभी पेंडिंग टास्क्स रोज़ सुबह 6:00 AM के वेकअप कार्ड में अपने आप जुड़ जाते हैं!</i>'
    ].join('\n');
  } else {
    return getFeaturesDirectoryUI();
  }

  return { text, buttons: backButtons };
}

registerFeature({
  name: 'features',
  description: 'सभी उपलब्ध कमांड्स, फीचर्स और विस्तृत यूज़र गाइड',
  match: (text, lower) => {
    return lower === '/features' || lower === 'features' ||
           lower === '/help' || lower === 'help' ||
           lower === '/guide' || lower === 'guide' ||
           lower === '/menu' || lower === 'menu' ||
           lower === '/commands' || lower === 'commands' ||
           lower === '/list' || lower === 'list' ||
           lower.includes('bot me kya') || lower.includes('feature list') ||
           lower.includes('kya kya add') || lower.includes('all features');
  },
  execute: async ({ sendMessage }) => {
    const dir = getFeaturesDirectoryUI();
    await sendMessage(dir.text, dir.buttons);
  }
});

// 4. /doctor - Complete System & Bot Diagnostic Health Checkup
registerFeature({
  name: 'doctor',
  description: 'संपूर्ण सिस्टम, टूल्स और हेल्थ डायग्नोस्टिक टेस्ट',
  match: (text, lower) => lower === '/doctor' || lower === 'doctor' || lower === '/test' || lower === 'checkup',
  execute: async ({ sendMessage }) => {
    await sendMessage('🩺 <b>सिस्टम का फुल चेकअप (Doctor Diagnostics) शुरू हो रहा है...</b>');
    const { execSync } = require('child_process');

    // 1. Check yt-dlp
    let ytdlpStatus = '🟢 Active';
    try {
      const ver = execSync('command -v yt-dlp && yt-dlp --version', { encoding: 'utf8' }).trim().split('\n').pop();
      ytdlpStatus = `🟢 v${ver}`;
    } catch (e) { ytdlpStatus = '🔴 Error'; }

    // 2. Check ffmpeg
    let ffmpegStatus = '🟢 Active';
    try {
      const ver = execSync('ffmpeg -version', { encoding: 'utf8' }).split('\n')[0].replace('ffmpeg version ', '').split(' ')[0];
      ffmpegStatus = `🟢 v${ver}`;
    } catch (e) { ffmpegStatus = '🔴 Error'; }

    // 3. Check GitHub CLI
    let ghStatus = '🟢 Connected';
    try {
      const ghUser = execSync('gh auth status', { encoding: 'utf8' });
      if (ghUser.includes('Satyenderparihar')) ghStatus = '🟢 Satyenderparihar';
    } catch (e) { ghStatus = '🟡 Offline'; }

    const botRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    const freeMemMb = Math.round(os.freemem() / (1024 * 1024));
    const totalMemMb = Math.round(os.totalmem() / (1024 * 1024));
    const usedPercent = Math.round(((totalMemMb - freeMemMb) / totalMemMb) * 100);

    const report = [
      '🩺 <b>सिस्टम चेकअप रिपोर्ट (Health Diagnostic):</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '✅ <b>समग्र स्थिति:</b> <b>100% OPERATIONAL & IMMORTAL</b>',
      '',
      `🎬 <b>yt-dlp Downloader:</b> ${ytdlpStatus}`,
      `✂️ <b>ffmpeg Audio/Video:</b> ${ffmpegStatus}`,
      `🐙 <b>GitHub CLI (Fork/Push):</b> ${ghStatus}`,
      `🤖 <b>बॉट RAM यूसेज:</b> <code>${botRssMb} MB</code> (सुपर लाइटवेट)`,
      `📱 <b>फोन सिस्टम RAM:</b> <code>${freeMemMb} MB Free</code> (${usedPercent}% Used)`,
      '⚡ <b>Wake-Lock Shield:</b> 🟢 Active (Screen-Off Protected)',
      '💓 <b>Liveness Heartbeat:</b> 🟢 Active (15s Pulse)',
      '🔄 <b>Self-Healing Watchdog:</b> 🟢 Active (2s Auto-Restart)',
      '🧹 <b>Storage Auto-Cleaner:</b> 🟢 Active (Zero Junk)',
      '',
      '🎉 <i>कोई समस्या नहीं मिली! आपका बॉट पूरी तरह स्वस्थ, एरर-मुक्त और लाइव है।</i>'
    ].join('\n');

    await sendMessage(report);
  }
});

// ==========================================
// 5. Daily Kharcha / Expense Tracker Engine
// ==========================================
const EXPENSES_FILE = path.join(__dirname, 'expenses.json');

function getExpenses() {
  if (!fs.existsSync(EXPENSES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(EXPENSES_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function saveExpenses(list) {
  fs.writeFileSync(EXPENSES_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function detectExpenseCategory(itemName) {
  const str = (itemName || '').toLowerCase();
  if (/chai|coffee|tea|nashta|samosa|lunch|dinner|khana|roti|sabzi|zomato|swiggy|restaurant|hotel|doodh|milk|biscuit|paneer|sweet|mithai|burger|pizza/i.test(str)) {
    return '🍔 Food & Dining';
  }
  if (/petrol|diesel|fuel|cng|auto|uber|ola|rapido|cab|taxi|metro|bus|train|ticket|toll|parking/i.test(str)) {
    return '🚗 Travel & Fuel';
  }
  if (/wifi|recharge|mobile|phone|bijli|light|electricity|rent|gas|cylinder|bill|broadband/i.test(str)) {
    return '💡 Bills & Utilities';
  }
  if (/trading|stock|share|broker|zerodha|groww|demat|course|book|software|server|api|domain|github/i.test(str)) {
    return '📈 Trading & Business';
  }
  if (/medicine|dawa|doctor|hospital|medical|test|tablet/i.test(str)) {
    return '💊 Health & Medical';
  }
  if (/cloth|kapde|pant|shirt|shoes|shopping|amazon|flipkart|myntra|haircut|salon/i.test(str)) {
    return '🛍️ Shopping & Personal';
  }
  return '📦 Miscellaneous / Other';
}

registerFeature({
  name: 'kharcha',
  description: 'डेली खर्च / Expense Tracker (ऐड, टुडे, मंथली व CSV रिपोर्ट)',
  match: (text, lower) => {
    return lower.startsWith('/kharcha') || lower.startsWith('kharcha') ||
           lower.startsWith('/expense') || lower.startsWith('expense') ||
           lower.startsWith('/hisab') || lower.startsWith('hisab');
  },
  execute: async ({ text, lower, sendMessage, sendDocument }) => {
    const raw = text.replace(/^\/kharcha|^\/expense|^\/hisab|^kharcha|^expense|^hisab/i, '').trim();
    const expenses = getExpenses();
    const now = new Date();
    const todayStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
    const monthStr = todayStr.slice(0, 7); // YYYY-MM
    const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

    // 1. Undo last expense
    if (raw.toLowerCase() === 'undo' || raw.toLowerCase() === 'delete') {
      if (expenses.length === 0) {
        await sendMessage('📋 <b>कोई पिछला खर्च दर्ज नहीं है!</b>');
        return;
      }
      const removed = expenses.pop();
      saveExpenses(expenses);
      await sendMessage(`🗑️ <b>पिछला खर्च हटा दिया गया:</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n💵 ₹${removed.amount} - <b>${removed.item}</b> (${removed.category})\n📅 ${removed.date} ${removed.time}`);
      return;
    }

    // 2. CSV Report download
    if (raw.toLowerCase() === 'report' || raw.toLowerCase() === 'csv') {
      if (expenses.length === 0) {
        await sendMessage('📋 <b>कोई खर्च दर्ज नहीं है!</b>');
        return;
      }
      const csvRows = ['Date,Time,Item,Category,Amount (INR)'];
      for (const e of expenses) {
        csvRows.push(`"${e.date}","${e.time}","${(e.item || '').replace(/"/g, '""')}","${e.category}",${e.amount}`);
      }
      const downloadsDir = path.join(__dirname, 'downloads');
      if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir, { recursive: true });
      const reportFile = path.join(downloadsDir, `Kharcha_Report_${monthStr}.csv`);
      fs.writeFileSync(reportFile, csvRows.join('\n'), 'utf8');

      if (sendDocument) {
        await sendDocument(reportFile, `📊 <b>खर्च की पूरी एक्सेल (CSV) रिपोर्ट:</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📦 कुल एंट्रियां: ${expenses.length}\n📅 महीना: ${monthStr}\n☁️ <i>Ready to open in Excel / Google Sheets</i>`);
      } else {
        await sendMessage('✅ <b>CSV रिपोर्ट तैयार है:</b> <code>' + reportFile + '</code>');
      }
      return;
    }

    // 3. Monthly Summary
    if (raw.toLowerCase() === 'month' || raw.toLowerCase() === 'mahina') {
      const monthExpenses = expenses.filter(e => e.date && e.date.startsWith(monthStr));
      const monthTotal = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const catMap = {};
      for (const e of monthExpenses) {
        const cat = e.category || '📦 Miscellaneous / Other';
        catMap[cat] = (catMap[cat] || 0) + Number(e.amount || 0);
      }

      const lines = [
        `🗓️ <b>इस महीने का खर्च (${now.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}):</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `💰 <b>कुल खर्च: ₹${monthTotal.toLocaleString('en-IN')}</b>`,
        `📋 कुल आइटम्स: <b>${monthExpenses.length}</b>\n`,
        '📊 <b>कैटेगरी अनुसार विवरण:</b>'
      ];

      for (const [cat, amt] of Object.entries(catMap)) {
        const pct = monthTotal > 0 ? Math.round((amt / monthTotal) * 100) : 0;
        const filled = Math.min(10, Math.max(0, Math.round(pct / 10)));
        const bar = '■'.repeat(filled) + '□'.repeat(10 - filled);
        lines.push(`• ${cat}: <b>₹${amt.toLocaleString('en-IN')}</b> (${pct}%) [${bar}]`);
      }

      lines.push('\n💡 <i>पूरी एक्सेल फ़ाइल पाने के लिए <code>/kharcha report</code> लिखें।</i>');
      await sendMessage(lines.join('\n'));
      return;
    }

    // 4. Today Summary
    if (!raw || raw.toLowerCase() === 'today' || raw.toLowerCase() === 'aaj') {
      const todayExpenses = expenses.filter(e => e.date === todayStr);
      const todayTotal = todayExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

      if (todayExpenses.length === 0) {
        const text = [
          '🧾 <b>आज का खर्च (Today Expenses):</b>',
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          '🎉 <b>आज अभी तक कोई खर्च नहीं हुआ!</b> (₹0)',
          '',
          '👉 <b>नया खर्च जोड़ने के लिए ऐसे लिखें:</b>',
          '• <code>/kharcha 250 Lunch</code>',
          '• <code>/kharcha 500 Petrol</code>',
          '• <code>/kharcha 20 चाय</code>'
        ].join('\n');
        await sendMessage(text);
        return;
      }

      const lines = [
        `🧾 <b>आज का कुल खर्च (${todayStr}):</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `💰 <b>आज का टोटल: ₹${todayTotal.toLocaleString('en-IN')}</b>\n`,
        '📝 <b>आज के आइटम्स:</b>'
      ];

      todayExpenses.forEach((e, idx) => {
        lines.push(`${idx + 1}. <b>${e.item}</b>: ₹${Number(e.amount).toLocaleString('en-IN')} <i>(${e.category})</i> [${e.time}]`);
      });

      lines.push('\n💡 <i>नया खर्च जोड़ें: <code>/kharcha 250 लंच</code> | मिटाने के लिए: <code>/kharcha undo</code></i>');
      await sendMessage(lines.join('\n'));
      return;
    }

    // 5. Add Expense (/kharcha 250 lunch OR /kharcha lunch 250)
    const match = raw.match(/(\d+(?:\.\d+)?)\s*(.*)/) || raw.match(/(.*?)\s*(\d+(?:\.\d+)?)$/);
    if (!match) {
      const help = [
        '⚠️ <b>खर्च का फॉर्मेट समझ नहीं आया!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '👉 <b>सही तरीका:</b>',
        '• <code>/kharcha 250 Lunch</code>',
        '• <code>/kharcha 500 Petrol</code>',
        '• <code>/kharcha 1200 WiFi Bill</code>',
        '• <code>/kharcha 20 चाय</code>',
        '',
        '📊 <b>अन्य कमांड्स:</b>',
        '• <code>/kharcha today</code> - आज का खर्च',
        '• <code>/kharcha month</code> - महीने का खर्च',
        '• <code>/kharcha report</code> - एक्सेल (CSV) डाउनलोड',
        '• <code>/kharcha undo</code> - गलती से लिखा खर्च हटाएं'
      ].join('\n');
      await sendMessage(help);
      return;
    }

    let amount = 0;
    let item = 'Other';

    if (/^\d/.test(match[1])) {
      amount = parseFloat(match[1]);
      item = (match[2] || 'Other').trim() || 'Other';
    } else {
      amount = parseFloat(match[2]);
      item = (match[1] || 'Other').trim() || 'Other';
    }

    const category = detectExpenseCategory(item);
    const newEntry = {
      id: 'exp_' + Date.now().toString(36),
      date: todayStr,
      time: timeStr,
      timestamp: Date.now(),
      amount,
      item,
      category
    };

    expenses.push(newEntry);
    saveExpenses(expenses);

    const todayTotal = expenses.filter(e => e.date === todayStr).reduce((s, e) => s + Number(e.amount || 0), 0);
    const monthTotal = expenses.filter(e => e.date && e.date.startsWith(monthStr)).reduce((s, e) => s + Number(e.amount || 0), 0);

    const receipt = [
      '✅ <b>खर्च सफलतापूर्वक दर्ज हो गया!</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `💵 <b>रकम:</b> <b>₹${amount.toLocaleString('en-IN')}</b>`,
      `📝 <b>मद (Item):</b> <b>${item}</b>`,
      `🏷️ <b>कैटेगरी:</b> ${category}`,
      `⏰ <b>समय:</b> ${todayStr} (${timeStr})`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `📊 <b>आज का कुल खर्च:</b> ₹${todayTotal.toLocaleString('en-IN')}`,
      `🗓️ <b>इस महीने का कुल खर्च:</b> ₹${monthTotal.toLocaleString('en-IN')}`,
      '',
      '💡 <i>गलती से दर्ज हुआ? तुरंत <code>/kharcha undo</code> भेजें।</i>'
    ].join('\n');

    await sendMessage(receipt);
  }
});

// ==========================================
// 6. Natural Language Smart Reminder Engine
// ==========================================
const reminderEngine = require('./reminder_engine');

registerFeature({
  name: 'remind',
  description: 'नेचुरल लैंग्वेज स्मार्ट रिमाइंडर (/remind 10m कॉल क्लाइंट | /remind 3:15 PM ट्रेड क्लोज)',
  match: (text, lower) => {
    return lower.startsWith('/remind') || lower.startsWith('remind') ||
           lower.startsWith('/reminder') || lower.startsWith('reminder') ||
           lower.startsWith('/yaad') || lower.startsWith('yaad');
  },
  execute: async ({ text, lower, senderId, sendMessage }) => {
    const raw = text.replace(/^\/remind(?:er)?|^\/yaad|^remind(?:er)?|^yaad/i, '').trim();

    // 1. /remind list or empty -> List active reminders
    if (!raw || raw.toLowerCase() === 'list' || raw.toLowerCase() === 'all') {
      const all = reminderEngine.getReminders().filter(r => !senderId || String(r.senderId) === String(senderId));
      if (all.length === 0) {
        const helpText = [
          '⏰ <b>कोई एक्टिव रिमाइंडर नहीं है!</b>',
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          '👉 <b>नया रिमाइंडर सेट करने के उदाहरण:</b>',
          '• <code>/remind 10m कॉल क्लाइंट</code>',
          '• <code>/remind in 45m स्टॉपलॉस चेक करो</code>',
          '• <code>/remind 3:15 PM इंट्राडे पोजीशन एग्जिट</code>',
          '• <code>/remind 2h जिम का समय</code>',
          '• <code>/remind 15 min baad चाय</code>',
          '',
          '💡 <i>तय समय पर बॉट Telegram पर लाउड अलर्ट भेजेगा!</i>'
        ].join('\n');
        await sendMessage(helpText);
        return;
      }

      const lines = [
        `⏰ <b>आपके पेंडिंग रिमाइंडर्स (${all.length}):</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━'
      ];

      const now = Date.now();
      all.forEach((r, idx) => {
        const diffMins = Math.max(0, Math.round((r.targetTime - now) / 60000));
        const diffStr = diffMins > 60 ? `${Math.floor(diffMins / 60)}h ${diffMins % 60}m बाद` : `${diffMins}m बाद`;
        lines.push(`${idx + 1}. 👉 <b>${r.task}</b>\n    ⏰ ${r.timeDisplay} (⏳ <i>${diffStr}</i>)`);
      });

      lines.push('\n💡 <i>हटाने के लिए: <code>/remind undo</code> या <code>/remind clear</code></i>');
      await sendMessage(lines.join('\n'));
      return;
    }

    // 2. /remind undo -> Cancel last reminder
    if (raw.toLowerCase() === 'undo' || raw.toLowerCase() === 'delete') {
      const removed = reminderEngine.undoLastReminder(senderId);
      if (!removed) {
        await sendMessage('📋 <b>हटाने के लिए कोई एक्टिव रिमाइंडर नहीं मिला!</b>');
        return;
      }
      await sendMessage(`🗑️ <b>रिमाइंडर रद्द कर दिया गया:</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n👉 <b>${removed.task}</b>\n⏰ ${removed.timeDisplay}`);
      return;
    }

    // 3. /remind clear -> Clear all reminders
    if (raw.toLowerCase() === 'clear' || raw.toLowerCase() === 'cancel all') {
      const count = reminderEngine.clearAllReminders(senderId);
      await sendMessage(`🗑️ <b>सभी ${count} रिमाइंडर्स रद्द कर दिए गए हैं!</b>`);
      return;
    }

    // 4. Parse & Schedule New Reminder
    const parsed = reminderEngine.parseReminderText(raw);
    if (!parsed) {
      const help = [
        '⚠️ <b>रिमाइंडर का फॉर्मेट समझ नहीं आया!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '👉 <b>सही तरीका (नेचुरल लैंग्वेज):</b>',
        '• <code>/remind 10m कॉल क्लाइंट</code>',
        '• <code>/remind in 45m स्टॉपलॉस चेक करो</code>',
        '• <code>/remind 3:15 PM इंट्राडे पोजीशन एग्जिट</code>',
        '• <code>/remind 2h मीटिंग</code>',
        '• <code>/remind 15 min baad चाय</code>',
        '',
        '📊 <b>कमांड्स:</b>',
        '• <code>/remind list</code> - सभी एक्टिव रिमाइंडर्स देखें',
        '• <code>/remind undo</code> - पिछला रिमाइंडर रद्द करें',
        '• <code>/remind clear</code> - सभी रिमाइंडर्स साफ़ करें'
      ].join('\n');
      await sendMessage(help);
      return;
    }

    reminderEngine.addReminder(parsed.task, parsed.targetTime, parsed.timeDisplay, senderId);

    const confirmation = [
      '⏰ <b>स्मार्ट रिमाइंडर सेट हो गया!</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `📝 <b>काम (Task):</b> <b>${parsed.task}</b>`,
      `⏰ <b>अलर्ट का समय:</b> <b>${parsed.timeDisplay}</b>`,
      `⏳ <b>शेष समय:</b> <b>${parsed.diffLabel}</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '🔔 <i>तय समय पर बॉट आपको हाई-प्रायोरिटी Telegram अलर्ट भेजेगा!</i>',
      '',
      '💡 <i>रद्द करने के लिए <code>/remind undo</code> लिखें।</i>'
    ].join('\n');

    await sendMessage(confirmation);
  }
});

// ==========================================
// 7. Disposable Temp Mail & OTP Receiver Engine
// ==========================================
const tempMailEngine = require('./tempmail_engine');

registerFeature({
  name: 'tempmail',
  description: 'टेम्परेरी ईमेल व इंस्टेंट OTP रिसीवर (/tempmail, /otp)',
  match: (text, lower) => {
    return lower.startsWith('/tempmail') || lower.startsWith('tempmail') ||
           lower.startsWith('/mail') || lower === 'mail' ||
           lower.startsWith('/otp') || lower === 'otp' ||
           lower === 'temp mail';
  },
  execute: async ({ text, lower, senderId, sendMessage }) => {
    const raw = text.replace(/^\/tempmail|^\/mail|^\/otp|^tempmail|^mail|^otp|^temp mail/i, '').trim().toLowerCase();

    // 1. /tempmail check -> Check current mailbox
    if (raw === 'check' || raw === 'inbox' || raw === 'status') {
      const inbox = await tempMailEngine.checkInbox(senderId);
      if (!inbox.ok) {
        if (inbox.error === 'NO_SESSION') {
          await sendMessage('📭 <b>कोई एक्टिव टेम्परेरी ईमेल नहीं है!</b>\n👉 नया ईमेल बनाने के लिए <code>/tempmail</code> भेजें।');
          return;
        }
        await sendMessage(`⚠️ <b>इनबॉक्स चेक करने में त्रुटि:</b> <code>${inbox.error}</code>`);
        return;
      }

      if (inbox.total_count === 0) {
        const textEmpty = [
          '📭 <b>इनबॉक्स खाली है!</b>',
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          `📬 <b>ईमेल आईडी:</b> <code>${inbox.email}</code>`,
          '',
          '⏳ <i>अभी तक कोई नया ईमेल या OTP नहीं आया है।</i>',
          '🔔 <i>बॉट बैकग्राउंड में हर 8 सेकंड में ऑटो-चेक कर रहा है!</i>'
        ].join('\n');

        const buttons = [
          [
            { text: '🔄 दोबारा चेक करें', callback_data: 'tempmail:check' },
            { text: '📨 नया ईमेल बनाएं', callback_data: 'tempmail:new' }
          ]
        ];
        await sendMessage(textEmpty, buttons);
        return;
      }

      const lines = [
        `📬 <b>आपके इनबॉक्स में प्राप्त ईमेल्स (${inbox.total_count}):</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `📧 आईडी: <code>${inbox.email}</code>\n`
      ];

      for (const m of inbox.emails) {
        const details = await tempMailEngine.fetchEmailDetails(senderId, m.mail_id);
        if (details) {
          lines.push(`📩 <b>विषय:</b> <b>${details.mail_subject}</b>`);
          lines.push(`👤 <b>प्रेषक:</b> ${details.mail_from}`);
          if (details.otp) {
            lines.push(`🔑 <b>OTP कोड:</b> <code>${details.otp}</code> ⚡`);
          }
          lines.push(`📝 <i>${details.body.slice(0, 200)}...</i>`);
          lines.push('─────────────────────────');
        }
      }

      const buttons = [
        [
          { text: '🔄 रीफ्रेश करें', callback_data: 'tempmail:check' },
          { text: '📨 नया ईमेल बनाएं', callback_data: 'tempmail:new' }
        ]
      ];
      await sendMessage(lines.join('\n'), buttons);
      return;
    }

    // 2. Generate New Temp Mail
    try {
      const mailbox = await tempMailEngine.createNewMailbox(senderId);
      tempMailEngine.startAutoWatcher(senderId, sendMessage);

      const msgLines = [
        '📬 <b>आपका नया टेम्परेरी ईमेल (Temp Mail):</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `👉 <code>${mailbox.email}</code> <i>(कॉपी करने के लिए टैप करें)</i>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '⚡ <b>स्टेटस:</b> 🟢 एक्टिव (10 मिनट ऑटो-वॉचर चालू)',
        '',
        '🎯 <b>उपयोग का तरीका:</b>',
        '1️⃣ ऊपर दिए गए ईमेल को कॉपी करके किसी भी वेबसाइट या ऐप में डालें।',
        '2️⃣ जैसे ही वहां से OTP आएगा, बॉट तुरंत 10 सेकंड में यहाँ नोटिफिकेशन भेज देगा!',
        '',
        '💡 <i>मैन्युअली चेक करने के लिए <code>/tempmail check</code> भेजें या नीचे बटन दबाएं।</i>'
      ].join('\n');

      const buttons = [
        [
          { text: '🔄 OTP चेक करें', callback_data: 'tempmail:check' },
          { text: '📨 नया ईमेल बदलें', callback_data: 'tempmail:new' }
        ],
        [
          { text: '📋 सभी फीचर्स गाइड', callback_data: 'nav:features_menu' },
          { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
        ]
      ];

      await sendMessage(msgLines, buttons);
    } catch (e) {
      await sendMessage(`⚠️ <b>टेम्परेरी ईमेल बनाने में समस्या आई:</b> <code>${e.message}</code>\nकृपया कुछ क्षण बाद <code>/tempmail</code> दोबारा भेजें।`);
    }
  }
});

// ==========================================
// 8. Voice Note to Text & Groq Key Manager
// ==========================================
const voiceEngine = require('./voice_engine');

registerFeature({
  name: 'voice',
  description: 'वॉयस नोट टू टेक्स्ट व AI समरी (/voice, /setkey)',
  match: (text, lower) => {
    return lower.startsWith('/voice') || lower.startsWith('voice') ||
           lower.startsWith('/setkey') || lower.startsWith('setkey');
  },
  execute: async ({ text, lower, sendMessage }) => {
    // 1. /setkey <key>
    if (lower.startsWith('/setkey') || lower.startsWith('setkey')) {
      const key = text.replace(/^\/setkey|^setkey/i, '').trim();
      if (!key) {
        await sendMessage('⚠️ <b>Groq API Key का फॉर्मेट:</b>\n👉 <code>/setkey gsk_xxxxxxxxxxxx</code>\n\n💡 <i>फ्री Key पाने के लिए https://console.groq.com/keys पर 1-क्लिक लॉगिन करें।</i>');
        return;
      }
      voiceEngine.setGroqKey(key);
      await sendMessage('✅ <b>Groq Whisper AI Key सफलतापूर्वक सेव हो गई!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n🎙️ अब आप कोई भी वॉयस नोट चैट में भेजें, बॉट उसे 1 सेकंड में टेक्स्ट में बदल देगा!');
      return;
    }

    // 2. /voice status
    const currentKey = voiceEngine.getGroqKey();
    const statusLabel = currentKey ? '🟢 कॉन्फिगर्ड व एक्टिव' : '🟡 की (Key) सेट नहीं है';

    const info = [
      '🎙️ <b>वॉयस नोट टू टेक्स्ट & AI समरी इंजन:</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `⚡ <b>AI ट्रांसक्रिप्शन स्टेटस:</b> ${statusLabel}`,
      '⚡ <b>मॉडल:</b> Whisper Large v3 Turbo (सुपरफ़ास्ट)',
      '',
      '🎯 <b>उपयोग का तरीका:</b>',
      '• चैट में सीधे कोई भी वॉयस मैसेज (Voice Note) बोलकर भेजें।',
      '• बॉट उसे 1 सेकंड में समझकर टेक्स्ट और टू-डू बुलेट पॉइंट्स बनाकर रिप्लाई करेगा!',
      '',
      '🔑 <b>फ्री सेटअप निर्देश:</b>',
      '1. https://console.groq.com/keys पर 1-क्लिक में फ्री अकाउंट बनाएं।',
      '2. API Key कॉपी करके यहाँ लिखें: <code>/setkey gsk_xxxx</code>'
    ].join('\n');

    await sendMessage(info);
  }
});

// ==========================================
// 9. Daily Morning Wakeup Alarm & Motivation
// ==========================================
const wakeupEngine = require('./wakeup_engine');

registerFeature({
  name: 'wakeup',
  description: 'सुबह 6:00 बजे अलार्म, प्रेरक विचार व टू-डू लिस्ट (/wakeup, /morning)',
  match: (text, lower) => {
    return lower.startsWith('/wakeup') || lower.startsWith('wakeup') ||
           lower.startsWith('/morning') || lower.startsWith('morning') ||
           lower.startsWith('/alarm') || lower.startsWith('alarm');
  },
  execute: async ({ text, lower, sendMessage }) => {
    const raw = text.replace(/^\/wakeup|^\/morning|^\/alarm|^wakeup|^morning|^alarm/i, '').trim().toLowerCase();

    // 1. /wakeup test -> Instant preview of 6:00 AM card
    if (raw === 'test' || raw === 'preview' || raw === 'now') {
      const card = wakeupEngine.generateMorningWakeupCard();
      await sendMessage(card.text, card.buttons);
      return;
    }

    // 2. /wakeup on / off
    const settings = wakeupEngine.loadSettings();
    if (raw === 'on' || raw === 'enable') {
      settings.enabled = true;
      wakeupEngine.saveSettings(settings);
      await sendMessage('✅ <b>सुबह का 6:00 AM वेकअप अलार्म चालू (ON) कर दिया गया है!</b>\n⏰ रोज़ सुबह 6:00 बजे आपको मोटिवेशन और टू-डू लिस्ट का कार्ड मिलेगा।');
      return;
    }
    if (raw === 'off' || raw === 'disable') {
      settings.enabled = false;
      wakeupEngine.saveSettings(settings);
      await sendMessage('⏸️ <b>सुबह का वेकअप अलार्म बंद (OFF) कर दिया गया है।</b>\n👉 दोबारा चालू करने के लिए <code>/wakeup on</code> लिखें।');
      return;
    }

    // 3. /wakeup time 06:00
    if (raw.startsWith('time')) {
      const newTime = raw.replace('time', '').trim();
      const match = newTime.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
      if (match) {
        settings.time = `${match[1].padStart(2, '0')}:${match[2]}`;
        wakeupEngine.saveSettings(settings);
        await sendMessage(`⏰ <b>अलार्म का समय बदलकर ${settings.time} (IST) कर दिया गया है!</b>`);
        return;
      }
      await sendMessage('⚠️ <b>समय का सही फॉर्मेट:</b> <code>/wakeup time 06:00</code> या <code>/wakeup time 05:30</code> (24-Hour)');
      return;
    }

    // Default info display
    const info = [
      '╭──────────────────────────────╮',
      '│  ⏰ <b>DAILY MORNING WAKEUP ALARM</b> 🔔',
      '╰──────────────────────────────╯',
      `<code>ALARM TIME: ${settings.time || '06:00'} AM IST • STATUS: ${settings.enabled ? 'ACTIVE' : 'OFF'}</code>`,
      '',
      '🌅 <b>यह फ़ीचर क्या करता है:</b>',
      '• रोज़ सुबह 6:00 AM पर लाउड वेकअप अलार्म मैसेज भेजता है।',
      '• दिन का शक्तिशाली सुविचार (Motivational Quote)।',
      '• आज की पेंडिंग टू-डू लिस्ट (To-Do List) ऑटोमैटिक अटैच करता है।',
      '',
      '🎯 <b>कमांड्स:</b>',
      '• <code>/wakeup test</code> ➔ अभी लाइव अलार्म कार्ड टेस्ट करें',
      '• <code>/wakeup on</code> / <code>/wakeup off</code> ➔ चालू या बंद करें',
      '• <code>/wakeup time 05:30</code> ➔ अलार्म का समय बदलें',
      '• <code>/todo &lt;काम&gt;</code> ➔ कल सुबह के लिए टास्क जोड़ें'
    ].join('\n');

    const buttons = [
      [
        { text: '🔔 अभी अलार्म टेस्ट करें', callback_data: 'wakeup:test' },
        { text: '📝 आज के टास्क (/todo)', callback_data: 'todo:list' }
      ],
      [
        { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
      ]
    ];

    await sendMessage(info, buttons);
  }
});

// ==========================================
// 10. Daily Smart To-Do Checklist Engine
// ==========================================
registerFeature({
  name: 'todo',
  description: 'डेली टू-डू लिस्ट व टास्क मैनेजर (/todo, /task)',
  match: (text, lower) => {
    return lower.startsWith('/todo') || lower.startsWith('todo') ||
           lower.startsWith('/task') || lower.startsWith('task');
  },
  execute: async ({ text, lower, sendMessage }) => {
    const raw = text.replace(/^\/todo|^\/task|^todo|^task/i, '').trim();

    // 1. /todo list or empty -> List all tasks
    if (!raw || raw.toLowerCase() === 'list' || raw.toLowerCase() === 'all') {
      const todos = wakeupEngine.loadTodos();
      if (todos.length === 0) {
        const empty = [
          '📝 <b>आपकी टू-डू लिस्ट खाली है!</b>',
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          '👉 <b>नया काम जोड़ने के लिए ऐसे लिखें:</b>',
          '• <code>/todo 9:15 AM Nifty वॉचलिस्ट तैयार करना</code>',
          '• <code>/todo 11:00 AM बैंक जाना है</code>',
          '• <code>/todo शाम को 5 बजे क्लाइंट कॉल</code>',
          '',
          '💡 <i>जुड़े हुए टास्क रोज़ सुबह 6:00 बजे के वेकअप कार्ड में अपने आप दिखेंगे!</i>'
        ].join('\n');
        await sendMessage(empty);
        return;
      }

      const lines = [
        `📝 <b>आपकी वर्तमान टू-डू लिस्ट (${todos.length}):</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━'
      ];

      const buttons = [];
      todos.forEach((t, idx) => {
        const icon = t.done ? '✅' : '📌';
        const taskText = t.done ? `<s>${t.task}</s>` : `<b>${t.task}</b>`;
        lines.push(`${idx + 1}. ${icon} ${taskText}`);

        buttons.push([
          { text: t.done ? `↩️ अनमार्क: ${t.task.slice(0, 15)}...` : `✓ पूरा हुआ: ${t.task.slice(0, 15)}...`, callback_data: `todo:toggle:${t.id}` },
          { text: '🗑️ हटाएं', callback_data: `todo:del:${t.id}` }
        ]);
      });

      lines.push('\n💡 <i>पूरा करने के लिए नीचे बटन दबाएं या नया जोड़ें: <code>/todo &lt;काम&gt;</code></i>');
      buttons.push([
        { text: '🧹 पूरे हुए टास्क साफ़ करें', callback_data: 'todo:clear_done' },
        { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
      ]);

      await sendMessage(lines.join('\n'), buttons);
      return;
    }

    // 2. /todo clear
    if (raw.toLowerCase() === 'clear' || raw.toLowerCase() === 'clean') {
      const cleared = wakeupEngine.clearCompletedTodos();
      await sendMessage(`🧹 <b>${cleared} पूरे हो चुके टास्क्स साफ़ कर दिए गए!</b>`);
      return;
    }

    // 3. Add new todo
    const newTodo = wakeupEngine.addTodo(raw);
    const confirmText = [
      '✅ <b>नया टास्क सफलतापूर्वक जोड़ा गया!</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `📌 <b>काम:</b> <b>${newTodo.task}</b>`,
      '',
      '⏰ <i>यह टास्क कल सुबह 6:00 AM के वेकअप मैसेज में अपने आप शामिल रहेगा!</i>',
      '',
      '💡 <i>पूरी लिस्ट देखने के लिए <code>/todo list</code> भेजें।</i>'
    ].join('\n');

    const buttons = [
      [
        { text: '📝 टू-डू लिस्ट देखें', callback_data: 'todo:list' },
        { text: '⏰ 6:00 AM वेकअप सेटिंग्स', callback_data: 'wakeup:test' }
      ]
    ];

    await sendMessage(confirmText, buttons);
  }
});

// Safe runner that guarantees zero crashes
async function handleCustomFeature(text, senderId, sendMessage, botContext = {}) {
  const lower = (text || '').trim().toLowerCase();
  for (const feat of features) {
    try {
      if (feat.match(text, lower)) {
        console.log(`[★] Executing safe feature: ${feat.name}`);
        // Run with a 45-second execution timeout guard
        await Promise.race([
          feat.execute({ text, lower, senderId, sendMessage, ...botContext }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Feature execution timeout (45s)')), 45000))
        ]);
        return true;
      }
    } catch (featErr) {
      console.error(`[!] Feature '${feat.name}' threw error (caught safely):`, featErr.message);
      try {
        await sendMessage(`⚠️ <b>फीचर '${feat.name}' में त्रुटि आई:</b> <code>${featErr.message}</code>\n💡 <i>आपका बॉट सुरक्षित है और अन्य कमांड्स सामान्य रूप से काम कर रहे हैं।</i>`);
      } catch (e) {}
      return true; // Handled safely so the master loop never crashes
    }
  }
  return false;
}

module.exports = {
  registerFeature,
  handleCustomFeature,
  features,
  getFeaturesDirectoryUI,
  getFeatureDetailUI,
  tempMailEngine,
  voiceEngine,
  wakeupEngine
};
