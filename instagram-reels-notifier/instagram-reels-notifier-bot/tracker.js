const fs = require('fs');
const path = require('path');

const CREATORS_FILE = path.join(__dirname, 'creators.txt');
const LAST_SEEN_FILE = path.join(__dirname, 'last_seen.json');
const CONFIG_FILE = path.join(__dirname, 'config.json');
const SETTINGS_FILE = path.join(__dirname, 'settings.json');
const NAMES_CACHE_FILE = path.join(__dirname, 'names_cache.json');

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:130.0) Gecko/20100101 Firefox/130.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 Edg/128.0.0.0'
];

function getRandomUA() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

function loadCredentials() {
  let token = process.env.TELEGRAM_BOT_TOKEN;
  let chatId = process.env.TELEGRAM_CHAT_ID;

  if ((!token || !chatId) && fs.existsSync(CONFIG_FILE)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      token = token || cfg.telegram_bot_token;
      chatId = chatId || cfg.telegram_chat_id;
    } catch (e) {
      console.error('[!] Error loading config.json:', e.message);
    }
  }

  token = token || process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || '';
  chatId = chatId || '762020493';

  return { token, chatId };
}

async function fetchReelDetails(shortcode) {
  try {
    const res = await fetch(`https://www.instagram.com/reel/${shortcode}/`, {
      headers: {
        'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
      }
    });
    const html = await res.text();

    const imgMatch = html.match(/property="og:image"\s+content="([^"]+)"/) || html.match(/content="([^"]+)"\s+property="og:image"/);
    const titleMatch = html.match(/property="og:title"\s+content="([^"]+)"/) || html.match(/content="([^"]+)"\s+property="og:title"/);

    let imageUrl = imgMatch ? imgMatch[1].replace(/&amp;/g, '&') : null;
    let rawTitle = titleMatch ? titleMatch[1] : '';

    let title = '';
    const qMatch = rawTitle.match(/:\s*&quot;([\s\S]*?)&quot;/);
    if (qMatch) {
      title = qMatch[1].split('\n')[0].trim();
    } else {
      title = rawTitle.replace(/&quot;/g, '').replace(/&#x2022;.*/, '').trim();
    }

    title = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#064;/g, '@');

    return { imageUrl, title };
  } catch (e) {
    return { imageUrl: null, title: '' };
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function sendTelegramAlert(token, chatId, username, shortcode, caption = '') {
  const reelUrl = `https://www.instagram.com/reel/${shortcode}/`;

  let realName = username;
  try {
    if (fs.existsSync(NAMES_CACHE_FILE)) {
      const cache = JSON.parse(fs.readFileSync(NAMES_CACHE_FILE, 'utf8'));
      if (cache[username]) realName = cache[username];
    }
  } catch (e) {}

  // Fetch rich thumbnail image & actual Reel title from OpenGraph
  const details = await fetchReelDetails(shortcode);
  let displayTitle = details.title || (caption ? caption.slice(0, 120) : 'नई Reel');
  if (displayTitle.length > 280) {
    displayTitle = displayTitle.slice(0, 277) + '...';
  }

  const safeTitle = escapeHtml(displayTitle);
  const safeRealName = escapeHtml(realName);

  const captionText = [
    `🎬 <b>${safeTitle}</b>`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 <b>क्रिएटर:</b> <b>${safeRealName}</b> (<a href="https://www.instagram.com/${username}/">@${username}</a>)`,
    `\n🔗 <a href="${reelUrl}">यहाँ टैप करके Reel देखें</a>`
  ].join('\n');

  const inlineKeyboard = [[{ text: '🎬 1-क्लिक: Reel देखें', url: reelUrl }]];

  // If rich thumbnail image is available, send as rich card (sendPhoto)!
  if (details.imageUrl) {
    try {
      const photoUrl = `https://api.telegram.org/bot${token}/sendPhoto`;
      const res = await fetch(photoUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: details.imageUrl,
          caption: captionText,
          parse_mode: 'HTML',
          reply_markup: { inline_keyboard: inlineKeyboard }
        })
      });
      const data = await res.json();
      if (data.ok) {
        console.log(`[✓] Rich Photo Alert sent for @${username} (${shortcode})`);
        return true;
      }
    } catch (e) {
      console.log('[!] sendPhoto failed, falling back to sendMessage:', e.message);
    }
  }

  // Fallback to text message if photo fails
  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: captionText,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
        reply_markup: { inline_keyboard: inlineKeyboard }
      })
    });
    const data = await res.json();
    return data.ok;
  } catch (err) {
    console.error(`[!] Failed to send alert:`, err.message);
    return false;
  }
}

let isSearchRateLimited = false;
let rateLimitCooldownUntil = 0;

async function getLatestReels(username) {
  const reelsFound = [];
  const seen = new Set();

  // If rate-limited recently, check if cooldown has passed
  if (isSearchRateLimited && Date.now() < rateLimitCooldownUntil) {
    // Search engine cooldown active, skip DDG queries to protect IP
  } else {
    isSearchRateLimited = false;
    const queries = [
      `site:instagram.com/reel/ ${username}`,
      `site:instagram.com/${username}/reel/`,
      `site:instagram.com/reel/ "${username}"`
    ];

    for (const q of queries) {
      try {
        const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
        const res = await fetch(searchUrl, {
          headers: {
            'User-Agent': getRandomUA(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Sec-Ch-Ua-Mobile': '?0',
            'Sec-Ch-Ua-Platform': '"Windows"'
          },
          signal: AbortSignal.timeout(10000)
        });

        if (res.status === 200) {
          const html = await res.text();
          const regex = /instagram\.com\/reel\/([A-Za-z0-9_-]{10,13})/g;
          let match;
          while ((match = regex.exec(html)) !== null) {
            const code = match[1];
            if (!seen.has(code)) {
              seen.add(code);
              reelsFound.push({ shortcode: code, caption: '' });
            }
          }
        } else if (res.status === 202 || res.status === 429) {
          isSearchRateLimited = true;
          rateLimitCooldownUntil = Date.now() + 90000; // 90 seconds cooldown
          break; // Stop querying DDG immediately to allow cooldown
        }
      } catch (e) {}

      if (reelsFound.length > 0) break;
      await sleep(1500 + Math.floor(Math.random() * 1000));
    }
  }

  // Fallback: Direct Instagram Web Profile API (if available)
  if (reelsFound.length === 0) {
    try {
      const headers = {
        'User-Agent': getRandomUA(),
        'X-IG-App-ID': '936619743392459',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': '*/*',
        'Referer': `https://www.instagram.com/${username}/`
      };
      const res = await fetch(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`, {
        headers,
        signal: AbortSignal.timeout(10000)
      });
      if (res.status === 200) {
        const data = await res.json();
        const edges = data?.data?.user?.edge_owner_to_timeline_media?.edges || [];
        for (const edge of edges) {
          const node = edge.node;
          if (node.is_video || node.__typename === 'GraphVideo') {
            const code = node.shortcode;
            const caption = node.edge_media_to_caption?.edges?.[0]?.node?.text || '';
            if (code && !seen.has(code)) {
              seen.add(code);
              reelsFound.push({ shortcode: code, caption });
            }
          }
        }
      }
    } catch (e) {}
  }

  return reelsFound;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkUsernameRedirect(username) {
  try {
    const res = await fetch(`https://www.instagram.com/${username}/`, {
      headers: {
        'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
      },
      redirect: 'follow'
    });
    if (res.status === 200) {
      const html = await res.text();
      const ogUrlMatch = html.match(/property="og:url"\s+content="https:\/\/www\.instagram\.com\/([A-Za-z0-9_.-]+)\/?"/);
      const androidMatch = html.match(/property="al:android:url"\s+content="https:\/\/instagram\.com\/_u\/([A-Za-z0-9_.-]+)\/?"/);
      const current = (ogUrlMatch ? ogUrlMatch[1] : null) || (androidMatch ? androidMatch[1] : null);
      if (current && current.toLowerCase() !== username.toLowerCase()) {
        return current;
      }
    }
  } catch (e) {}
  return username;
}

async function main() {
  console.log('='.repeat(50));
  console.log('🚀 Starting Instagram Reel Notifier');
  console.log('='.repeat(50));

  const { token, chatId } = loadCredentials();
  if (!token || !chatId) {
    console.error('[!] Missing Telegram Token or Chat ID!');
    process.exit(1);
  }

  if (!fs.existsSync(CREATORS_FILE)) {
    console.error(`[!] creators.txt not found at ${CREATORS_FILE}`);
    process.exit(1);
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

  const rawLines = fs.readFileSync(CREATORS_FILE, 'utf8').split('\n');
  const creators = [];
  for (const l of rawLines) {
    const c = cleanCreatorEntry(l);
    if (c && !creators.includes(c)) creators.push(c);
  }

  if (creators.length === 0) {
    console.log('[i] creators.txt is empty.');
    return;
  }

  console.log(`[*] Loaded ${creators.length} creator(s).`);

  let lastSeen = {};
  if (fs.existsSync(LAST_SEEN_FILE)) {
    try {
      lastSeen = JSON.parse(fs.readFileSync(LAST_SEEN_FILE, 'utf8'));
    } catch (e) {
      lastSeen = {};
    }
  }

  let mutedList = [];
  if (fs.existsSync(SETTINGS_FILE)) {
    try {
      const s = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
      mutedList = s.muted || [];
    } catch (e) {}
  }

  let totalAlerts = 0;

  for (let i = 0; i < creators.length; i++) {
    const creator = creators[i];

    if (mutedList.includes(creator)) {
      console.log(`\n[${i + 1}/${creators.length}] @${creator} [⏸️ Muted] - Skipping`);
      continue;
    }

    console.log(`\n[${i + 1}/${creators.length}] Checking @${creator}...`);
    let currentUsername = creator;
    try {
      let reels = await getLatestReels(currentUsername);

      if (!reels || reels.length === 0) {
        // Auto-check if creator changed their username!
        const redirected = await checkUsernameRedirect(currentUsername);
        if (redirected && redirected.toLowerCase() !== currentUsername.toLowerCase()) {
          console.log(`    [🔄] Username changed detected: @${currentUsername} -> @${redirected}`);
          const retry = await getLatestReels(redirected);
          if (retry && retry.length > 0) {
            reels = retry;
            if (lastSeen[currentUsername]) {
              lastSeen[redirected] = lastSeen[currentUsername];
              delete lastSeen[currentUsername];
            }
            currentUsername = redirected;
          }
        }
      }

      if (!reels || reels.length === 0) {
        console.log(`    [-] No new reels found for @${currentUsername}`);
        await sleep(3000);
        continue;
      }

      const latest = reels[0];
      const latestCode = latest.shortcode;
      const caption = latest.caption || '';
      const previousCode = lastSeen[currentUsername];

      if (!previousCode) {
        console.log(`    [!] First reel found for @${currentUsername}! Sending alert (${latestCode})...`);
        const ok = await sendTelegramAlert(token, chatId, currentUsername, latestCode, caption);
        if (ok) {
          lastSeen[currentUsername] = latestCode;
          totalAlerts++;
          await sleep(1500);
        } else {
          lastSeen[currentUsername] = latestCode;
        }
      } else if (previousCode !== latestCode) {
        console.log(`    [!] NEW REEL DETECTED for @${currentUsername}! (${previousCode} -> ${latestCode})`);
        const ok = await sendTelegramAlert(token, chatId, currentUsername, latestCode, caption);
        if (ok) {
          lastSeen[currentUsername] = latestCode;
          totalAlerts++;
          await sleep(1500); // Flood control safety
        }
      } else {
        console.log(`    [✓] Up to date (${latestCode})`);
      }
    } catch (err) {
      console.error(`    [!] Error checking @${currentUsername}:`, err.message);
    }

    await sleep(3500);
  }

  try {
    fs.writeFileSync(LAST_SEEN_FILE, JSON.stringify(lastSeen, null, 2), 'utf8');
  } catch (e) {
    console.error('[!] Error saving last_seen.json:', e.message);
  }

  console.log('\n' + '='.repeat(50));
  console.log(`🎉 Finished! Sent ${totalAlerts} new alert(s).`);
  console.log('='.repeat(50));
}

main();
