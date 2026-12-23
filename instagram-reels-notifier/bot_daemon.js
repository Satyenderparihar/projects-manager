const fs = require('fs');
const path = require('path');
const http = require('http');
const { exec } = require('child_process');

// Lightweight HTTP Health-Check Server for 24/7 Cloud Platforms (Render, Railway, Koyeb)
const PORT = process.env.PORT || 3000;
try {
  const healthServer = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Instagram Reel Notifier Bot 24/7 is Live & Healthy on Cloud!');
  });
  healthServer.listen(PORT, () => {
    console.log(`[✓] 24/7 Cloud Web Service listening on port ${PORT}`);
  });
  healthServer.on('error', (e) => {
    // Port in use or local dev without port requirement
  });
} catch (e) {}

// Single-Instance PID Lockfile to prevent duplicate bot instances colliding
const PID_FILE = path.join(__dirname, 'daemon.pid');
try {
  if (fs.existsSync(PID_FILE)) {
    const oldPid = parseInt(fs.readFileSync(PID_FILE, 'utf8'), 10);
    if (!isNaN(oldPid) && oldPid !== process.pid) {
      try {
        process.kill(oldPid, 0);
        console.log(`[*] Terminating previous bot daemon instance (PID ${oldPid})...`);
        process.kill(oldPid, 'SIGKILL');
      } catch (e) {}
    }
  }
  fs.writeFileSync(PID_FILE, String(process.pid), 'utf8');
} catch (e) {}

process.on('exit', () => {
  try {
    if (fs.existsSync(PID_FILE) && fs.readFileSync(PID_FILE, 'utf8') === String(process.pid)) {
      fs.unlinkSync(PID_FILE);
    }
  } catch (e) {}
});

process.on('uncaughtException', (err) => {
  console.error('[!] Uncaught Exception in Daemon (recovering):', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('[!] Unhandled Rejection in Daemon (recovering):', reason);
});

const CREATORS_FILE = path.join(__dirname, 'creators.txt');
const CREATORS_CSV = path.join(__dirname, 'creators.csv');
const LAST_SEEN_FILE = path.join(__dirname, 'last_seen.json');
const CONFIG_FILE = path.join(__dirname, 'config.json');
const SETTINGS_FILE = path.join(__dirname, 'settings.json');
const NAMES_CACHE_FILE = path.join(__dirname, 'names_cache.json');
const CATEGORIES_FILE = path.join(__dirname, 'categories.json');

let TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || '';
let CHAT_ID = '762020493';
const waitingForAdd = {};
const waitingForRepoExtract = {};
const pendingDownloads = new Map();
const downloader = require('./universal_downloader');
const summarizer = require('./ai_summarizer');
const customFeatures = require('./custom_features');
const reminderEngine = require('./reminder_engine');
const wakeupEngine = require('./wakeup_engine');

function getVideoEngine() {
  const localEngine = path.join(__dirname, 'repo_engine.js');
  if (fs.existsSync(localEngine)) {
    try {
      return require(localEngine);
    } catch (e) {
      console.error('[!] Failed to load local repo_engine:', e.message);
    }
  }
  const enginePath = path.join(__dirname, '..', 'Video-Repo-Auto-Cloner', 'video_repo_engine.js');
  if (fs.existsSync(enginePath)) {
    try {
      return require(enginePath);
    } catch (e) {
      console.error('[!] Failed to load Video Engine:', e.message);
    }
  }
  return null;
}

if (fs.existsSync(CONFIG_FILE)) {
  try {
    const cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    TOKEN = cfg.telegram_bot_token || TOKEN;
    CHAT_ID = cfg.telegram_chat_id || CHAT_ID;
  } catch (e) {}
}

function getSettings() {
  const defaultSettings = { schedule: '7AM_7PM', muted: [] };
  if (!fs.existsSync(SETTINGS_FILE)) return defaultSettings;
  try {
    return { ...defaultSettings, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) };
  } catch (e) {
    return defaultSettings;
  }
}

function saveSettings(settings) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
}

function formatTime24To12(time24) {
  const parts = String(time24).split(':');
  let h = parseInt(parts[0], 10);
  const m = parts[1] || '00';
  const meridiem = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${meridiem}`;
}

function getScheduleTimes(settings) {
  if (Array.isArray(settings.times) && settings.times.length > 0) {
    return settings.times;
  }
  if (typeof settings.schedule === 'string') {
    if (settings.schedule === '7AM_7PM') return ['07:00', '19:00'];
    if (settings.schedule === '8PM') return ['20:00'];
    if (settings.schedule.includes(':')) {
      return settings.schedule.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return ['07:00', '19:00'];
}

function getScheduleDisplay(settings) {
  const times = getScheduleTimes(settings);
  if (times.length === 2 && times[0] === '07:00' && times[1] === '19:00') {
    return 'सुबह 7:00 AM & शाम 7:00 PM (Default)';
  }
  return times.map(formatTime24To12).join(' & ');
}

function parseTimesFromText(text) {
  let cleaned = text.replace(/(\d{1,2})\s*:\s*(\d{2})/g, '$1:$2');
  cleaned = cleaned.replace(/^\/time\s*|^\/schedule\s*|^time\s*|^schedule\s*/i, '').trim();

  const timeRegex = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/gi;
  const matches = [];
  let m;

  while ((m = timeRegex.exec(cleaned)) !== null) {
    let hour = parseInt(m[1], 10);
    let min = m[2] ? parseInt(m[2], 10) : 0;
    const meridiem = m[3] ? m[3].toLowerCase() : null;

    if (min < 0 || min > 59) continue;

    if (meridiem) {
      if (hour < 1 || hour > 12) continue;
      if (meridiem === 'pm' && hour !== 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;
    } else {
      if (hour < 0 || hour > 23) continue;
      if (!m[2] && !meridiem) continue;
    }

    const hStr = String(hour).padStart(2, '0');
    const mStr = String(min).padStart(2, '0');
    const time24 = `${hStr}:${mStr}`;
    if (!matches.includes(time24)) {
      matches.push(time24);
    }
  }

  return matches;
}

function updateWindowsTaskScheduler(times) {
  if (process.platform !== 'win32') return;
  try {
    if (!times || times.length === 0) return;
    const firstTime = times[0];
    const cmd = `schtasks /create /tn "InstagramReelNotifier" /tr "\\\"node.exe\\\" \\\"D:\\Antigravity - Agent\\Instagram-Reel-Notifier\\tracker.js\\\"" /sc daily /st ${firstTime} /f`;
    exec(cmd, (err) => {
      if (err) console.error('[!] schtasks error:', err.message);
      else console.log(`[✓] Windows Task Scheduler updated to ${firstTime}`);
    });
  } catch (e) {
    console.error('[!] Task scheduler update failed:', e.message);
  }
}

let lastTriggeredMinute = '';

function startScheduleChecker() {
  setInterval(async () => {
    try {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentMinute = `${hours}:${minutes}`;

      if (currentMinute === lastTriggeredMinute) return;

      const settings = getSettings();
      const scheduledTimes = getScheduleTimes(settings);

      if (scheduledTimes.includes(currentMinute)) {
        lastTriggeredMinute = currentMinute;
        console.log(`[⏰] Scheduled trigger matched at ${currentMinute}! Running tracker.js...`);
        
        await sendMessage(`⏰ <b>शेड्यूल अलर्ट (${formatTime24To12(currentMinute)}):</b> नई Reels चेक की जा रही हैं...`);
        const { exec } = require('child_process');
        exec('node tracker.js', { cwd: __dirname }, (err, stdout, stderr) => {
          if (err) console.error('[!] Scheduled tracker error:', stderr || err.message);
          else console.log('[✓] Scheduled tracker finished successfully.');
        });
      }
    } catch (e) {
      console.error('[!] Schedule checker error:', e.message);
    }
  }, 30000);
}

function getNamesCache() {
  if (!fs.existsSync(NAMES_CACHE_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(NAMES_CACHE_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function saveNamesCache(cache) {
  fs.writeFileSync(NAMES_CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

async function fetchCreatorInfo(username) {
  try {
    const res = await fetch(`https://www.instagram.com/${username}/`, {
      headers: { 'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)' },
      signal: AbortSignal.timeout(4000)
    });
    const html = await res.text();
    const titleMatch = html.match(/property="og:title"\s+content="([^"]+)"/) || html.match(/content="([^"]+)"\s+property="og:title"/);
    const descMatch = html.match(/property="og:description"\s+content="([^"]+)"/) || html.match(/content="([^"]+)"\s+property="og:description"/);

    let name = username;
    if (titleMatch) {
      let raw = titleMatch[1];
      let clean = raw.split('(@')[0].split('(&#064;')[0].replace(/&#x2022;.*/, '').replace(/•.*/, '').trim();
      if (clean && clean !== 'Instagram') {
        name = clean.split('|')[0].trim() || clean;
      }
    }
    const bio = descMatch ? descMatch[1] : '';
    return { name, bio };
  } catch (e) {
    return { name: username, bio: '' };
  }
}

async function fetchDisplayName(username) {
  const info = await fetchCreatorInfo(username);
  return info.name;
}

function detectCategory(username, name = '', bio = '') {
  const text = `${username} ${name} ${bio}`.toLowerCase();

  // 1. AI & Machine Learning
  if (/\b(?:gpt|chatgpt|openai|gemini|prompt|prompts|llm|midjourney|claude|machinelearning|deeplearning|genai|generative|copilot|neural|automation)\b|\bai\b|\.ai\b|_ai\b|\bai_|\bartificial\s*intelligence\b/i.test(text)) {
    return 'AI & Machine Learning';
  }
  // 2. Coding & Programming
  if (/\b(?:code|coding|developer|dev|developers|programmer|programming|software|engineer|engineering|webdev|frontend|backend|fullstack|python|javascript|js|react|node|nodejs|java|cpp|html|css|dsa|github|hack|sql)\b|codewith|webdev/i.test(text)) {
    return 'Coding & Programming';
  }
  // 3. Trading & Finance
  if (/\b(?:trade|trading|trader|stock|stocks|forex|crypto|bitcoin|finance|financial|liquidity|nifty|banknifty|invest|investor|investing|investment|wealth|money|market)\b|stockmarket|sharemarket/i.test(text)) {
    return 'Trading & Finance';
  }
  // 4. Growth & Content Creation
  if (/\b(?:growth|creator|creators|marketing|content|contentcreator|reel|reels|personalbrand|scale|business|agency|influencer|copywriting)\b/i.test(text)) {
    return 'Growth & Content Creation';
  }
  // 5. Tech & Gadgets
  if (/\b(?:tech|technology|gadget|gadgets|mobile|phone|smartphone|geek|review|reviews|unboxing|hardware|cyber|tips|tricks)\b/i.test(text)) {
    return 'Tech & Gadgets';
  }
  return 'Tech & Gadgets';
}

async function ensureAllCreatorNames() {
  const current = getCreatorsList();
  const cache = getNamesCache();
  let updated = false;

  // Only check top 10 so it never freezes on large creator lists
  const sample = current.slice(0, 10);
  for (const c of sample) {
    if (!cache[c] || cache[c] === c) {
      const name = await fetchDisplayName(c);
      if (name && name !== c) {
        cache[c] = name;
        updated = true;
      }
    }
  }

  if (updated) {
    saveNamesCache(cache);
  }
}

function cleanCreatorEntry(line) {
  if (!line) return null;
  let str = line.trim();
  if (!str || str.startsWith('#')) return null;

  if (str.includes('|')) {
    const parts = str.split('|').map(p => p.trim());
    for (const part of parts) {
      if (part.includes('instagram.com/')) {
        const m = part.match(/instagram\.com\/([A-Za-z0-9_.-]+)/);
        if (m && !['p', 'reel', 'reels', 'stories', 'explore', 'direct'].includes(m[1].toLowerCase())) {
          return m[1].split(/[?#/]/)[0];
        }
      }
    }
    const first = parts[0].replace(/^@/, '').trim();
    if (/^[A-Za-z0-9_.-]{1,30}$/.test(first) && first.toLowerCase() !== 'username') {
      return first;
    }
  }

  if (str.includes(',')) {
    const parts = str.split(',').map(p => p.trim().replace(/^["']|["']$/g, ''));
    for (const part of parts) {
      if (part.includes('instagram.com/')) {
        const m = part.match(/instagram\.com\/([A-Za-z0-9_.-]+)/);
        if (m && !['p', 'reel', 'reels', 'stories', 'explore', 'direct'].includes(m[1].toLowerCase())) {
          return m[1].split(/[?#/]/)[0];
        }
      }
    }
    const first = parts[0].replace(/^@/, '');
    if (/^[A-Za-z0-9_.-]{1,30}$/.test(first) && first.toLowerCase() !== 'username') {
      return first;
    }
  }

  if (str.includes('instagram.com/')) {
    const m = str.match(/instagram\.com\/([A-Za-z0-9_.-]+)/);
    if (m && !['p', 'reel', 'reels', 'stories', 'explore', 'direct'].includes(m[1].toLowerCase())) {
      return m[1].split(/[?#/]/)[0];
    }
  }

  const clean = str.replace(/^@/, '').split(/[?#/]/)[0].trim();
  if (/^[A-Za-z0-9_.-]{1,30}$/.test(clean) && clean.toLowerCase() !== 'username') {
    return clean;
  }
  return null;
}

function getCreatorsList() {
  const file = fs.existsSync(CREATORS_FILE) ? CREATORS_FILE : (fs.existsSync(CREATORS_CSV) ? CREATORS_CSV : null);
  if (!file) return [];
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const list = [];
  for (const l of lines) {
    const clean = cleanCreatorEntry(l);
    if (clean && !list.includes(clean)) {
      list.push(clean);
    }
  }
  return list;
}

function getCategoriesCache() {
  if (!fs.existsSync(CATEGORIES_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(CATEGORIES_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function saveCategoriesCache(cache) {
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

function saveBothFiles(creatorsList) {
  const cache = getNamesCache();
  const catCache = getCategoriesCache();
  let catUpdated = false;

  const groups = {
    '🤖 1. AI & MACHINE LEARNING': [],
    '💻 2. CODING & PROGRAMMING': [],
    '📱 3. TECH, GADGETS & DIGITAL TOOLS': [],
    '📈 4. TRADING & FINANCE': [],
    '🚀 5. GROWTH & CONTENT CREATION': [],
    '✨ 6. OTHER CREATORS': []
  };

  const csvRows = ['Username,Full Name,Category,Profile Link'];

  for (const u of creatorsList) {
    const name = cache[u] || u;
    if (!catCache[u]) {
      catCache[u] = detectCategory(u, name);
      catUpdated = true;
    }
    const cat = catCache[u] || 'Tech & Gadgets';
    const link = `https://www.instagram.com/${u}/`;

    csvRows.push(`"${u}","${name}","${cat}","${link}"`);

    let groupKey = '✨ 6. OTHER CREATORS';
    if (cat.includes('AI') || cat.includes('Machine Learning')) groupKey = '🤖 1. AI & MACHINE LEARNING';
    else if (cat.includes('Coding') || cat.includes('Programming') || cat.includes('Code')) groupKey = '💻 2. CODING & PROGRAMMING';
    else if (cat.includes('Tech') || cat.includes('Gadgets')) groupKey = '📱 3. TECH, GADGETS & DIGITAL TOOLS';
    else if (cat.includes('Trading') || cat.includes('Finance')) groupKey = '📈 4. TRADING & FINANCE';
    else if (cat.includes('Growth') || cat.includes('Content')) groupKey = '🚀 5. GROWTH & CONTENT CREATION';

    const paddedUser = u.padEnd(32, ' ');
    const paddedName = name.slice(0, 30).padEnd(32, ' ');
    const paddedCat = cat.padEnd(25, ' ');
    groups[groupKey].push(`${paddedUser} |  ${paddedName} |  ${paddedCat} |  ${link}`);
  }

  if (catUpdated) {
    saveCategoriesCache(catCache);
  }

  const txtRows = [
    '# =========================================================================================================================',
    '# INSTAGRAM CREATORS DIRECTORY (CATEGORIZED BY NICHE)',
    '# Columns: Username | Full Name | Category | Profile Link',
    '# ========================================================================================================================='
  ];

  for (const [title, rows] of Object.entries(groups)) {
    if (rows.length > 0) {
      txtRows.push('');
      txtRows.push('# ' + '-'.repeat(121));
      txtRows.push(`# ${title}`);
      txtRows.push('# ' + '-'.repeat(121));
      txtRows.push(...rows);
    }
  }

  fs.writeFileSync(CREATORS_FILE, txtRows.join('\n') + '\n', 'utf8');
  fs.writeFileSync(CREATORS_CSV, csvRows.join('\n') + '\n', 'utf8');
}

function pullFromGitHub() {
  return new Promise((resolve) => {
    exec('git pull --rebase=false origin main', { cwd: __dirname, timeout: 8000 }, (err, stdout, stderr) => {
      if (err) {
        const nullDev = process.platform === 'win32' ? '2>nul' : '2>/dev/null';
        exec(`git checkout origin/main -- last_seen.json ${nullDev} && git pull origin main`, { cwd: __dirname, timeout: 8000 }, (err2, stdout2) => {
          if (err2) {
            console.error('[!] git pull error:', stderr || err.message);
            resolve(false);
          } else {
            console.log('[✓] Pulled updates from GitHub (auto-resolved):', (stdout2 || '').trim());
            resolve(true);
          }
        });
      } else {
        if (!stdout.includes('Already up to date')) {
          console.log('[✓] Pulled fresh updates from GitHub:', stdout.trim());
          const current = getCreatorsList();
          const cache = getNamesCache();
          const catCache = getCategoriesCache();
          let missing = false;
          for (const c of current) {
            if (!catCache[c]) {
              catCache[c] = detectCategory(c, cache[c] || c);
              missing = true;
            }
          }
          if (missing) {
            saveCategoriesCache(catCache);
            saveBothFiles(current);
          }
        }
        resolve(true);
      }
    });
  });
}

function syncToGitHub(commitMsg) {
  const cmd = `git add -A && git commit -m "${commitMsg}" && git push origin main`;
  exec(cmd, { cwd: __dirname }, (err, stdout, stderr) => {
    if (err) console.error('[!] Git sync error:', stderr || err.message);
    else console.log('[✓] Synced to GitHub:', commitMsg);
  });
}

async function addMultipleCreators(usernames) {
  const current = getCreatorsList();
  const addedList = [];
  const alreadyExistList = [];
  const cache = getNamesCache();
  const catCache = getCategoriesCache();
  let catUpdated = false;

  for (const raw of usernames) {
    const clean = raw.trim().replace(/^@/, '').replace(/\/$/, '').split('/').pop();
    if (!clean) continue;

    if (current.includes(clean) || addedList.includes(clean)) {
      alreadyExistList.push(clean);
    } else {
      addedList.push(clean);
      current.push(clean);
    }
  }

  // Fetch names and auto-categorize synchronously for up to 5 so instant response is immediate
  const syncFetch = addedList.slice(0, 5);
  for (const c of syncFetch) {
    const info = await fetchCreatorInfo(c);
    if (!cache[c] || cache[c] === c) {
      cache[c] = info.name;
    }
    if (!catCache[c]) {
      catCache[c] = detectCategory(c, info.name, info.bio);
      catUpdated = true;
    }
  }
  saveNamesCache(cache);
  if (catUpdated) saveCategoriesCache(catCache);

  if (addedList.length > 0) {
    saveBothFiles(current);
    syncToGitHub(`Bulk add ${addedList.length} creators via Telegram`);

    // If more creators need display names and categories, process remaining in background
    if (addedList.length > 5) {
      setTimeout(async () => {
        try {
          const bgCache = getNamesCache();
          const bgCatCache = getCategoriesCache();
          let bgUpdated = false;
          for (const c of addedList.slice(5)) {
            const info = await fetchCreatorInfo(c);
            if (!bgCache[c] || bgCache[c] === c) {
              bgCache[c] = info.name;
              bgUpdated = true;
            }
            if (!bgCatCache[c]) {
              bgCatCache[c] = detectCategory(c, info.name, info.bio);
              bgUpdated = true;
            }
            await new Promise(r => setTimeout(r, 1200));
          }
          if (bgUpdated) {
            saveNamesCache(bgCache);
            saveCategoriesCache(bgCatCache);
            saveBothFiles(getCreatorsList());
            syncToGitHub('Enrich creator display names and categories in background');
          }
        } catch (e) {}
      }, 3000);
    }
  }

  return { addedList, alreadyExistList };
}

function removeCreator(clean) {
  const current = getCreatorsList();
  const idx = current.findIndex(c => c.toLowerCase() === clean.toLowerCase());
  if (idx === -1) return { removed: false, username: clean };

  const removedName = current[idx];
  current.splice(idx, 1);

  const catCache = getCategoriesCache();
  if (catCache[removedName]) {
    delete catCache[removedName];
    saveCategoriesCache(catCache);
  }

  saveBothFiles(current);

  if (fs.existsSync(LAST_SEEN_FILE)) {
    try {
      const ls = JSON.parse(fs.readFileSync(LAST_SEEN_FILE, 'utf8'));
      delete ls[removedName];
      fs.writeFileSync(LAST_SEEN_FILE, JSON.stringify(ls, null, 2), 'utf8');
    } catch (e) {}
  }

  const settings = getSettings();
  settings.muted = settings.muted.filter(m => m.toLowerCase() !== removedName.toLowerCase());
  saveSettings(settings);

  syncToGitHub(`Remove creator ${removedName} via Telegram`);
  return { removed: true, username: removedName };
}

function toggleMuteCreator(clean) {
  const settings = getSettings();
  const isMuted = settings.muted.includes(clean);
  if (isMuted) {
    settings.muted = settings.muted.filter(c => c !== clean);
  } else {
    settings.muted.push(clean);
  }
  saveSettings(settings);
  syncToGitHub(`Toggle mute for ${clean}`);
  return !isMuted;
}

async function getCreatorFromReelUrl(reelUrl) {
  try {
    const cleanUrl = reelUrl.split('?')[0].split('#')[0];
    const res = await fetch(cleanUrl, {
      headers: {
        'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
      }
    });
    const html = await res.text();

    let creatorUsername = null;
    let creatorFullName = null;
    let repoUrl = null;

    // 1. og:url canonicalized to /<username>/reel/<id>/
    const ogUrlMatch = html.match(/property="og:url"\s+content="https?:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.-]+)\/(?:reel|p)\//i) ||
                       html.match(/content="https?:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.-]+)\/(?:reel|p)\/"\s+property="og:url"/i);
    if (ogUrlMatch && !['reel', 'reels', 'p', 'explore', 'stories', 'direct'].includes(ogUrlMatch[1].toLowerCase())) {
      creatorUsername = ogUrlMatch[1];
    }

    // 2. twitter:title: "Full Name (@username) • Instagram reel"
    const twMatch = html.match(/name="twitter:title"\s+content="([^"]*?)(?:\s*\(|&#064;|@)([A-Za-z0-9_.-]+)\)?\s*(?:•|&#x2022;)?\s*Instagram/i);
    if (twMatch) {
      if (!creatorUsername) creatorUsername = twMatch[2];
      if (!creatorFullName && twMatch[1].trim()) {
        creatorFullName = twMatch[1].replace(/[\s(]+$/, '').trim();
      }
    }

    // 3. descMatch: content="... - <username> on <date>:"
    const descMatch = html.match(/content="[^"]*-\s+([A-Za-z0-9_.-]+)\s+on\s+[^"]*:\s*&quot;/);
    if (!creatorUsername && descMatch) creatorUsername = descMatch[1];

    // 4. titleMatch: "(@username) on Instagram"
    const titleMatch = html.match(/\(@([A-Za-z0-9_.-]+)\)\s+on\s+Instagram/);
    if (!creatorUsername && titleMatch) creatorUsername = titleMatch[1];

    // 5. og:title: "Full Name on Instagram: ..."
    const titleMatch2 = html.match(/property="og:title"\s+content="([^"]+?)\s+on\s+Instagram/i) ||
                        html.match(/content="([^"]+?)\s+on\s+Instagram"\s+property="og:title"/i);
    if (titleMatch2 && !creatorFullName) {
      const raw = titleMatch2[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#064;/g, '@').trim();
      creatorFullName = raw.split('(@')[0].trim();
    }

    // 6. fallback scan for any profile links
    if (!creatorUsername) {
      const profMatches = html.match(/instagram\.com\/([A-Za-z0-9_.-]+)/g) || [];
      const ignored = ['rsrc.php', 'reel', 'reels', 'p', 'explore', 'stories', 'direct', 'blog', 'about-us', 'legal', 'v'];
      for (const pm of profMatches) {
        const u = pm.split('instagram.com/')[1].replace(/[/?#].*$/, '');
        if (u && !ignored.includes(u.toLowerCase()) && !/^\d+$/.test(u)) {
          creatorUsername = u;
          break;
        }
      }
    }

    // 7. Check if Reel caption or html contains a GitHub repo
    const repoMatch = html.match(/https?:\/\/github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
    if (repoMatch) {
      repoUrl = repoMatch[0];
    }

    if (creatorUsername && creatorFullName) {
      const cache = getNamesCache();
      cache[creatorUsername] = creatorFullName;
      saveNamesCache(cache);
    }

    return { username: creatorUsername, fullName: creatorFullName, repoUrl };
  } catch (e) {
    return { username: null, fullName: null, repoUrl: null };
  }
}

async function extractCreatorsFromText(text, senderId = null) {
  const foundCreators = new Set();
  const foundRepos = [];
  const trimmed = text.trim();

  // If user is in waitingForAdd state and typed a single handle or username
  if (senderId && waitingForAdd[senderId] && !text.includes('http') && /^[A-Za-z0-9_.-]{3,30}$/.test(trimmed)) {
    foundCreators.add(trimmed.replace(/^@/, ''));
    return { creators: Array.from(foundCreators), repos: foundRepos };
  }

  // If user used /add or add explicitly
  if (trimmed.startsWith('/add ') || trimmed.startsWith('add ')) {
    const arg = trimmed.replace(/^\/add\s+|^add\s+/i, '').trim();
    if (arg) {
      const clean = arg.replace(/^@/, '').split(/[?#/]/)[0].trim();
      if (/^[A-Za-z0-9_.-]{3,30}$/.test(clean)) {
        foundCreators.add(clean);
        return { creators: Array.from(foundCreators), repos: foundRepos };
      }
    }
  }

  const tokens = text.split(/[\s,;\n]+/);

  for (const token of tokens) {
    const t = token.trim();
    if (!t) continue;

    if (t.includes('instagram.com/reel/') || t.includes('instagram.com/p/')) {
      const info = await getCreatorFromReelUrl(t);
      if (info && info.username) {
        foundCreators.add(info.username);
        if (info.repoUrl) foundRepos.push(info.repoUrl);
      } else {
        const preMatch = t.match(/instagram\.com\/([A-Za-z0-9_.-]+)\/reel\//);
        if (preMatch) foundCreators.add(preMatch[1]);
      }
    } else if (t.includes('instagram.com/')) {
      const m = t.match(/instagram\.com\/([A-Za-z0-9_.-]+)/);
      if (m && !['p', 'reel', 'reels', 'stories', 'explore', 'direct'].includes(m[1].toLowerCase())) {
        foundCreators.add(m[1].split(/[?#/]/)[0]);
      }
    } else if (t.startsWith('@') && t.length > 2) {
      foundCreators.add(t.slice(1).split(/[?#/]/)[0]);
    }
  }

  const ghMatches = text.match(/https?:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+/gi) || [];
  for (const gh of ghMatches) {
    if (!foundRepos.includes(gh)) foundRepos.push(gh);
  }

  return { creators: Array.from(foundCreators), repos: foundRepos };
}

async function sendMessage(text, inlineKeyboard = null, maxRetries = 3, targetChatId = null) {
  const url = `https://api.telegram.org/bot${TOKEN}/sendMessage`;
  const payload = {
    chat_id: targetChatId || CHAT_ID,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true
  };
  if (inlineKeyboard) payload.reply_markup = { inline_keyboard: inlineKeyboard };

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        console.log(`[✓] Telegram message successfully delivered to: ${CHAT_ID}`);
        return data;
      }

      const desc = data?.description || '';
      console.warn(`[!] Telegram sendMessage returned error: ${desc}`);

      // 1. Fallback for invalid HTML entities
      if (desc.includes("can't parse entities") || desc.includes("entity")) {
        console.log('[*] Retrying sendMessage without HTML parse_mode...');
        const plainPayload = { ...payload };
        delete plainPayload.parse_mode;
        const plainRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(plainPayload),
          signal: AbortSignal.timeout(15000)
        });
        const plainData = await plainRes.json().catch(() => null);
        if (plainRes.ok && plainData?.ok) return plainData;
      }

      // 2. Fallback for messages exceeding Telegram limit (4096 chars)
      if (desc.includes("message is too long")) {
        console.log('[*] Truncating oversized message to 4000 chars...');
        const truncPayload = { ...payload };
        truncPayload.text = truncPayload.text.slice(0, 4000) + '\n\n<i>[...कंटेंट लंबा होने के कारण ट्रंकेट किया गया]</i>';
        const truncRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(truncPayload),
          signal: AbortSignal.timeout(15000)
        });
        const truncData = await truncRes.json().catch(() => null);
        if (truncRes.ok && truncData?.ok) return truncData;
      }

      // 3. Telegram 429 Rate Limit backoff
      if (data?.parameters?.retry_after) {
        const waitSec = data.parameters.retry_after;
        console.warn(`[!] Telegram rate limit! Waiting ${waitSec}s...`);
        await new Promise(r => setTimeout(r, (waitSec + 1) * 1000));
      }
    } catch (e) {
      console.error(`[!] sendMessage error (attempt ${attempt}/${maxRetries}):`, e.message);
      if (attempt < maxRetries) await new Promise(r => setTimeout(r, 2000));
    }
  }
}

async function editMessage(messageId, text, inlineKeyboard = null) {
  const url = `https://api.telegram.org/bot${TOKEN}/editMessageText`;
  const payload = {
    chat_id: CHAT_ID,
    message_id: messageId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true
  };
  if (inlineKeyboard) payload.reply_markup = { inline_keyboard: inlineKeyboard };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) return data;

    const desc = data?.description || '';
    if (desc.includes("message is not modified")) {
      return { ok: true };
    }
    if (desc.includes("can't parse entities") || desc.includes("entity")) {
      delete payload.parse_mode;
      const plainRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000)
      });
      return await plainRes.json().catch(() => null);
    }
    return data;
  } catch (e) {
    return { ok: false, description: e.message };
  }
}

async function sendDocument(filePath, caption = '') {
  const url = `https://api.telegram.org/bot${TOKEN}/sendDocument`;
  if (!fs.existsSync(filePath)) return null;
  const fileContent = fs.readFileSync(filePath);
  const fileName = path.basename(filePath);

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  if (caption) formData.append('caption', caption);
  formData.append('parse_mode', 'HTML');
  formData.append('document', new Blob([fileContent], { type: 'text/plain' }), fileName);

  try {
    const res = await fetch(url, {
      method: 'POST',
      body: formData
    });
    return await res.json();
  } catch (e) {
    console.error('[!] sendDocument error:', e.message);
  }
}

async function sendVideo(filePath, caption = '', duration = null) {
  const url = `https://api.telegram.org/bot${TOKEN}/sendVideo`;
  if (!fs.existsSync(filePath)) return { ok: false, description: 'File does not exist' };
  const fileContent = fs.readFileSync(filePath);
  const fileName = path.basename(filePath);

  const makeForm = (withHtml = true) => {
    const fd = new FormData();
    fd.append('chat_id', CHAT_ID);
    if (caption) fd.append('caption', caption);
    if (withHtml) fd.append('parse_mode', 'HTML');
    fd.append('supports_streaming', 'true');
    if (duration) fd.append('duration', String(duration));
    fd.append('video', new Blob([fileContent], { type: 'video/mp4' }), fileName);
    return fd;
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      body: makeForm(true),
      signal: AbortSignal.timeout(180000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) return data;

    const desc = data?.description || '';
    if (desc.includes("can't parse entities") || desc.includes("entity")) {
      console.log('[*] Retrying sendVideo without HTML parse_mode...');
      const fallbackRes = await fetch(url, {
        method: 'POST',
        body: makeForm(false),
        signal: AbortSignal.timeout(180000)
      });
      return await fallbackRes.json().catch(() => null);
    }
    return data || { ok: false, description: 'Unknown upload error' };
  } catch (e) {
    console.error('[!] sendVideo error:', e.message);
    return { ok: false, description: e.message };
  }
}

async function sendAudio(filePath, caption = '', title = '', performer = '') {
  const url = `https://api.telegram.org/bot${TOKEN}/sendAudio`;
  if (!fs.existsSync(filePath)) return { ok: false, description: 'File does not exist' };
  const fileContent = fs.readFileSync(filePath);
  const fileName = path.basename(filePath);

  const makeForm = (withHtml = true) => {
    const fd = new FormData();
    fd.append('chat_id', CHAT_ID);
    if (caption) fd.append('caption', caption);
    if (withHtml) fd.append('parse_mode', 'HTML');
    if (title) fd.append('title', title);
    if (performer) fd.append('performer', performer);
    fd.append('audio', new Blob([fileContent], { type: 'audio/mpeg' }), fileName);
    return fd;
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      body: makeForm(true),
      signal: AbortSignal.timeout(180000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) return data;

    const desc = data?.description || '';
    if (desc.includes("can't parse entities") || desc.includes("entity")) {
      console.log('[*] Retrying sendAudio without HTML parse_mode...');
      const fallbackRes = await fetch(url, {
        method: 'POST',
        body: makeForm(false),
        signal: AbortSignal.timeout(180000)
      });
      return await fallbackRes.json().catch(() => null);
    }
    return data || { ok: false, description: 'Unknown upload error' };
  } catch (e) {
    console.error('[!] sendAudio error:', e.message);
    return { ok: false, description: e.message };
  }
}

async function answerCallbackQuery(cqId, text = '', showAlert = false) {
  const url = `https://api.telegram.org/bot${TOKEN}/answerCallbackQuery`;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: cqId, text, show_alert: showAlert })
    });
  } catch (e) {}
}

function getDashboardUI() {
  const creators = getCreatorsList();
  const settings = getSettings();
  const scheduleText = getScheduleDisplay(settings);

  const lines = [
    '⚡ <b>ANTIGRAVITY MEDIA & AUTOMATION HUB PRO</b> ⚡',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '<code>SYSTEM: 24/7 LIVE • WATCHDOG: ACTIVE • IMMORTAL: ON</code>',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '🟢 <b>बॉट स्थिति:</b> 24/7 एक्टिव & क्लाउड सिंक',
    `📊 <b>मॉनिटर्ड चैनल्स:</b> <b>${creators.length}</b> क्रिएटर`,
    `⏰ <b>स्कैनिंग शेड्यूल:</b> ${scheduleText}`,
    '🐙 <b>GitHub ऑटो-सिंक:</b> <code>Satyenderparihar</code>',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '💡 <b>सुपर-क्विक एक्शन:</b>',
    '• <b>वीडियो डाउनलोड:</b> कोई भी YouTube / Reel / Post लिंक भेजें',
    '• <b>Repo ऑटो-फोर्क:</b> कोई भी GitHub लिंक चैट में भेजें',
    '• <b>वॉयस ट्रांसक्राइबर:</b> कोई भी वॉयस मैसेज बोलकर भेजें',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    '👇 <i>नीचे दिए गए कंट्रोल पैनल से सभी टूल्स ऑपरेट करें:</i>'
  ];

  const buttons = [
    [
      { text: '📥 4K/HD डाउनलोडर', callback_data: 'nav:downloader_menu' },
      { text: '📋 सभी 10 फीचर्स व निर्देश', callback_data: 'nav:features_menu' }
    ],
    [
      { text: '🔄 रीफ्रेश सिंक', callback_data: 'nav:refresh' },
      { text: '🔎 Reels अभी चेक करें', callback_data: 'nav:check' }
    ],
    [
      { text: '📄 999 चैनल्स लिस्ट (.txt)', callback_data: 'nav:send_all_txt' },
      { text: '⏰ टाइमिंग बदलें', callback_data: 'nav:schedule_menu' }
    ],
    [
      { text: '⏸️ म्यूट / अनम्यूट', callback_data: 'nav:mute_menu' },
      { text: '🗑️ चैनल हटाएं', callback_data: 'nav:remove_menu' }
    ],
    [
      { text: '➕ नया चैनल जोड़ें', callback_data: 'nav:add_help' },
      { text: '🩺 डॉक्टर हेल्थ चेकअप', callback_data: 'nav:feat_doctor' }
    ]
  ];

  return { text: lines.join('\n'), buttons };
}

async function registerTelegramBotCommands() {
  const commands = [
    { command: 'features', description: '📋 सभी 10 फीचर्स व यूजर गाइड' },
    { command: 'wakeup', description: '⏰ 6:00 AM अलार्म व सुविचार (/wakeup test)' },
    { command: 'todo', description: '📝 आज के कार्य व टू-डू लिस्ट (/todo <काम>)' },
    { command: 'tempmail', description: '📩 नया टेम्परेरी ईमेल व इंस्टेंट OTP' },
    { command: 'remind', description: '⏰ स्मार्ट रिमाइंडर सेट करें (/remind 10m)' },
    { command: 'kharcha', description: '🧾 डेली खर्च जोड़ें/देखें (/kharcha 250)' },
    { command: 'voice', description: '🎙️ वॉयस नोट टू टेक्स्ट AI ट्रांसक्रिप्शन' },
    { command: 'all', description: '📄 सभी 999 Instagram चैनल्स की लिस्ट (.txt)' },
    { command: 'status', description: '🟢 बॉट अपटाइम, रैम व लाइव हेल्थ' },
    { command: 'doctor', description: '🩺 8-पॉइंट फुल सिस्टम डायग्नोस्टिक्स' },
    { command: 'ping', description: '⚡ 5G नेटवर्क स्पीड व लेटेंसी टेस्ट' },
    { command: 'refresh', description: '🔄 मुख्य VIP डैशबोर्ड व सिंक' }
  ];

  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/setMyCommands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commands }),
      signal: AbortSignal.timeout(10000)
    });
    const data = await res.json().catch(() => null);
    if (data?.ok) {
      console.log('[✓] Telegram official commands menu registered successfully!');
    }
  } catch (e) {
    console.error('[!] Failed to register Telegram commands:', e.message);
  }
}

let isTrackerRunning = false;

async function runTrackerAsync() {
  if (isTrackerRunning) {
    await sendMessage('⏳ <b>Reels स्कैन पहले से प्रगति पर है!</b>\nकृपया इसके पूरा होने तक प्रतीक्षा करें...');
    return;
  }
  isTrackerRunning = true;
  const creators = getCreatorsList();
  await sendMessage(`🔎 <b>Reels स्कैन शुरू हुआ!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📊 कुल <b>${creators.length} चैनल्स</b> को बैकग्राउंड में स्कैन किया जा रहा है...\n⏳ इसमें 1-2 मिनट लग सकते हैं। अगर किसी क्रिएटर ने नई Reel डाली होगी, तो उसका कार्ड तुरंत आ जाएगा!`);

  const { exec } = require('child_process');
  exec('node tracker.js', { cwd: __dirname }, async (err, stdout, stderr) => {
    isTrackerRunning = false;
    let alertsCount = 0;
    if (stdout) {
      const match = stdout.match(/Finished!\s*Sent\s*(\d+)\s*new\s*alert/i);
      if (match) alertsCount = parseInt(match[1], 10);
    }
    if (alertsCount > 0) {
      await sendMessage(`🎉 <b>स्कैन पूरा हुआ!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\nकुल <b>${alertsCount} नई Reel(s)</b> के लाइव कार्ड ऊपर भेज दिए गए हैं!`);
    } else {
      await sendMessage(`✅ <b>स्कैन पूरा हुआ!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\nसभी <b>${creators.length} चैनल्स</b> की जांच हो चुकी है। (फिलहाल किसी चैनल ने नई Reel पोस्ट नहीं की है)।`);
    }
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  });
}

async function handleCallbackQuery(cq) {
  try {
    const data = cq.data || '';
    const msgId = cq.message?.message_id;
    CHAT_ID = String(cq.message?.chat?.id || cq.from?.id);
    console.log('[i] Button clicked: "' + data + '" from ' + CHAT_ID);
    const cache = getNamesCache();

  if (data.startsWith('delrepo:')) {
    const repoName = data.replace('delrepo:', '').trim();
    await answerCallbackQuery(cq.id, `🗑️ ${repoName} डिलीट हो रहा है...`, false);
    await sendMessage(`⏳ <b>GitHub से रिपॉजिटरी डिलीट की जा रही है:</b> <code>Satyenderparihar/${repoName}</code>...`);
    try {
      const { exec } = require('child_process');
      exec(`gh repo delete "Satyenderparihar/${repoName}" --yes`, async (err, stdout, stderr) => {
        if (!err) {
          // Remove local directory if present
          const localDir = path.resolve(__dirname, '..', '..', repoName);
          if (fs.existsSync(localDir)) {
            try { fs.rmSync(localDir, { recursive: true, force: true }); } catch (e) {}
          }
          await sendMessage(`✅ <b>सफलतापूर्वक डिलीट!</b>\n<code>${repoName}</code> आपके GitHub (<b>Satyenderparihar</b>) और फोन से पूरी तरह डिलीट कर दी गई है!`);
        } else {
          await sendMessage(`⚠️ <b>डिलीट स्टेटस:</b> ${stderr || err.message}`);
        }
      });
    } catch (e) {
      await sendMessage(`❌ एरर: ${e.message}`);
    }
    return;
  }
  else if (data === 'nav:refresh') {
    await answerCallbackQuery(cq.id, '🔄 GitHub से सिंक हो रहा है...');
    await pullFromGitHub();
    const dash = getDashboardUI();
    if (msgId) await editMessage(msgId, dash.text, dash.buttons);
    else await sendMessage(dash.text, dash.buttons);
  }
  else if (data === 'nav:downloader_menu') {
    await answerCallbackQuery(cq.id);
    waitingForDownload[CHAT_ID] = true;
    delete waitingForAdd[CHAT_ID];
    delete waitingForRepoExtract[CHAT_ID];

    const text = [
      '📥 <b>Universal 4K & HD Media Downloader</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      'यहाँ आप किसी भी प्लेटफ़ॉर्म का लिंक भेजकर वीडियो या ऑडियो डाउनलोड कर सकते हैं:\n',
      '🎥 <b>सपोर्टेड प्लेटफ़ॉर्म्स:</b>',
      '• <b>YouTube</b> (Videos, Shorts, 4K, Audio)',
      '• <b>Instagram</b> (Reels, Posts, Stories)',
      '• <b>Facebook</b> (Reels, Watch, Videos)',
      '• <b>Twitter / X</b>, <b>Reddit</b>, <b>TikTok</b>, <b>Pinterest</b>\n',
      '👉 <b>कृपया अपना लिंक यहाँ चैट में भेजें:</b>',
      '<i>(लिंक भेजते ही बॉट आपसे वीडियो या ऑडियो डाउनलोड का विकल्प पूछेगा)</i>'
    ].join('\n');

    const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
    if (msgId) await editMessage(msgId, text, buttons);
    else await sendMessage(text, buttons);
  }
  else if (data === 'nav:features_menu') {
    await answerCallbackQuery(cq.id);
    const dir = customFeatures.getFeaturesDirectoryUI();
    if (msgId) await editMessage(msgId, dir.text, dir.buttons);
    else await sendMessage(dir.text, dir.buttons);
  }
  else if (data.startsWith('nav:feat_')) {
    await answerCallbackQuery(cq.id);
    const featKey = data.replace('nav:feat_', '');
    const detail = customFeatures.getFeatureDetailUI(featKey);
    if (msgId) await editMessage(msgId, detail.text, detail.buttons);
    else await sendMessage(detail.text, detail.buttons);
  }
  else if (data === 'wakeup:awake') {
    await answerCallbackQuery(cq.id, '☀️ सुप्रभात! उठने के लिए बधाई!');
    const awakeText = [
      '🎉 <b>शानदार शुरुआत, सत्येंद्र जी!</b> ☀️',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '💪 <i>"सफलता की शुरुआत समय पर जागने और अपने अनुशासन पर अडिग रहने से होती है।"</i>',
      '',
      '🎯 आज के अपने सभी लक्ष्यों को पूरा करने के लिए ढेरों शुभकामनाएं!',
      '📈 आपका दिन बहुत ही सफल, सकारात्मक और लाभदायक रहे।'
    ].join('\n');
    const awakeButtons = [
      [
        { text: '📝 आज के टास्क (/todo)', callback_data: 'todo:list' },
        { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
      ]
    ];
    await sendMessage(awakeText, awakeButtons);
  }
  else if (data === 'wakeup:test') {
    await answerCallbackQuery(cq.id, '🔔 6:00 AM वेकअप अलार्म टेस्ट कार्ड...');
    const card = wakeupEngine.generateMorningWakeupCard();
    await sendMessage(card.text, card.buttons);
  }
  else if (data === 'todo:list') {
    await answerCallbackQuery(cq.id);
    const todos = wakeupEngine.loadTodos();
    if (todos.length === 0) {
      const empty = [
        '📝 <b>आपकी टू-डू लिस्ट खाली है!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '👉 <b>नया काम जोड़ने के लिए ऐसे लिखें:</b>',
        '• <code>/todo 9:15 AM Nifty वॉचलिस्ट तैयार करना</code>',
        '• <code>/todo 11:00 AM बैंक जाना है</code>',
        '',
        '💡 <i>जुड़े हुए टास्क रोज़ सुबह 6:00 बजे के वेकअप कार्ड में अपने आप दिखेंगे!</i>'
      ].join('\n');
      const buttons = [
        [{ text: '⏰ वेकअप कार्ड देखें', callback_data: 'wakeup:test' }, { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]
      ];
      if (msgId) await editMessage(msgId, empty, buttons);
      else await sendMessage(empty, buttons);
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
    lines.push('\n💡 <i>पूरा करने के लिए बटन दबाएं या नया जोड़ें: <code>/todo &lt;काम&gt;</code></i>');
    buttons.push([
      { text: '🧹 पूरे हुए टास्क साफ़ करें', callback_data: 'todo:clear_done' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]);

    if (msgId) await editMessage(msgId, lines.join('\n'), buttons);
    else await sendMessage(lines.join('\n'), buttons);
  }
  else if (data.startsWith('todo:toggle:')) {
    const todoId = data.replace('todo:toggle:', '');
    const item = wakeupEngine.toggleTodo(todoId);
    if (item) {
      await answerCallbackQuery(cq.id, item.done ? '✅ टास्क पूरा हुआ!' : '↩️ टास्क अनमार्क किया');
    } else {
      await answerCallbackQuery(cq.id, '⚠️ टास्क नहीं मिला');
    }
    const todos = wakeupEngine.loadTodos();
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
    lines.push('\n💡 <i>पूरा करने के लिए बटन दबाएं या नया जोड़ें: <code>/todo &lt;काम&gt;</code></i>');
    buttons.push([
      { text: '🧹 पूरे हुए टास्क साफ़ करें', callback_data: 'todo:clear_done' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]);
    if (msgId) await editMessage(msgId, lines.join('\n'), buttons);
  }
  else if (data.startsWith('todo:del:')) {
    const todoId = data.replace('todo:del:', '');
    wakeupEngine.deleteTodo(todoId);
    await answerCallbackQuery(cq.id, '🗑️ टास्क हटा दिया गया');
    const todos = wakeupEngine.loadTodos();
    if (todos.length === 0) {
      const empty = [
        '📝 <b>आपकी टू-डू लिस्ट खाली हो गई है!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '👉 नया काम जोड़ने के लिए: <code>/todo &lt;काम&gt;</code>'
      ].join('\n');
      const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
      if (msgId) await editMessage(msgId, empty, buttons);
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
    lines.push('\n💡 <i>पूरा करने के लिए बटन दबाएं या नया जोड़ें: <code>/todo &lt;काम&gt;</code></i>');
    buttons.push([
      { text: '🧹 पूरे हुए टास्क साफ़ करें', callback_data: 'todo:clear_done' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]);
    if (msgId) await editMessage(msgId, lines.join('\n'), buttons);
  }
  else if (data === 'todo:clear_done') {
    const count = wakeupEngine.clearCompletedTodos();
    await answerCallbackQuery(cq.id, `🧹 ${count} पूरे हुए टास्क्स साफ़ किए`);
    const todos = wakeupEngine.loadTodos();
    if (todos.length === 0) {
      const empty = [
        '📝 <b>आपकी टू-डू लिस्ट खाली हो गई है!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '👉 नया काम जोड़ने के लिए: <code>/todo &lt;काम&gt;</code>'
      ].join('\n');
      const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
      if (msgId) await editMessage(msgId, empty, buttons);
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
    lines.push('\n💡 <i>पूरा करने के लिए बटन दबाएं या नया जोड़ें: <code>/todo &lt;काम&gt;</code></i>');
    buttons.push([
      { text: '🧹 पूरे हुए टास्क साफ़ करें', callback_data: 'todo:clear_done' },
      { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
    ]);
    if (msgId) await editMessage(msgId, lines.join('\n'), buttons);
  }
  else if (data === 'tempmail:check') {
    await answerCallbackQuery(cq.id, '🔄 इनबॉक्स चेक हो रहा है...');
    const inbox = await customFeatures.tempMailEngine.checkInbox(CHAT_ID);
    if (!inbox.ok) {
      if (inbox.error === 'NO_SESSION') {
        const res = await customFeatures.tempMailEngine.createNewMailbox(CHAT_ID);
        customFeatures.tempMailEngine.startAutoWatcher(CHAT_ID, sendMessage);
        const text = `📬 <b>नया टेम्परेरी ईमेल:</b>\n👉 <code>${res.email}</code>\n\n⚡ <i>10-मिनट ऑटो-वॉचर एक्टिव है।</i>`;
        const buttons = [[{ text: '🔄 OTP चेक करें', callback_data: 'tempmail:check' }, { text: '📨 नया ईमेल', callback_data: 'tempmail:new' }]];
        await sendMessage(text, buttons);
        return;
      }
      await sendMessage(`⚠️ <b>त्रुटि:</b> <code>${inbox.error}</code>`);
      return;
    }

    if (inbox.total_count === 0) {
      await sendMessage(`📭 <b>इनबॉक्स खाली है!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📬 <b>ईमेल:</b> <code>${inbox.email}</code>\n⏳ <i>अभी कोई नया OTP या मेल नहीं आया है।</i>`, [
        [{ text: '🔄 दोबारा चेक करें', callback_data: 'tempmail:check' }, { text: '📨 नया ईमेल', callback_data: 'tempmail:new' }]
      ]);
      return;
    }

    const lines = [`📬 <b>प्राप्त ईमेल्स (${inbox.total_count}):</b>\n📧 <code>${inbox.email}</code>\n━━━━━━━━━━━━━━━━━━━━━━━━━`];
    for (const m of inbox.emails) {
      const details = await customFeatures.tempMailEngine.fetchEmailDetails(CHAT_ID, m.mail_id);
      if (details) {
        lines.push(`📩 <b>विषय:</b> <b>${details.mail_subject}</b>`);
        lines.push(`👤 <b>प्रेषक:</b> ${details.mail_from}`);
        if (details.otp) lines.push(`🔑 <b>OTP कोड:</b> <code>${details.otp}</code> ⚡`);
        lines.push(`📝 <i>${details.body.slice(0, 200)}...</i>\n─────────────────────────`);
      }
    }
    await sendMessage(lines.join('\n'), [[{ text: '🔄 रीफ्रेश', callback_data: 'tempmail:check' }, { text: '📨 नया ईमेल', callback_data: 'tempmail:new' }]]);
  }
  else if (data === 'tempmail:new') {
    await answerCallbackQuery(cq.id, '⏳ नया ईमेल बन रहा है...');
    try {
      const mailbox = await customFeatures.tempMailEngine.createNewMailbox(CHAT_ID);
      customFeatures.tempMailEngine.startAutoWatcher(CHAT_ID, sendMessage);
      const text = [
        '📬 <b>आपका नया टेम्परेरी ईमेल (Temp Mail):</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `👉 <code>${mailbox.email}</code> <i>(टैप करके कॉपी करें)</i>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        '⚡ <b>स्टेटस:</b> 🟢 एक्टिव (10 मिनट ऑटो-वॉचर चालू)'
      ].join('\n');
      const buttons = [
        [{ text: '🔄 OTP चेक करें', callback_data: 'tempmail:check' }, { text: '📨 नया ईमेल', callback_data: 'tempmail:new' }],
        [{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]
      ];
      await sendMessage(text, buttons);
    } catch (e) {
      await sendMessage(`⚠️ <b>त्रुटि:</b> <code>${e.message}</code>`);
    }
  }
  else if (data.startsWith('dl:') || data.startsWith('dl_vid:') || data.startsWith('dl_aud:')) {
    let quality = '720';
    let actionId = '';

    if (data.startsWith('dl_vid:')) {
      quality = '720';
      actionId = data.slice(7);
    } else if (data.startsWith('dl_aud:')) {
      quality = 'audio';
      actionId = data.slice(7);
    } else {
      // Format: dl:<quality>:<actionId>
      const parts = data.split(':');
      quality = parts[1] || '720';
      actionId = parts[2] || '';
    }

    const item = pendingDownloads.get(actionId);
    if (!item) {
      await answerCallbackQuery(cq.id, '⚠️ लिंक एक्सपायर हो गया, कृपया लिंक दोबारा भेजें।');
      return;
    }

    const isAudio = quality === 'audio' || quality === 'mp3';
    let qualLabel = '720p HD';
    if (quality === '1080') qualLabel = '1080p Full HD';
    else if (quality === '480') qualLabel = '480p SD';
    else if (isAudio) qualLabel = 'MP3 ऑडियो';

    await answerCallbackQuery(cq.id, `⏳ ${qualLabel} डाउनलोड शुरू हो रहा है...`);

    const progressText = [
      `⏳ <b>डाउनलोड शुरू हो रहा है... (${item.platform})</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `🎯 चुनी गई क्वालिटी: <b>${qualLabel}</b>`,
      '📊 प्रगति: <b>प्रारंभ हो रहा है...</b> [░░░░░░░░░░]',
      '⚡ <i>स्ट्रीम कनेक्ट हो रही है, कृपया प्रतीक्षा करें...</i>'
    ].join('\n');

    if (msgId) await editMessage(msgId, progressText);
    else await sendMessage(progressText);

    let lastProgressTime = 0;
    const onProgress = async (prog) => {
      const now = Date.now();
      // Throttle edits to at most once every 3.5 seconds to respect Telegram rate limits
      if (now - lastProgressTime < 3500) return;
      lastProgressTime = now;
      if (!msgId) return;

      const percent = Math.min(100, Math.max(0, Math.round(prog.percent || 0)));
      const filled = Math.min(10, Math.max(0, Math.round((percent / 100) * 10)));
      const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);

      const liveText = [
        `⏳ <b>डाउनलोड जारी है... (${item.platform})</b>`,
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `🎯 क्वालिटी: <b>${qualLabel}</b>`,
        `📊 प्रगति: <b>${percent}%</b> [${bar}]`,
        prog.speed ? `⚡ स्पीड: <b>${prog.speed}</b>` : '',
        prog.eta ? `⏰ शेष समय: <b>${prog.eta}</b>` : '',
        prog.totalSize ? `📦 कुल साइज़: <b>${prog.totalSize}</b>` : '',
        '\n<i>💡 डाउनलोड होते ही फ़ाइल सीधे यहाँ चैट में भेज दी जाएगी।</i>'
      ].filter(Boolean).join('\n');

      try {
        await editMessage(msgId, liveText);
      } catch (e) {}
    };

    try {
      // Start 5G download and AI Quick Notes extraction in parallel for zero waiting time!
      const [result, aiNotes] = await Promise.all([
        downloader.downloadMedia(item.url, quality, onProgress),
        summarizer.getQuickCaptionNotes(item.url).catch(() => null)
      ]);

      if (result.success && result.filePath) {
        const sizeMb = (result.fileSize / (1024 * 1024)).toFixed(1);
        const captionParts = [
          `🎬 <b>${result.fileName}</b>`,
          `📦 साइज़: <b>${sizeMb} MB</b> | क्वालिटी: <b>${qualLabel}</b>`
        ];

        if (aiNotes) {
          captionParts.push('\n🧠 <b>AI 10-सेकंड Quick Notes:</b>\n' + aiNotes);
        }

        captionParts.push('\n⚡ <i>Master All-in-One Downloader (5G Fast)</i>');

        let fullCaption = captionParts.join('\n');
        if (fullCaption.length > 1000) {
          fullCaption = fullCaption.slice(0, 995) + '...';
        }

        let uploadRes = null;
        if (isAudio) {
          uploadRes = await sendAudio(result.filePath, fullCaption, result.fileName, item.platform);
        } else {
          uploadRes = await sendVideo(result.filePath, fullCaption);
        }

        downloader.cleanupFile(result.filePath);

        if (uploadRes && uploadRes.ok) {
          if (msgId) {
            await editMessage(msgId, `✅ <b>${qualLabel} सीधे चैट में भेज दी गई है!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📦 साइज़: ${sizeMb} MB | 🚀 5G Fast Delivered`);
          }
        } else {
          const telegramErr = uploadRes?.description || 'Telegram पर अपलोड नहीं हो सका';
          console.error('[!] Telegram upload error:', telegramErr);
          if (msgId) {
            await editMessage(msgId, `❌ <b>Telegram पर भेजने में समस्या आई:</b>\n<code>${telegramErr}</code>\n\n💡 <i>सुझाव: यदि यह फ़ाइल 50MB से बड़ी है, तो 480p या MP3 ऑडियो विकल्प चुनें।</i>`);
          }
        }
      } else {
        // Immediate modal popup alert for the user
        if (result.oversized) {
          await answerCallbackQuery(cq.id, '❌ यह वीडियो 50MB से बड़ा है!\nTelegram बॉट केवल 50MB तक की वीडियो भेज सकता है।', true);
        }

        const sizeStr = result.fileSize ? `${(result.fileSize / 1024 / 1024).toFixed(1)} MB` : (result.durationMin ? `${result.durationMin} मिनट की वीडियो` : '50 MB से अधिक');
        const errorText = [
          '❌ <b>फ़ाइल साइज़ 50MB से बड़ा है!</b>',
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          result.oversized ? `📦 साइज़ / अवधि: <b>${sizeStr}</b>` : '',
          '⚠️ <i>Telegram Bot API केवल 50MB तक की वीडियो सीधे चैट में भेजने की अनुमति देता है।</i>\n',
          '💡 <b>समाधान:</b>',
          '• नीचे दिए गए <b>📱 480p SD</b> या <b>🎵 MP3 ऑडियो</b> बटन पर टैप करें (यह 50MB के अंदर आ जाएगा)।',
          '• या कोई छोटी वीडियो (Shorts / Reels) का लिंक भेजें।'
        ].filter(Boolean).join('\n');

        const retryButtons = [
          [
            { text: '📱 480p SD में डाउनलोड करें', callback_data: `dl_q:480:${actionId}` },
            { text: '🎵 MP3 ऑडियो निकालें', callback_data: `dl_q:audio:${actionId}` }
          ],
          [{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]
        ];

        if (msgId) {
          await editMessage(msgId, errorText, retryButtons);
        } else {
          await sendMessage(errorText, retryButtons);
        }
      }
    } catch (err) {
      console.error('[!] Downloader callback error:', err.message);
      if (msgId) {
        await editMessage(msgId, `❌ <b>एरर:</b> ${err.message}`);
      }
    }
  }
  else if (data.startsWith('batch:')) {
    // Format: batch:<quality>:<batchId>
    const parts = data.split(':');
    const quality = parts[1] || '720';
    const batchId = parts[2];
    const item = pendingDownloads.get(batchId);
    if (!item || !item.urls || item.urls.length === 0) {
      await answerCallbackQuery(cq.id, '⚠️ बैच एक्सपायर हो गया, कृपया लिंक्स दोबारा भेजें।');
      return;
    }

    const isAudio = quality === 'audio' || quality === 'mp3';
    let qualLabel = '720p HD';
    if (quality === '1080') qualLabel = '1080p Full HD';
    else if (quality === '480') qualLabel = '480p SD';
    else if (isAudio) qualLabel = 'MP3 ऑडियो';

    await answerCallbackQuery(cq.id, `🚀 ${item.urls.length} वीडियो का बैच डाउनलोड शुरू हो रहा है...`);

    let currentBatchText = [
      `⏳ <b>बैच डाउनलोड शुरू हो रहा है... (${item.urls.length} वीडियो)</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `🎯 चुनी गई क्वालिटी: <b>${qualLabel}</b>`,
      `📊 कुल लिंक्स: <b>${item.urls.length}</b>`,
      '⚡ <i>कृपया प्रतीक्षा करें, वीडियो एक-एक करके 5G स्पीड से चैट में भेजे जा रहे हैं...</i>'
    ].join('\n');

    if (msgId) await editMessage(msgId, currentBatchText);
    else await sendMessage(currentBatchText);

    let successCount = 0;
    let oversizedCount = 0;
    let failedCount = 0;

    for (let i = 0; i < item.urls.length; i++) {
      const videoUrl = item.urls[i];
      const currentIndex = i + 1;
      const platform = downloader.getPlatformName(videoUrl);

      // Throttled status update
      try {
        if (msgId) {
          await editMessage(msgId, [
            `⏳ <b>बैच डाउनलोड चालू है... [${currentIndex}/${item.urls.length}]</b>`,
            '━━━━━━━━━━━━━━━━━━━━━━━━━',
            `🎯 क्वालिटी: <b>${qualLabel}</b>`,
            `🎥 प्रोसेस हो रहा है: <b>${platform} वीडियो #${currentIndex}</b>`,
            `✅ भेजे गए: <b>${successCount}</b> | ⚠️ 50MB से बड़े: <b>${oversizedCount}</b> | ❌ फ़ेल: <b>${failedCount}</b>`,
            '\n<i>⚡ 16-Fragment 5G डाउनलोड जारी है...</i>'
          ].join('\n'));
        }
      } catch (e) {}

      try {
        const [result, aiNotes] = await Promise.all([
          downloader.downloadMedia(videoUrl, quality),
          summarizer.getQuickCaptionNotes(videoUrl).catch(() => null)
        ]);

        if (result.success && result.filePath) {
          const sizeMb = (result.fileSize / (1024 * 1024)).toFixed(1);
          const captionParts = [
            `🎬 <b>[${currentIndex}/${item.urls.length}] ${result.fileName}</b>`,
            `📦 साइज़: <b>${sizeMb} MB</b> | क्वालिटी: <b>${qualLabel}</b>`
          ];

          if (aiNotes) {
            captionParts.push('\n🧠 <b>AI 10-सेकंड Quick Notes:</b>\n' + aiNotes);
          }

          captionParts.push('\n⚡ <i>Master Batch Downloader (5G Fast)</i>');
          let caption = captionParts.join('\n');
          if (caption.length > 1000) caption = caption.slice(0, 995) + '...';

          let uploadRes = null;
          if (isAudio) {
            uploadRes = await sendAudio(result.filePath, caption, result.fileName, platform);
          } else {
            uploadRes = await sendVideo(result.filePath, caption);
          }

          downloader.cleanupFile(result.filePath);

          if (uploadRes && uploadRes.ok) {
            successCount++;
          } else {
            failedCount++;
          }
        } else if (result.oversized) {
          oversizedCount++;
          await sendMessage(`⚠️ <b>वीडियो #${currentIndex} छोड़ा गया:</b>\nयह वीडियो 50MB से बड़ा है, इसलिए Telegram सीमा के कारण नहीं भेजा जा सका।`);
        } else {
          failedCount++;
        }
      } catch (err) {
        failedCount++;
        console.error(`[!] Batch item ${currentIndex} error:`, err.message);
      }
    }

    const summaryText = [
      `🎉 <b>बैच डाउनलोड पूर्ण हुआ!</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `📊 कुल वीडियो: <b>${item.urls.length}</b>`,
      `✅ चैट में सफलतापूर्वक भेजी गई: <b>${successCount}</b>`,
      oversizedCount > 0 ? `⚠️ 50MB से बड़ी (छोड़ी गई): <b>${oversizedCount}</b>` : '',
      failedCount > 0 ? `❌ डाउनलोड विफल: <b>${failedCount}</b>` : '',
      '\n🚀 <i>Master All-in-One 5G Downloader</i>'
    ].filter(Boolean).join('\n');

    if (msgId) await editMessage(msgId, summaryText);
    else await sendMessage(summaryText);
    pendingDownloads.delete(batchId);
  }
  else if (data.startsWith('ai_sum:')) {
    const actionId = data.slice(7);
    const item = pendingDownloads.get(actionId);
    if (!item) {
      await answerCallbackQuery(cq.id, '⚠️ लिंक एक्सपायर हो गया, कृपया लिंक दोबारा भेजें।');
      return;
    }

    await answerCallbackQuery(cq.id, '🧠 AI समरी तैयार हो रही है...');
    const waitMsg = '⏳ <b>AI वीडियो का विश्लेषण (Analyze) कर रहा है...</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n⚡ <i>कृपया कुछ सेकंड प्रतीक्षा करें, मुख्य बिंदु निकाले जा रहे हैं...</i>';
    if (msgId) await editMessage(msgId, waitMsg);
    else await sendMessage(waitMsg);

    try {
      const summaryResult = await summarizer.generateVideoSummary(item.url);
      if (summaryResult.success) {
        const actionButtons = [
          [
            { text: '🎬 1080p Full HD', callback_data: `dl:1080:${actionId}` },
            { text: '⚡ 720p HD (फ़ास्ट)', callback_data: `dl:720:${actionId}` }
          ],
          [
            { text: '📱 480p SD', callback_data: `dl:480:${actionId}` },
            { text: '🎵 MP3 ऑडियो निकालें', callback_data: `dl:audio:${actionId}` }
          ],
          [
            { text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }
          ]
        ];

        if (msgId) await editMessage(msgId, summaryResult.text, actionButtons);
        else await sendMessage(summaryResult.text, actionButtons);
      } else {
        const errText = `❌ <b>AI समरी नहीं बन सकी:</b>\n<code>${summaryResult.error || 'विवरण प्राप्त नहीं हो सका'}</code>`;
        const retryBtns = [
          [
            { text: '⚡ 720p HD डाउनलोड', callback_data: `dl:720:${actionId}` },
            { text: '🎵 MP3 निकालें', callback_data: `dl:audio:${actionId}` }
          ],
          [{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]
        ];
        if (msgId) await editMessage(msgId, errText, retryBtns);
        else await sendMessage(errText, retryBtns);
      }
    } catch (err) {
      console.error('[!] AI summary error:', err.message);
      if (msgId) await editMessage(msgId, `❌ <b>एरर:</b> ${err.message}`);
    }
  }
  else if (data.startsWith('dl_add:')) {
    const actionId = data.slice(7);
    const item = pendingDownloads.get(actionId);
    if (!item) {
      await answerCallbackQuery(cq.id, '⚠️ लिंक एक्सपायर हो गया।');
      return;
    }

    await answerCallbackQuery(cq.id, '➕ क्रिएटर जोड़ा जा रहा है...');
    const { creators } = await extractCreatorsFromText(item.url, CHAT_ID);
    if (creators.length > 0) {
      const { addedList, alreadyExistList } = await addMultipleCreators(creators);
      const cache = getNamesCache();
      const catCache = getCategoriesCache();
      const reportLines = ['✨ <b>Instagram क्रिएटर परिणाम (Results):</b>\n'];

      if (addedList.length > 0) {
        reportLines.push(`✅ <b>सफलतापूर्वक जोड़ा गया (${addedList.length}):</b>`);
        addedList.forEach((c, idx) => {
          const name = cache[c] || c;
          const cat = catCache[c] || 'Tech & Gadgets';
          reportLines.push(`  ${idx + 1}. <b>${name}</b> (<a href="https://www.instagram.com/${c}/">@${c}</a>)`);
          reportLines.push(`     🏷️ <i>कैटेगरी: ${cat}</i>`);
        });
        reportLines.push('\n☁️ <i>GitHub और आपके PC दोनों पर ऑटोमैटिकली सिंक हो गया है।</i>\n');
      }

      if (alreadyExistList.length > 0) {
        reportLines.push(`ℹ️ <b>पहले से मौजूद है (${alreadyExistList.length}):</b>\n` + alreadyExistList.map(c => `• ${cache[c] || c} (<a href="https://www.instagram.com/${c}/">@${c}</a>)`).join('\n') + '\n');
      }

      await sendMessage(reportLines.join('\n'));
      const dash = getDashboardUI();
      await sendMessage(dash.text, dash.buttons);
    } else {
      await sendMessage('⚠️ <b>क्रिएटर यूजरनेम नहीं मिल सका।</b>');
    }
  }
  else if (data === 'nav:send_all_txt') {
    await answerCallbackQuery(cq.id, '📄 लिस्ट भेजी जा रही है...');
    const creators = getCreatorsList();
    const caption = `📄 <b>आपके सभी ${creators.length} Instagram चैनल्स की पूरी लिस्ट:</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📊 कुल: ${creators.length} क्रिएटर\n☁️ Cloud Synced & Ready`;
    await sendDocument(CREATORS_FILE, caption);
  }
  else if (data === 'nav:check') {
    await answerCallbackQuery(cq.id, '🔎 Reels स्कैन शुरू हो रहा है...');
    await runTrackerAsync();
  }
  else if (data === 'nav:schedule_menu') {
    await answerCallbackQuery(cq.id);
    const settings = getSettings();
    const currentDisplay = getScheduleDisplay(settings);

    const text = [
      '⏰ <b>अलर्ट टाइमिंग सेटिंग्स (Schedule Timing):</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `वर्तमान टाइमिंग: <b>${currentDisplay}</b>\n`,
      '👉 <b>कस्टम टाइमिंग सेट करने के 2 तरीके:</b>\n',
      '1️⃣ <b>चैट में सीधा मनपसंद टाइम लिखकर भेजें:</b>',
      '   उदा: <code>3:10 PM</code> या <code>15:10</code> या <code>9:30 AM</code>',
      '   (मल्टीपल टाइम: <code>9:00 AM, 3:10 PM, 9:00 PM</code>)\n',
      '2️⃣ <b>या नीचे दिए गए क्विक बटन दबाएं:</b>'
    ].join('\n');

    const buttons = [
      [{ text: '🌅 7:00 AM & 7:00 PM (दिन में 2 बार)', callback_data: 'setsched:07:00,19:00' }],
      [{ text: '☀️ 9:00 AM & 9:00 PM (दिन में 2 बार)', callback_data: 'setsched:09:00,21:00' }],
      [{ text: '🌙 केवल शाम 8:00 PM (दिन में 1 बार)', callback_data: 'setsched:20:00' }],
      [{ text: '🔙 मुख्य डैशबोर्ड पर लौटें', callback_data: 'nav:refresh' }]
    ];

    if (msgId) await editMessage(msgId, text, buttons);
    else await sendMessage(text, buttons);
  }
  else if (data.startsWith('setsched:')) {
    const raw = data.slice(9);
    const times = raw.split(',').map(s => s.trim()).filter(Boolean);
    const settings = getSettings();
    settings.times = times;
    settings.schedule = times.join(',');
    saveSettings(settings);
    updateWindowsTaskScheduler(times);
    syncToGitHub(`Update schedule to ${times.join(', ')}`);

    const display = getScheduleDisplay(settings);
    await answerCallbackQuery(cq.id, '✅ टाइमिंग अपडेट हो गई!');
    await sendMessage(`⏰ <b>अलर्ट टाइमिंग सेट हो गई!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\nअब बॉट रोज़ाना <b>${display}</b> पर अपने आप नई Reels चेक करेगा।\n☁️ <i>सेटिंग्स सेव हो गई हैं।</i>`);
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
  else if (data === 'nav:mute_menu') {
    await answerCallbackQuery(cq.id);
    const creators = getCreatorsList();
    const settings = getSettings();
    if (creators.length === 0) {
      await sendMessage('📋 कोई चैनल नहीं है!');
      return;
    }

    const text = [
      '⏸️ <b>म्यूट / अनम्यूट (Snooze):</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      'बिना डिलीट किए किसी क्रिएटर के अलर्ट को अस्थायी रूप से बंद या चालू करने के लिए टैप करें:'
    ].join('\n');

    const maxMuteButtons = 20;
    const buttons = creators.slice(0, maxMuteButtons).map(c => {
      const isMuted = settings.muted.includes(c);
      const name = cache[c] || c;
      return [{ text: `${isMuted ? '▶️ अनम्यूट:' : '⏸️ म्यूट:'} ${name} (@${c})`, callback_data: `togglemute:${c}` }];
    });
    if (creators.length > maxMuteButtons) {
      buttons.push([{ text: `ℹ️ कुल ${creators.length} चैनल्स हैं (शीर्ष 20 दिखाए गए)`, callback_data: 'nav:refresh' }]);
    }
    buttons.push([{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]);

    if (msgId) await editMessage(msgId, text, buttons);
    else await sendMessage(text, buttons);
  }
  else if (data.startsWith('togglemute:')) {
    const target = data.slice(11);
    const nowMuted = toggleMuteCreator(target);
    const name = cache[target] || target;
    await answerCallbackQuery(cq.id, nowMuted ? `⏸️ ${name} म्यूट हो गया!` : `▶️ ${name} अनम्यूट हो गया!`);
    await sendMessage(`${nowMuted ? '⏸️' : '▶️'} <b>${name} (@${target})</b> को ${nowMuted ? '<b>म्यूट</b>' : '<b>सक्रिय (Active)</b>'} कर दिया गया है।`);
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
  else if (data === 'nav:add_help') {
    await answerCallbackQuery(cq.id, '➕ क्रिएटर का नाम या लिंक चैट में भेजें!');
    waitingForAdd[CHAT_ID] = true;
    delete waitingForRepoExtract[CHAT_ID];
    const text = [
      '➕ <b>नया क्रिएटर / Reel लिंक जोड़ें:</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      'अब आप सीधे चैट में कुछ भी भेजें:',
      '  • <b>डायरेक्ट Reel लिंक:</b> (उदा: <code>https://instagram.com/reel/...</code>)',
      '  • <b>प्रोफाइल लिंक:</b> (उदा: <code>https://instagram.com/trakintech</code>)',
      '  • <b>सीधा हैंडल/यूजरनेम:</b> (उदा: <code>@trakin.ai</code> या <code>trakin.ai</code>)',
      '\n👉 <i>बस यहाँ लिंक या नाम पेस्ट करके Send करें, वह अपने आप लिस्ट में जुड़ जाएगा!</i>'
    ].join('\n');
    const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
    await sendMessage(text, buttons);
  }
  else if (data === 'nav:video_repo_help') {
    await answerCallbackQuery(cq.id, '🎥 वीडियो या Repo लिंक भेजें!');
    waitingForRepoExtract[CHAT_ID] = true;
    delete waitingForAdd[CHAT_ID];
    const text = [
      '🎥 <b>वीडियो / रील से GitHub Repo निकालें व क्लोन करें:</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '👉 <b>अब चैट में किसी भी वीडियो, रील या वेबपेज का लिंक भेजें:</b>',
      '  • <b>YouTube Video / Shorts Link:</b> (उदा: <code>https://youtube.com/watch?v=...</code>)',
      '  • <b>Instagram Reel / Post:</b> (उदा: <code>https://instagram.com/reel/...</code>)',
      '  • <b>डायरेक्ट GitHub Repo Link:</b> (उदा: <code>https://github.com/owner/repo</code>)',
      '  • <b>Tech Web Article / Medium URL</b>',
      '',
      '⚡ <b>ऑटोमैटिक प्रोसेस:</b>',
      'बॉट वीडियो के टाइटल, डिस्क्रिप्शन व टॉपिक्स को डीप-स्कैन करके उसमें उल्लिखित GitHub रिपॉजिटरी को आपके GitHub (<b>github.com/Satyenderparihar</b>) में ऑटो-फ़ोर्क और पीसी में क्लोन करेगा, तथा आपके प्रोफ़ाइल कैटलॉग में जोड़कर तुरंत लाइव अलर्ट भेजेगा!',
      '',
      '💡 <i>(या आप कभी भी सीधे <code>/repo &lt;link&gt;</code> लिखकर भी भेज सकते हैं)</i>'
    ].join('\n');
    const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
    await sendMessage(text, buttons);
  }
  else if (data === 'nav:remove_menu') {
    await answerCallbackQuery(cq.id);
    const creators = getCreatorsList();
    if (creators.length === 0) {
      const text = '📋 लिस्ट खाली है! हटाने के लिए कोई चैनल नहीं है।';
      const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
      if (msgId) await editMessage(msgId, text, buttons);
      else await sendMessage(text, buttons);
      return;
    }

    const text = [
      '🗑️ <b>चैनल हटाएं (सुरक्षित मोड):</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      'जिस चैनल को हटाना चाहते हैं, उस पर टैप करें (या सीधे <code>/del username</code> लिखकर भेजें):'
    ].join('\n');

    const maxDelButtons = 20;
    const buttons = creators.slice(0, maxDelButtons).map((c, i) => {
      const name = cache[c] || c;
      return [{ text: `❌ ${i + 1}. ${name} (@${c})`, callback_data: `askdel:${c}` }];
    });
    if (creators.length > maxDelButtons) {
      buttons.push([{ text: `ℹ️ बाकी ${creators.length - maxDelButtons} चैनल्स हटाने हेतु /del <username> लिखें`, callback_data: 'nav:refresh' }]);
    }
    buttons.push([{ text: '🔙 कैंसिल / मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]);

    if (msgId) await editMessage(msgId, text, buttons);
    else await sendMessage(text, buttons);
  }
  else if (data.startsWith('askdel:')) {
    const target = data.slice(7);
    const name = cache[target] || target;
    await answerCallbackQuery(cq.id);

    const text = [
      '⚠️ <b>सुरक्षा पुष्टि (Confirmation):</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `क्या आप वाकई <b>${name} (@${target})</b> को अपनी लिस्ट से हटाना चाहते हैं?`
    ].join('\n');

    const buttons = [
      [
        { text: '✅ हाँ, हटा दीजिए', callback_data: `confirmdel:${target}` },
        { text: '❌ नहीं, कैंसिल करें', callback_data: 'nav:remove_menu' }
      ]
    ];

    if (msgId) await editMessage(msgId, text, buttons);
    else await sendMessage(text, buttons);
  }
  else if (data.startsWith('confirmdel:')) {
    const target = data.slice(11);
    const name = cache[target] || target;
    const res = removeCreator(target);
    await answerCallbackQuery(cq.id, `✅ ${name} हटा दिया गया!`);

    await sendMessage(`🗑️ <b>क्रिएटर ${name} (@${res.username}) सुरक्षित रूप से हट गया है।</b>\n☁️ <i>GitHub पर भी सिंक हो गया है।</i>`);
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
} catch (err) {
    console.error('[!] Error in handleCallbackQuery (recovered):', err);
    try {
      await answerCallbackQuery(cq.id, `⚠️ त्रुटि: ${err.message}`, true);
    } catch (e) {}
  }
}


// 1-Click Instant Autopilot Media Downloader
async function triggerOneClickDownload(mediaUrl, platform, actionId, senderId, preferredQuality = '720') {
  const isAudio = preferredQuality === 'audio' || preferredQuality === 'mp3';
  const qualLabel = preferredQuality === '1080' ? '1080p Full HD' : (isAudio ? 'MP3 ऑडियो' : '720p HD (फ़ास्ट)');

  const initMsg = [
    `⚡ <b>1-Click Ultra-Fast Download शुरू हो रहा है...</b>`,
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    `🔗 <code>${mediaUrl}</code>`,
    `🎯 क्वालिटी: <b>${qualLabel}</b> | 🌐 प्लेटफॉर्म: <b>${platform}</b>`,
    '⏳ <i>कृपया 5-15 सेकंड प्रतीक्षा करें, वीडियो सीधे आपकी चैट में भेजा जा रहा है...</i>'
  ].join('\n');

  const statusMsgRes = await sendMessage(initMsg);
  const statusMsgId = statusMsgRes?.result?.message_id;

  let lastProgressTime = 0;
  const onProgress = async (prog) => {
    const now = Date.now();
    if (now - lastProgressTime < 3500) return;
    lastProgressTime = now;
    if (!statusMsgId) return;

    const percent = Math.min(100, Math.max(0, Math.round(prog.percent || 0)));
    const filled = Math.min(10, Math.max(0, Math.round((percent / 100) * 10)));
    const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);

    const liveText = [
      `⏳ <b>1-Click डाउनलोड जारी है... (${platform})</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      `🎯 क्वालिटी: <b>${qualLabel}</b>`,
      `📊 प्रगति: <b>${percent}%</b> [${bar}]`,
      prog.speed ? `⚡ स्पीड: <b>${prog.speed}</b>` : '',
      prog.eta ? `⏰ शेष समय: <b>${prog.eta}</b>` : '',
      '\n<i>💡 डाउनलोड होते ही वीडियो तुरंत इसी चैट में भेज दी जाएगी।</i>'
    ].filter(Boolean).join('\n');

    try {
      await editMessage(statusMsgId, liveText);
    } catch (e) {}
  };

  try {
    const [result, aiNotes] = await Promise.all([
      downloader.downloadMedia(mediaUrl, preferredQuality, onProgress),
      summarizer.getQuickCaptionNotes(mediaUrl).catch(() => null)
    ]);

    if (result.success && result.filePath) {
      const sizeMb = (result.fileSize / (1024 * 1024)).toFixed(1);
      const captionParts = [
        `🎬 <b>${result.fileName}</b>`,
        `📦 साइज़: <b>${sizeMb} MB</b> | क्वालिटी: <b>${qualLabel}</b>`
      ];

      if (aiNotes) {
        captionParts.push('\n🧠 <b>AI 10-सेकंड Quick Notes:</b>\n' + aiNotes);
      }
      captionParts.push('\n⚡ <i>Master All-in-One 1-Click Downloader</i>');

      let fullCaption = captionParts.join('\n');
      if (fullCaption.length > 1000) fullCaption = fullCaption.slice(0, 995) + '...';

      let uploadRes = null;
      if (isAudio) {
        uploadRes = await sendAudio(result.filePath, fullCaption, result.fileName, platform);
      } else {
        uploadRes = await sendVideo(result.filePath, fullCaption);
      }

      downloader.cleanupFile(result.filePath);

      if (uploadRes && uploadRes.ok) {
        const actionButtons = [
          [
            { text: '🎵 MP3 ऑडियो निकालें', callback_data: `dl:audio:${actionId}` },
            { text: '🎬 1080p Full HD', callback_data: `dl:1080:${actionId}` }
          ],
          [
            { text: '🧠 10-सेकंड AI समरी', callback_data: `ai_sum:${actionId}` },
            { text: '➕ इस चैनल को ट्रैक करें', callback_data: `dl_add:${actionId}` }
          ]
        ];
        if (statusMsgId) {
          await editMessage(statusMsgId, `✅ <b>1-Click डाउनलोड पूर्ण! वीडियो ऊपर भेज दी गई है।</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📦 साइज़: ${sizeMb} MB | 🚀 5G Ultra-Fast`, actionButtons);
        }
      } else {
        const telegramErr = uploadRes?.description || 'Telegram पर अपलोड नहीं हो सका';
        if (statusMsgId) {
          await editMessage(statusMsgId, `❌ <b>Telegram पर भेजने में समस्या:</b>\n<code>${telegramErr}</code>`);
        }
      }
    } else {
      const sizeStr = result.fileSize ? `${(result.fileSize / 1024 / 1024).toFixed(1)} MB` : '50 MB से अधिक';
      const errorText = [
        '❌ <b>फ़ाइल साइज़ 50MB सीमा से बड़ा है!</b>',
        '━━━━━━━━━━━━━━━━━━━━━━━━━',
        `📦 अनुमानित साइज़: <b>${sizeStr}</b>`,
        '⚠️ <i>Telegram Bot API 50MB तक की वीडियो की अनुमति देता है।</i>\n',
        '👇 <b>डेटा सेवर (480p) या MP3 चुनें:</b>'
      ].join('\n');

      const retryButtons = [
        [
          { text: '📱 480p SD डाउनलोड करें', callback_data: `dl:480:${actionId}` },
          { text: '🎵 MP3 ऑडियो निकालें', callback_data: `dl:audio:${actionId}` }
        ]
      ];
      if (statusMsgId) await editMessage(statusMsgId, errorText, retryButtons);
      else await sendMessage(errorText, retryButtons);
    }
  } catch (err) {
    console.error('[!] 1-Click download error:', err.message);
    if (statusMsgId) await editMessage(statusMsgId, `❌ <b>डाउनलोड एरर:</b> ${err.message}`);
  }
}


async function handleMessage(msg) {
  try {
    const text = (msg.text || '').trim();
    const senderId = String(msg.chat?.id || msg.from?.id);
    CHAT_ID = senderId;

    // Handle Voice Notes / Audio Messages
    if (msg.voice || msg.audio) {
      const voice = msg.voice || msg.audio;
      const fileId = voice.file_id;
      const duration = voice.duration || 0;
      console.log(`[i] Received voice note (${duration}s) from ${senderId}`);

      const key = customFeatures.voiceEngine.getGroqKey();
      if (!key) {
        const promptKey = [
          `🎙️ <b>वॉयस नोट प्राप्त हुआ!</b> (अवधि: ${duration} सेकंड)`,
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          '⚡ <b>AI ट्रांसक्रिप्शन (Speech-to-Text) सेटअप:</b>',
          'इस वॉयस नोट को 1 सेकंड में टेक्स्ट में बदलने के लिए फ्री Whisper AI Key की आवश्यकता है:',
          '',
          '👉 <b>10 सेकंड में फ्री Key पाएं:</b>',
          '1️⃣ <a href="https://console.groq.com/keys">console.groq.com/keys</a> खोलें (1-क्लिक गूगल लॉगिन)',
          '2️⃣ फ्री Key कॉपी करके यहाँ चैट में भेजें: <code>/setkey gsk_xxxx</code>',
          '',
          '✨ <i>Key डालते ही आपका बॉट हर वॉयस नोट को तुरंत टेक्स्ट और समरी में बदलने लगेगा!</i>'
        ].join('\n');
        await sendMessage(promptKey);
        return;
      }

      await sendMessage('⏳ <b>वॉयस नोट प्रोसेस हो रहा है...</b> <i>(AI स्पीच-टू-टेक्स्ट ट्रांसक्रिप्शन शुरू)</i>');

      try {
        const getFileUrl = `https://api.telegram.org/bot${TOKEN}/getFile?file_id=${fileId}`;
        const fileRes = await fetch(getFileUrl).then(r => r.json());
        if (fileRes.ok && fileRes.result?.file_path) {
          const downloadUrl = `https://api.telegram.org/file/bot${TOKEN}/${fileRes.result.file_path}`;
          const downloadsDir = path.join(__dirname, 'downloads');
          if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir, { recursive: true });
          const localVoicePath = path.join(downloadsDir, `voice_${Date.now()}_${path.basename(fileRes.result.file_path)}`);

          const audioRes = await fetch(downloadUrl);
          const arrayBuffer = await audioRes.arrayBuffer();
          fs.writeFileSync(localVoicePath, Buffer.from(arrayBuffer));

          const transResult = await customFeatures.voiceEngine.transcribeAudioFile(localVoicePath);

          try { if (fs.existsSync(localVoicePath)) fs.unlinkSync(localVoicePath); } catch (e) {}

          if (transResult.ok) {
            const report = [
              '🎙️ <b>वॉयस नोट ट्रांसक्रिप्शन (Speech-to-Text):</b>',
              '━━━━━━━━━━━━━━━━━━━━━━━━━',
              `📝 <b>टेक्स्ट:</b>\n"<i>${transResult.text}</i>"`,
              '━━━━━━━━━━━━━━━━━━━━━━━━━',
              `⏱️ <b>अवधि:</b> ${duration} सेकंड | ⚡ <b>मॉडल:</b> Whisper Large v3`
            ].join('\n');
            await sendMessage(report);
          } else {
            await sendMessage(`⚠️ <b>ट्रांसक्रिप्शन में समस्या:</b> <code>${transResult.error}</code>`);
          }
        } else {
          await sendMessage('⚠️ <b>टेलीग्राम से वॉयस फाइल डाउनलोड नहीं हो सकी।</b>');
        }
      } catch (err) {
        console.error('[!] Voice handling error:', err.message);
        await sendMessage(`⚠️ <b>वॉयस नोट एरर:</b> <code>${err.message}</code>`);
      }
      return;
    }

    console.log(`[i] Message from ${senderId}: "${text}"`);

    // Check custom features / plugins first!
    const handledByCustom = await customFeatures.handleCustomFeature(text, senderId, sendMessage, { msg, sendDocument });
    if (handledByCustom) return;

    const lower = text.toLowerCase();

  if (text === '/start' || lower === 'start' || lower === 'hi' || text === '/refresh' || lower === 'refresh' || text === '/sync' || lower === 'sync') {
    await pullFromGitHub();
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
  else if (text === '/all' || lower === 'all' || text === '/file' || lower === 'file' || lower.includes('txt') || lower.includes('all list') || lower.includes('puri list')) {
    await pullFromGitHub();
    const creators = getCreatorsList();
    const caption = `📄 <b>आपके सभी ${creators.length} Instagram चैनल्स की पूरी लिस्ट:</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n📊 कुल: ${creators.length} क्रिएटर\n☁️ Cloud Synced & Ready`;
    await sendDocument(CREATORS_FILE, caption);
  }
  else if (lower.startsWith('/del ') || lower.startsWith('/remove ') || lower.startsWith('del ') || lower.startsWith('remove ')) {
    const target = text.replace(/^\/del\s+|^\/remove\s+|^del\s+|^remove\s+/i, '').trim();
    const cleanTarget = target.replace(/^@/, '').split(/[?#/]/)[0].trim();
    const cache = getNamesCache();
    const name = cache[cleanTarget] || cleanTarget;
    const res = removeCreator(cleanTarget);
    if (res.removed) {
      await sendMessage(`🗑️ <b>क्रिएटर ${name} (@${res.username}) सुरक्षित रूप से हट गया है।</b>\n☁️ <i>GitHub पर भी सिंक हो गया है।</i>`);
    } else {
      await sendMessage(`⚠️ <b>@${cleanTarget} आपकी लिस्ट में नहीं मिला।</b>`);
    }
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
  else if (text === '/remove' || lower === 'remove' || text === '/del') {
    const creators = getCreatorsList();
    const cache = getNamesCache();
    if (creators.length === 0) {
      await sendMessage('📋 लिस्ट खाली है! हटाने के लिए कोई चैनल नहीं है।');
      return;
    }
    const textPrompt = '🗑️ <b>जिस चैनल को हटाना है उस पर टैप करें:</b>';
    const buttons = creators.map((c, i) => {
      const name = cache[c] || c;
      return [{ text: `❌ ${i + 1}. ${name} (@${c})`, callback_data: `askdel:${c}` }];
    });
    buttons.push([{ text: '🔙 कैंसिल', callback_data: 'nav:refresh' }]);
    await sendMessage(textPrompt, buttons);
  }
  else if (text === '/check' || lower === 'check') {
    await runTrackerAsync();
  }
  else if (text === '/repo' || lower === 'repo' || text === '/clone' || lower === 'clone' || lower === 'videorepo') {
    waitingForRepoExtract[senderId] = true;
    delete waitingForAdd[senderId];
    const textHelp = [
      '🎥 <b>वीडियो / रील से GitHub Repo निकालें व क्लोन करें:</b>',
      '━━━━━━━━━━━━━━━━━━━━━━━━━',
      '👉 अब यहाँ किसी भी वीडियो या रील का लिंक भेजें (YouTube, Shorts, Instagram Reel, Web):',
      '\nबॉट अपने आप उसमें से रिपॉजिटरी निकालकर आपके GitHub पर फ़ोर्क व क्लोन कर देगा!'
    ].join('\n');
    const buttons = [[{ text: '🔙 मुख्य डैशबोर्ड', callback_data: 'nav:refresh' }]];
    await sendMessage(textHelp, buttons);
  }
  else {
    // 1. Check if user sent a custom time: e.g. "3:10 PM", "15: 10", "15:10", "/time 3:10 PM"
    const parsedTimes = parseTimesFromText(text);
    if (parsedTimes.length > 0 && !text.includes('instagram.com') && !text.startsWith('@')) {
      const settings = getSettings();
      settings.times = parsedTimes;
      settings.schedule = parsedTimes.join(',');
      saveSettings(settings);
      updateWindowsTaskScheduler(parsedTimes);
      syncToGitHub(`Update schedule to ${parsedTimes.join(', ')} via message`);

      const display = getScheduleDisplay(settings);
      await sendMessage(`✅ <b>अलर्ट टाइमिंग सफलतापूर्वक सेट हो गई!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\n⏰ अब बॉट रोज़ाना <b>${display}</b> पर अपने आप नई Reels चेक करेगा।\n☁️ <i>सेटिंग्स क्लाउड और Task Scheduler में सेव हो गई हैं।</i>`);
      const dash = getDashboardUI();
      await sendMessage(dash.text, dash.buttons);
      return;
    }

    // 2. Explicit Video Repo Extraction Request (via button or /repo or /clone)
    const isExplicitRepoRequest = Boolean(waitingForRepoExtract[senderId]) ||
                                  lower.startsWith('/repo ') ||
                                  lower.startsWith('/clone ') ||
                                  lower.startsWith('repo ') ||
                                  lower.startsWith('clone ');

    if (isExplicitRepoRequest) {
      delete waitingForRepoExtract[senderId];
      let cleanInput = text.replace(/^\/repo\s+|^\/clone\s+|^repo\s+|^clone\s+/i, '').trim() || text.trim();
      console.log(`[*] Explicit Video Repo Extraction requested for: ${cleanInput}`);
      await sendMessage('🔎 <b>वीडियो स्कैन शुरू!</b>\n⏳ वीडियो/रील से GitHub रिपॉजिटरी खोजी जा रही है और आपके GitHub व PC में क्लोन की जा रही है...');
      try {
        const videoEngine = getVideoEngine();
        if (videoEngine) {
          await videoEngine.processVideoOrRepo(cleanInput, senderId, sendMessage);
        } else {
          await sendMessage('⚠️ <b>Repo Cloner मॉड्यूल उपलब्ध नहीं है।</b>\nकृपया सीधे मीडिया डाउनलोड सुविधा का उपयोग करें।');
        }
      } catch (err) {
        console.error('[!] Video repo processing error:', err.message);
        await sendMessage(`❌ <b>प्रोसेसिंग में समस्या आई:</b> ${err.message}`);
      }
      const dash = getDashboardUI();
      await sendMessage(dash.text, dash.buttons);
      return;
    }

    // 2.5 Universal Media Downloader (YouTube, Instagram, Facebook, Twitter, Reddit, etc.)
    if (downloader.isMediaUrl(text)) {
      const allUrls = downloader.extractAllMediaUrls(text);
      if (allUrls.length > 1) {
        // Multi-link batch mode!
        const batchId = 'batch_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        pendingDownloads.set(batchId, {
          urls: allUrls,
          senderId,
          createdAt: Date.now()
        });

        const previewList = allUrls.slice(0, 5).map((u, idx) => `${idx + 1}️⃣ ${downloader.getPlatformName(u)}: <code>${u}</code>`).join('\n');
        const moreText = allUrls.length > 5 ? `\n<i>... और ${allUrls.length - 5} अन्य लिंक्स</i>` : '';

        const textMenu = [
          `📦 <b>मल्टीपल मीडिया लिंक्स (${allUrls.length} लिंक्स) डिटेक्ट हुए!</b>`,
          '━━━━━━━━━━━━━━━━━━━━━━━━━',
          previewList + moreText,
          '\n⚡ <i>बॉट सभी वीडियो को 5G स्पीड से एक-एक करके सीधे इसी चैट में भेजेगा।</i>\n',
          '👇 <b>सभी वीडियो के लिए डाउनलोड क्वालिटी चुनें:</b>'
        ].join('\n');

        const buttons = [
          [
            { text: `⚡ 720p HD (सभी ${allUrls.length} डाउनलोड करें)`, callback_data: `batch:720:${batchId}` },
            { text: `🎬 1080p Full HD`, callback_data: `batch:1080:${batchId}` }
          ],
          [
            { text: `📱 480p SD (डेटा सेवर)`, callback_data: `batch:480:${batchId}` },
            { text: `🎵 सभी का MP3 ऑडियो`, callback_data: `batch:audio:${batchId}` }
          ],
          [
            { text: '❌ रद्द करें', callback_data: 'nav:refresh' }
          ]
        ];

        await sendMessage(textMenu, buttons);
        return;
      }

      const mediaUrl = allUrls[0] || downloader.extractFirstMediaUrl(text);
      const platform = downloader.getPlatformName(mediaUrl);
      const actionId = 'dl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

      pendingDownloads.set(actionId, {
        url: mediaUrl,
        platform,
        senderId,
        createdAt: Date.now()
      });

      // 1-Click Instant Autopilot Media Download (Direct to Telegram with Zero Delays!)
      await triggerOneClickDownload(mediaUrl, platform, actionId, senderId, '720');
      return;
    }

    // 3. Instagram Creator / Reel / Profile / Handle (PRIORITY 1 FOR INSTAGRAM CONTENT)
    const isInstagramContent = /instagram\.com\/(?:reel|p|[A-Za-z0-9_.-]+)|@([A-Za-z0-9_.-]+)/i.test(text) ||
                               Boolean(waitingForAdd[senderId]) ||
                               lower.startsWith('/add ') ||
                               lower.startsWith('add ');

    if (isInstagramContent) {
      console.log(`[*] Processing Instagram Creator / Reel: ${text}`);
      const { creators, repos } = await extractCreatorsFromText(text, senderId);

      if (creators.length > 0) {
        delete waitingForAdd[senderId];
        const { addedList, alreadyExistList } = await addMultipleCreators(creators);
        const cache = getNamesCache();
        const reportLines = ['✨ <b>Instagram क्रिएटर परिणाम (Results):</b>\n'];

        if (addedList.length > 0) {
          reportLines.push(`✅ <b>सफलतापूर्वक जोड़ा गया (${addedList.length}):</b>`);
          const catCache = getCategoriesCache();
          addedList.forEach((c, idx) => {
            const name = cache[c] || c;
            const cat = catCache[c] || 'Tech & Gadgets';
            reportLines.push(`  ${idx + 1}. <b>${name}</b> (<a href="https://www.instagram.com/${c}/">@${c}</a>)`);
            reportLines.push(`     🏷️ <i>कैटेगरी: ${cat}</i>`);
          });
          reportLines.push('\n☁️ <i>GitHub और आपके PC दोनों पर ऑटोमैटिकली सिंक हो गया है।</i>\n');
        }

        if (alreadyExistList.length > 0) {
          reportLines.push(`ℹ️ <b>पहले से मौजूद है (${alreadyExistList.length}):</b>\n` + alreadyExistList.map(c => `• ${cache[c] || c} (<a href="https://www.instagram.com/${c}/">@${c}</a>)`).join('\n') + '\n');
        }

        await sendMessage(reportLines.join('\n'));

        // If this Reel mentions a GitHub repository or is a Reel/Post, auto-scan & clone!
        const isReelUrl = /instagram\.com\/(?:reel|p)\//i.test(text);
        const videoEngine = getVideoEngine();
        if (videoEngine) {
          if (repos.length > 0) {
            console.log(`[*] Reel mentions GitHub repo (${repos.join(', ')}), auto-cloning...`);
            try {
              for (const repoUrl of repos) {
                await videoEngine.processVideoOrRepo(repoUrl, senderId);
              }
            } catch (err) {
              console.error('[!] Error auto-cloning repo from Reel:', err.message);
            }
          } else if (isReelUrl) {
            console.log(`[*] Scanning Reel content for GitHub tools/repositories...`);
            try {
              await videoEngine.processVideoOrRepo(text, senderId);
            } catch (err) {
              console.error('[!] Error scanning Reel:', err.message);
            }
          }
        }

        const dash = getDashboardUI();
        await sendMessage(dash.text, dash.buttons);
        return;
      } else if (text.includes('instagram.com') || waitingForAdd[senderId]) {
        delete waitingForAdd[senderId];
        await sendMessage('⚠️ <b>Instagram क्रिएटर नहीं मिल सका!</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━\nकृपया क्रिएटर का यूजरनेम सीधे भेजें, जैसे:\n<code>@username</code> या <code>username</code>');
        const dash = getDashboardUI();
        await sendMessage(dash.text, dash.buttons);
        return;
      }
    }

    // 3. Universal Video & Repo Auto-Cloner (YouTube, Web, direct GitHub links)
    const isYouTube = /(?:youtube\.com|youtu\.be)/i.test(text);
    const hasGitHubMention = /github\.com[\\\/]+[a-zA-Z0-9_.-]+[\\\/]+[a-zA-Z0-9_.-]+/i.test(text);
    const isOtherTechUrl = !text.includes('instagram.com') && /https?:\/\/[^\s]+/i.test(text);

    if (hasGitHubMention || isYouTube || isOtherTechUrl) {
      console.log(`[*] Received Universal Link/Repo from Telegram: ${text}`);
      const videoEngine = getVideoEngine();
      if (videoEngine) {
        try {
          await videoEngine.processVideoOrRepo(text, senderId, sendMessage);
        } catch (err) {
          console.error('[!] Video repo processing error:', err.message);
          await sendMessage(`❌ <b>प्रोसेसिंग में समस्या आई:</b> ${err.message}`);
        }
      } else {
        await sendMessage('⚠️ <b>Repo Cloner मॉड्यूल उपलब्ध नहीं है।</b>');
      }
      const dash = getDashboardUI();
      await sendMessage(dash.text, dash.buttons);
      return;
    }

    // 4. Direct Clone Command: /clone <name_or_url> or clone <name_or_url>
    if (lower.startsWith('/clone ') || lower.startsWith('clone ')) {
      const q = text.replace(/^\/clone\s+|^clone\s+/i, '').trim();
      if (q) {
        try {
          const videoEngine = getVideoEngine();
          if (videoEngine) {
            await videoEngine.processVideoOrRepo(q, senderId, sendMessage);
          } else {
            await sendMessage('⚠️ <b>Repo Cloner मॉड्यूल उपलब्ध नहीं है।</b>');
          }
        } catch (err) {
          await sendMessage(`❌ <b>समस्या आई:</b> ${err.message}`);
        }
        const dash = getDashboardUI();
        await sendMessage(dash.text, dash.buttons);
        return;
      }
    }

    // 5. Default: Show Dashboard
    const dash = getDashboardUI();
    await sendMessage(dash.text, dash.buttons);
  }
} catch (err) {
    console.error('[!] Top-level error in handleMessage (recovered):', err);
    try {
      await sendMessage(`⚠️ <b>अनपेक्षित त्रुटि:</b> <code>${err.message}</code>\n💡 <i>बॉट पूरी तरह सुरक्षित है और चालू रहेगा।</i>`);
    } catch (e) {}
  }
}

let offset = 0;

async function pollUpdates() {
  console.log('[*] Instagram Reels Telegram Bot Daemon PRO is starting...');

  // Wait for network/internet connection on PC startup
  let online = false;
  while (!online) {
    try {
      const ping = await fetch(`https://api.telegram.org/bot${TOKEN}/getMe`, { signal: AbortSignal.timeout(6000) });
      if (ping.ok) {
        console.log('[✓] Telegram API connected successfully!');
        online = true;
      }
    } catch (e) {
      console.log('[!] Network still offline or reconnecting, waiting 3s...');
      await new Promise(r => setTimeout(r, 3000));
    }
  }

  console.log('[*] Instagram Reels Telegram Bot Daemon PRO is RUNNING and polling updates...');

  // Auto-register Telegram official '/' popup commands menu
  registerTelegramBotCommands().catch(e => console.error('[!] Commands registration error:', e.message));

  // Start name check in background without blocking polling
  ensureAllCreatorNames().catch(e => console.error('[!] Initial name check error:', e.message));

  // Start internal minute-by-minute schedule runner
  startScheduleChecker();

  // Storage Auto-Clean: clean old temporary files on startup & every 5 minutes
  downloader.cleanAllOldDownloads(2);
  setInterval(() => {
    downloader.cleanAllOldDownloads(2);
  }, 300000);

  // Auto-sync with GitHub repository every 60 seconds
  setInterval(async () => {
    try {
      await pullFromGitHub();
    } catch (e) {}
  }, 60000);

  // Liveness Heartbeat for Immortal Watchdog (updated every 15s)
  const HEARTBEAT_FILE = path.join(__dirname, 'heartbeat.txt');
  try { fs.writeFileSync(HEARTBEAT_FILE, String(Date.now()), 'utf8'); } catch (e) {}
  setInterval(() => {
    try {
      fs.writeFileSync(HEARTBEAT_FILE, String(Date.now()), 'utf8');
    } catch (e) {}
  }, 15000);

  // Memory Sweeper: Clean pending downloads older than 1 hour
  setInterval(() => {
    try {
      const now = Date.now();
      for (const [id, it] of pendingDownloads.entries()) {
        if (it.createdAt && now - it.createdAt > 3600000) {
          pendingDownloads.delete(id);
        }
      }
    } catch (e) {}
  }, 300000);

  // Natural Language Smart Reminder background ticking worker
  reminderEngine.startReminderTick(sendMessage);

  // Daily Morning 6:00 AM Wakeup & Motivation background ticking worker
  wakeupEngine.startWakeupChecker(sendMessage);
  
  while (true) {
    try {
      const url = `https://api.telegram.org/bot${TOKEN}/getUpdates?offset=${offset}&timeout=25`;
      const res = await fetch(url, { signal: AbortSignal.timeout(35000) });
      const data = await res.json();

      if (!data.ok) {
        console.warn(`[!] Telegram getUpdates returned ok:false (${data.description || 'unknown'}). Backing off 3s...`);
        await new Promise(r => setTimeout(r, 3000));
        continue;
      }

      if (Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          console.log(`[i] Update received: ID ${update.update_id}`);
          if (update.callback_query) {
            handleCallbackQuery(update.callback_query).catch(e => console.error('[!] Callback error:', e));
          } else if (update.message) {
            handleMessage(update.message).catch(e => console.error('[!] Message error:', e));
          }
        }
      }
    } catch (e) {
      console.error('[!] Polling error:', e.message);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

// Master Immortal Runner: If pollUpdates ever exits, restart it automatically!
async function startDaemon() {
  while (true) {
    try {
      await pollUpdates();
    } catch (err) {
      console.error('[!] Master polling loop crashed (auto-recovering in 2s):', err.message);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

startDaemon();
