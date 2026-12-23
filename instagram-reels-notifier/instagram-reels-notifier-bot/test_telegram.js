// Test script to verify Telegram credentials
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.json');

if (!fs.existsSync(configPath)) {
  console.log('[!] config.json not found!');
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const token = config.telegram_bot_token;
const chatId = config.telegram_chat_id;

if (!token || token.includes('YOUR_TELEGRAM_BOT_TOKEN') || !chatId || chatId.includes('YOUR_TELEGRAM_CHAT_ID')) {
  console.log('[!] Please enter your actual Telegram Bot Token and Chat ID in config.json first!');
  process.exit(1);
}

console.log('[*] Testing connection to Telegram Bot API...');

fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: chatId,
    text: '🚀 <b>Instagram Reel Notifier Connected!</b>\n\nYour Telegram bot is successfully configured and ready to receive Reel alerts.',
    parse_mode: 'HTML'
  })
})
  .then(res => res.json())
  .then(data => {
    if (data.ok) {
      console.log('[✓] SUCCESS! Test message sent to your Telegram phone app.');
    } else {
      console.log('[✗] ERROR from Telegram:', data);
    }
  })
  .catch(err => {
    console.error('[!] Network error:', err.message);
  });
