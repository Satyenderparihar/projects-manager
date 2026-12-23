const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, 'wakeup_settings.json');
const TODOS_FILE = path.join(__dirname, 'todos.json');

const MORNING_QUOTES = [
  'नया दिन, नई शुरुआत! अपने लक्ष्यों पर अडिग रहें, अनुशासन ही सफलता की सबसे बड़ी कुंजी है। 🚀',
  'बाज़ार हो या ज़िंदगी — धैर्य (Patience) और अनुशासन (Discipline) से ही बड़ी जीत मिलती है। 📈',
  'उठो, जागो और तब तक मत रुको जब तक लक्ष्य हासिल न हो जाए। आज का दिन आपका है! ☀️',
  'कल की गलतियों से सीखें, आज की योजना पर अडिग रहकर काम करें। Have a winning day! 🎯',
  'सफलता उन्हीं को मिलती है जो सुबह जल्दी जागकर अपनी योजनाओं पर काम शुरू करते हैं। 🏆',
  'मन शांत, दिमाग एकाग्र और रिस्क मैनेजमेंट मजबूत — यही एक सफल ट्रेडर की पहचान है। 💡'
];

function loadSettings() {
  if (!fs.existsSync(SETTINGS_FILE)) {
    const def = { enabled: true, time: '06:00', last_triggered_date: '' };
    try { fs.writeFileSync(SETTINGS_FILE, JSON.stringify(def, null, 2), 'utf8'); } catch (e) {}
    return def;
  }
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  } catch (e) {
    return { enabled: true, time: '06:00', last_triggered_date: '' };
  }
}

function saveSettings(settings) {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  } catch (e) {
    console.error('[!] Failed to save wakeup settings:', e.message);
  }
}

function loadTodos() {
  if (!fs.existsSync(TODOS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function saveTodos(todos) {
  try {
    fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2), 'utf8');
  } catch (e) {
    console.error('[!] Failed to save todos:', e.message);
  }
}

function addTodo(task) {
  const todos = loadTodos();
  const newTodo = {
    id: 'td_' + Date.now().toString(36),
    task: (task || '').trim(),
    done: false,
    created_at: Date.now()
  };
  todos.push(newTodo);
  saveTodos(todos);
  return newTodo;
}

function toggleTodo(id) {
  const todos = loadTodos();
  const item = todos.find(t => t.id === id);
  if (item) {
    item.done = !item.done;
    saveTodos(todos);
    return item;
  }
  return null;
}

function deleteTodo(id) {
  let todos = loadTodos();
  const initialLen = todos.length;
  todos = todos.filter(t => t.id !== id);
  if (todos.length !== initialLen) {
    saveTodos(todos);
    return true;
  }
  return false;
}

function clearCompletedTodos() {
  let todos = loadTodos();
  const pending = todos.filter(t => !t.done);
  saveTodos(pending);
  return todos.length - pending.length;
}

function getRandomQuote() {
  const idx = Math.floor(Math.random() * MORNING_QUOTES.length);
  return MORNING_QUOTES[idx];
}

function generateMorningWakeupCard() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('hi-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit'
  });

  const quote = getRandomQuote();
  const todos = loadTodos().filter(t => !t.done);

  let todoSection = '';
  if (todos.length === 0) {
    todoSection = '• <i>आज की टू-डू लिस्ट खाली है। नया टास्क जोड़ने के लिए <code>/todo &lt;काम&gt;</code> लिखें।</i>';
  } else {
    todoSection = todos.map((t, idx) => `${idx + 1}. 📌 <b>${t.task}</b>`).join('\n');
  }

  const lines = [
    '╭──────────────────────────────╮',
    '│  ⏰ <b>DAILY MORNING WAKEUP ALARM</b> 🔔',
    '╰──────────────────────────────╯',
    `<code>TIME: ${timeStr} IST • ALARM: 06:00 AM ACTIVE</code>`,
    '',
    '🌅 <b>सुप्रभात (Good Morning), सत्येंद्र जी!</b> ☀️',
    `📅 <b>आज का दिन:</b> ${dateStr}`,
    '',
    '✨ <b>आज का प्रेरक सुविचार (Daily Motivation):</b>',
    `<i>"${quote}"</i>`,
    '',
    '📝 <b>आज की टू-डू लिस्ट (Today\'s Pending Tasks):</b>',
    todoSection,
    '',
    '💡 <b>आज के मॉर्निंग नियम:</b>',
    '• दिन की शुरुआत 1 गिलास ताज़ा पानी से करें 💧',
    '• अपने टॉप 3 सबसे ज़रूरी कामों को प्राथमिकता दें 🎯',
    '• बाज़ार में केवल अपने अनुशासन और रूल्स पर चलें 📈',
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '👇 <i>नीचे बटन दबाकर वेकअप कन्फर्म करें या टास्क देखें:</i>'
  ];

  const buttons = [
    [
      { text: '☀️ मैं जाग गया (I\'m Awake!)', callback_data: 'wakeup:awake' },
      { text: '📝 आज के टास्क (/todo)', callback_data: 'todo:list' }
    ],
    [
      { text: '📋 सभी 10 फीचर्स मेनू', callback_data: 'nav:features_menu' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]
  ];

  return { text: lines.join('\n'), buttons };
}

function startWakeupChecker(sendMessage, getChatId) {
  setInterval(async () => {
    try {
      const settings = loadSettings();
      if (!settings.enabled) return;

      const now = new Date();
      const currentMinute = now.toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }); // e.g. "06:00"

      const todayDateStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // e.g. "2026-10-29"

      const targetTime = settings.time || '06:00';

      if (currentMinute === targetTime && settings.last_triggered_date !== todayDateStr) {
        settings.last_triggered_date = todayDateStr;
        saveSettings(settings);

        console.log(`[⏰] 06:00 AM Morning Wakeup Triggered on ${todayDateStr}!`);
        const card = generateMorningWakeupCard();

        if (typeof sendMessage === 'function') {
          await sendMessage(card.text, card.buttons);
        }
      }
    } catch (e) {
      console.error('[!] Morning wakeup checker error:', e.message);
    }
  }, 20000);
}

module.exports = {
  loadSettings,
  saveSettings,
  loadTodos,
  saveTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
  clearCompletedTodos,
  generateMorningWakeupCard,
  startWakeupChecker
};
