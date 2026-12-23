const fs = require('fs');
const path = require('path');

const SESSIONS_FILE = path.join(__dirname, 'tempmail_sessions.json');
const activePollers = new Map(); // userId -> intervalId

function loadSessions() {
  if (!fs.existsSync(SESSIONS_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function saveSessions(sessions) {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8');
  } catch (e) {
    console.error('[!] Failed to save tempmail sessions:', e.message);
  }
}

function extractOTP(subject = '', body = '') {
  const text = (subject + ' ' + body).replace(/<[^>]+>/g, ' ');
  // Match keyword near digits
  const m1 = text.match(/(?:otp|code|verification|pin|password|token|login)[^\d]{0,25}(\b\d{4,8}\b)/i);
  if (m1) return m1[1];
  // Match any 4 to 8 digit standalone code
  const m2 = text.match(/\b\d{4,8}\b/);
  return m2 ? m2[0] : null;
}

async function createNewMailbox(userId) {
  try {
    const res = await fetch('https://api.guerrillamail.com/ajax.php?f=get_email_address', {
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) throw new Error(`GuerrillaMail returned HTTP ${res.status}`);
    const data = await res.json();
    if (!data.email_addr || !data.sid_token) throw new Error('Invalid email payload received');

    const sessions = loadSessions();
    sessions[userId] = {
      email: data.email_addr,
      sid_token: data.sid_token,
      alias: data.alias || '',
      created_at: Date.now(),
      seen_mail_ids: []
    };
    saveSessions(sessions);
    return sessions[userId];
  } catch (e) {
    console.error('[!] Error creating temp mailbox:', e.message);
    throw e;
  }
}

function getSession(userId) {
  const sessions = loadSessions();
  return sessions[userId] || null;
}

async function checkInbox(userId) {
  const session = getSession(userId);
  if (!session || !session.sid_token) return { ok: false, error: 'NO_SESSION' };

  try {
    const url = `https://api.guerrillamail.com/ajax.php?f=check_email&seq=0&sid_token=${session.sid_token}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = data.list || [];

    // Filter out Guerrilla Mail welcome email
    const realEmails = list.filter(m => {
      const from = (m.mail_from || '').toLowerCase();
      const sub = (m.mail_subject || '').toLowerCase();
      return !from.includes('guerrillamail.com') && !sub.includes('welcome to guerrilla');
    });

    return {
      ok: true,
      email: session.email,
      total_count: realEmails.length,
      emails: realEmails,
      all_count: list.length
    };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

async function fetchEmailDetails(userId, mailId) {
  const session = getSession(userId);
  if (!session || !session.sid_token) return null;

  try {
    const url = `https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${mailId}&sid_token=${session.sid_token}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const data = await res.json();

    const cleanBody = (data.mail_body || '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const otp = extractOTP(data.mail_subject, cleanBody);

    return {
      mail_id: data.mail_id,
      mail_from: data.mail_from,
      mail_subject: data.mail_subject,
      mail_date: data.mail_date,
      body: cleanBody.slice(0, 1000),
      otp
    };
  } catch (e) {
    console.error('[!] Error fetching email details:', e.message);
    return null;
  }
}

function startAutoWatcher(userId, sendMessage) {
  // Stop existing poller for user if any
  stopAutoWatcher(userId);

  let polls = 0;
  const maxPolls = 75; // 75 * 8s = 600s = 10 minutes

  const poller = setInterval(async () => {
    polls++;
    if (polls > maxPolls) {
      stopAutoWatcher(userId);
      return;
    }

    try {
      const inbox = await checkInbox(userId);
      if (!inbox.ok || !inbox.emails || inbox.emails.length === 0) return;

      const sessions = loadSessions();
      const session = sessions[userId];
      if (!session) {
        stopAutoWatcher(userId);
        return;
      }

      session.seen_mail_ids = session.seen_mail_ids || [];

      for (const mail of inbox.emails) {
        const mailId = String(mail.mail_id);
        if (!session.seen_mail_ids.includes(mailId)) {
          session.seen_mail_ids.push(mailId);
          saveSessions(sessions);

          // Fetch full email and OTP
          const details = await fetchEmailDetails(userId, mailId);
          if (details) {
            const lines = [
              '🔔 <b>नया ईमेल / OTP प्राप्त हुआ!</b>',
              '━━━━━━━━━━━━━━━━━━━━━━━━━',
              `📬 <b>ईमेल आईडी:</b> <code>${session.email}</code>`,
              `👤 <b>प्रेषक (From):</b> <b>${details.mail_from}</b>`,
              `📌 <b>विषय (Subject):</b> <b>${details.mail_subject}</b>`
            ];

            if (details.otp) {
              lines.push('', `🔑 <b>आपका OTP कोड:</b> <code>${details.otp}</code> ⚡`);
            }

            lines.push('', '📝 <b>ईमेल सारांश:</b>', `<i>${details.body.slice(0, 300)}...</i>`);

            const buttons = [
              [
                { text: '🔄 इनबॉक्स रीफ्रेश', callback_data: 'tempmail:check' },
                { text: '📨 नया ईमेल बनाएं', callback_data: 'tempmail:new' }
              ]
            ];

            await sendMessage(lines.join('\n'), buttons);
          }
        }
      }
    } catch (e) {
      console.error('[!] Poller error:', e.message);
    }
  }, 8000);

  activePollers.set(userId, poller);
}

function stopAutoWatcher(userId) {
  if (activePollers.has(userId)) {
    clearInterval(activePollers.get(userId));
    activePollers.delete(userId);
  }
}

module.exports = {
  createNewMailbox,
  getSession,
  checkInbox,
  fetchEmailDetails,
  extractOTP,
  startAutoWatcher,
  stopAutoWatcher
};
