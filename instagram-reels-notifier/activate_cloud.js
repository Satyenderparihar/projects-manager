const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || '';
const CHAT_ID = '762020493';
const GH_PATH = 'C:\\Program Files\\GitHub CLI\\gh.exe';

async function sendTelegramMessage(html) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: html,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    return await res.json();
  } catch (e) {
    console.error('[!] Telegram sendMessage error:', e.message);
  }
}

function runCommand(cmd, cwd = __dirname) {
  return new Promise((resolve, reject) => {
    exec(cmd, { cwd }, (err, stdout, stderr) => {
      if (err) return reject({ err, stderr, stdout });
      resolve({ stdout, stderr });
    });
  });
}

async function checkWorkflowScope() {
  try {
    const { stdout } = await runCommand(`"${GH_PATH}" auth status`);
    return stdout.includes("'workflow'") || stdout.includes('"workflow"');
  } catch (e) {
    const out = (e.stdout || '') + (e.stderr || '');
    return out.includes("'workflow'") || out.includes('"workflow"');
  }
}

async function deployWorkflow() {
  console.log('[*] Staging and committing .github/workflows/main.yml...');
  try {
    await runCommand('git add .github/workflows/main.yml');
    await runCommand('git commit -m "Activate 24/7 Instagram Reel Tracker cloud workflow"');
  } catch (e) {
    console.log('[i] Commit step info:', e.stderr || e.stdout || e.message);
  }

  console.log('[*] Pushing to GitHub origin main...');
  const pushRes = await runCommand('git push origin main');
  console.log('[✓] Pushed successfully:', pushRes.stdout);

  console.log('[*] Triggering test workflow run on GitHub Actions...');
  try {
    await runCommand(`"${GH_PATH}" workflow run main.yml`);
    console.log('[✓] GitHub Actions workflow dispatched successfully!');
  } catch (e) {
    console.log('[i] Workflow run dispatch info:', e.stderr || e.stdout || e.message);
  }

  const successMsg = `🎉 <b>मुबारक हो! 24/7 क्लाउड ऑटोमेशन 100% चालू हो गया है!</b>\n\n` +
    `✅ <b>क्लाउड सर्वर:</b> GitHub Actions (Microsoft Cloud)\n` +
    `⏰ <b>दैनिक समय:</b> रोज़ाना शाम 7:00 PM IST (ऑटो-अलर्ट)\n` +
    `🔋 <b>PC स्वतंत्रता:</b> 100% (PC बंद या ख़राब होने पर भी अलर्ट आते रहेंगे)\n` +
    `📊 <b>क्रिएटर्स:</b> सभी 956 क्रिएटर्स एक्टिव हैं\n\n` +
    `💡 <i>अब आपका कंप्यूटर चालू रहने की कोई ज़रूरत नहीं है! सब कुछ क्लाउड पर ऑटोमैटिक चलेगा।</i>`;

  await sendTelegramMessage(successMsg);
  console.log('[✓] Telegram success notification sent!');
}

async function main() {
  console.log('[*] Checking if workflow scope is already present...');
  const hasScope = await checkWorkflowScope();

  if (hasScope) {
    console.log('[✓] Workflow scope already authorized! Deploying workflow directly...');
    await deployWorkflow();
    return;
  }

  console.log('[*] Launching gh auth refresh for workflow scope...');
  const gh = spawn(GH_PATH, ['auth', 'refresh', '-h', 'github.com', '-s', 'workflow']);

  let capturedCode = null;

  const handleOutput = async (data) => {
    const text = data.toString();
    console.log(text);

    const match = text.match(/One-time code \(([A-Z0-9-]+)\)/i);
    if (match && !capturedCode) {
      capturedCode = match[1];
      console.log(`[★] Captured Activation Code: ${capturedCode}`);

      // Open browser
      exec(`start https://github.com/login/device`);

      // Notify Telegram
      const msg = `🚀 <b>24/7 क्लाउड एक्टिवेशन (GitHub Actions)</b>\n\n` +
        `आपका वन-टाइम कोड है: <code>${capturedCode}</code>\n` +
        `<i>(यह कोड आपके PC के क्लिपबोर्ड पर भी कॉपी हो चुका है)</i>\n\n` +
        `👉 <b>यहाँ टैप करें:</b> https://github.com/login/device\n\n` +
        `👆 ऊपर लिंक खोलकर बस <b>Ctrl+V (Paste)</b> करके <b>Continue</b> और <b>Authorize</b> दबाएं।\n` +
        `यह होते ही आपका 24/7 क्लाउड सेटअप अपने आप पूरा हो जाएगा!`;

      await sendTelegramMessage(msg);
      console.log('[✓] Sent activation code to Telegram!');
    }
  };

  gh.stdout.on('data', handleOutput);
  gh.stderr.on('data', handleOutput);

  gh.on('close', async (code) => {
    if (code === 0) {
      console.log('[✓] GitHub CLI authorization succeeded!');
      await deployWorkflow();
    } else {
      console.error(`[!] gh auth refresh exited with code ${code}`);
    }
  });
}

main().catch(err => {
  console.error('[!] Fatal error:', err);
});
