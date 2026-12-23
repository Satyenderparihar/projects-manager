const fs = require('fs');
const path = require('path');

const REMINDERS_FILE = path.join(__dirname, 'reminders.json');

function getReminders() {
  if (!fs.existsSync(REMINDERS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function saveReminders(list) {
  fs.writeFileSync(REMINDERS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

// Convert IST time string to Date object
function getNowIST() {
  const s = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  return new Date(s);
}

// Parse natural language input for time and task
function parseReminderText(rawText) {
  if (!rawText || !rawText.trim()) return null;
  const str = rawText.trim();
  const now = new Date();

  // Pattern 1: Relative time (e.g., "10m call client", "in 45m stoploss", "2h meeting", "30s test", "15 min baad chai")
  const relMatch = str.match(/^(?:in\s+)?(\d+)\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours|d|day|days|ghanta|ghante)\s*(?:baad|me)?\s+(.+)$/i);
  if (relMatch) {
    const num = parseInt(relMatch[1], 10);
    const unit = relMatch[2].toLowerCase();
    const task = relMatch[3].trim();

    let ms = 0;
    let unitLabel = '';

    if (unit.startsWith('s')) {
      ms = num * 1000;
      unitLabel = `${num} सेकंड`;
    } else if (unit.startsWith('m') && !unit.startsWith('me')) {
      ms = num * 60 * 1000;
      unitLabel = `${num} मिनट`;
    } else if (unit.startsWith('h') || unit.startsWith('ghanta') || unit.startsWith('ghante')) {
      ms = num * 3600 * 1000;
      unitLabel = `${num} घंटे`;
    } else if (unit.startsWith('d')) {
      ms = num * 86400 * 1000;
      unitLabel = `${num} दिन`;
    }

    if (ms > 0 && task) {
      const targetTime = Date.now() + ms;
      const targetDate = new Date(targetTime);
      const timeDisplay = targetDate.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) +
        ` (${targetDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })})`;

      return {
        task,
        targetTime,
        timeDisplay,
        diffLabel: unitLabel + ' बाद'
      };
    }
  }

  // Pattern 2: Clock time (e.g. "3:15 PM intraday exit", "9:30 AM pre-market", "15:30 close trades", "3:15 pe call")
  const clockMatch = str.match(/^(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:pe|ko|baje)?\s+(.+)$/i);
  if (clockMatch) {
    let hours = parseInt(clockMatch[1], 10);
    const minutes = clockMatch[2] ? parseInt(clockMatch[2], 10) : 0;
    const ampm = clockMatch[3] ? clockMatch[3].toLowerCase() : null;
    const task = clockMatch[4].trim();

    if (ampm === 'pm' && hours < 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;

    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59 && task) {
      // Build target date in IST
      const nowIST = getNowIST();
      const targetIST = new Date(nowIST);
      targetIST.setHours(hours, minutes, 0, 0);

      // If already passed today, set for tomorrow
      if (targetIST.getTime() <= nowIST.getTime()) {
        targetIST.setDate(targetIST.getDate() + 1);
      }

      const diffMs = targetIST.getTime() - nowIST.getTime();
      const targetTime = Date.now() + diffMs;
      const diffMins = Math.round(diffMs / 60000);
      const diffLabel = diffMins > 60 ? `${Math.floor(diffMins / 60)} घंटे ${diffMins % 60} मिनट बाद` : `${diffMins} मिनट बाद`;

      const targetDate = new Date(targetTime);
      const timeDisplay = targetDate.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) +
        ` (${targetDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })})`;

      return {
        task,
        targetTime,
        timeDisplay,
        diffLabel
      };
    }
  }

  return null;
}

// Add a reminder
function addReminder(task, targetTime, timeDisplay, senderId) {
  const reminders = getReminders();
  const newRem = {
    id: 'rem_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    task,
    targetTime,
    timeDisplay,
    senderId,
    createdAt: Date.now()
  };
  reminders.push(newRem);
  saveReminders(reminders);
  return newRem;
}

// Cancel last reminder
function undoLastReminder(senderId) {
  const reminders = getReminders();
  const idx = reminders.slice().reverse().findIndex(r => !senderId || String(r.senderId) === String(senderId));
  if (idx === -1) return null;
  const actualIdx = reminders.length - 1 - idx;
  const removed = reminders.splice(actualIdx, 1)[0];
  saveReminders(reminders);
  return removed;
}

// Clear all reminders
function clearAllReminders(senderId) {
  const reminders = getReminders();
  const kept = reminders.filter(r => senderId && String(r.senderId) !== String(senderId));
  saveReminders(kept);
  return reminders.length - kept.length;
}

// Active ticking worker
let tickInterval = null;

function startReminderTick(sendMessageFn) {
  if (tickInterval) return;
  tickInterval = setInterval(async () => {
    try {
      const reminders = getReminders();
      if (reminders.length === 0) return;

      const now = Date.now();
      const pending = [];
      const triggered = [];

      for (const r of reminders) {
        if (now >= r.targetTime) {
          triggered.push(r);
        } else {
          pending.push(r);
        }
      }

      if (triggered.length > 0) {
        saveReminders(pending);

        for (const rem of triggered) {
          console.log(`[⏰] Triggering reminder: "${rem.task}" for ${rem.senderId}`);
          const wasDelayed = (now - rem.targetTime) > 180000; // >3 min delayed (phone was off)

          const alertText = [
            '🚨 <b>स्मार्ट रिमाइंडर अलर्ट! (Ding Ding!)</b>',
            '━━━━━━━━━━━━━━━━━━━━━━━━━',
            `⏰ <b>समय:</b> <b>${rem.timeDisplay}</b>`,
            wasDelayed ? '⚠️ <i>(फोन ऑफ होने के कारण रीबूट पर डिलीवर हुआ)</i>' : '',
            '',
            '📝 <b>याद दिलाना था:</b>',
            `👉 <b>${rem.task}</b>`,
            '━━━━━━━━━━━━━━━━━━━━━━━━━',
            '✅ <i>Master Natural Reminder द्वारा डिलीवर किया गया।</i>'
          ].filter(Boolean).join('\n');

          if (sendMessageFn) {
            await sendMessageFn(alertText, null, 3, rem.senderId);
          }
        }
      }
    } catch (e) {
      console.error('[!] Reminder tick error:', e.message);
    }
  }, 10000);
}

module.exports = {
  getReminders,
  parseReminderText,
  addReminder,
  undoLastReminder,
  clearAllReminders,
  startReminderTick
};
