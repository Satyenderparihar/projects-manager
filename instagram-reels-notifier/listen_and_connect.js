const fs = require('fs');
const path = require('path');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || '';
const CONFIG_PATH = path.join(__dirname, 'config.json');

async function checkAndConnect() {
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates`);
    const data = await res.json();

    if (!data.ok || !data.result || data.result.length === 0) {
      console.log('NO_UPDATES_YET');
      return false;
    }

    // Get the latest message
    const lastUpdate = data.result[data.result.length - 1];
    const chatId = lastUpdate.message?.chat?.id || lastUpdate.my_chat_member?.chat?.id;

    if (!chatId) {
      console.log('NO_CHAT_ID');
      return false;
    }

    // Update config.json
    const config = {
      telegram_bot_token: TOKEN,
      telegram_chat_id: String(chatId)
    };
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');

    // Send welcome message
    const sendRes = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: '🎉 <b>Instagram Reel Notifier Connected Successfully!</b>\n\nबधाई हो! आपका Telegram बॉट पूरी तरह कनेक्ट हो चुका है। अब जब भी आपके पसंदीदा क्रिएटर्स कोई नई Reel डालेंगे, लिंक सीधे यहाँ आ जाएगा!',
        parse_mode: 'HTML'
      })
    });
    const sendData = await sendRes.json();
    console.log('SUCCESS_CONNECTED_CHAT_ID:', chatId);
    return true;
  } catch (err) {
    console.error('ERROR:', err.message);
    return false;
  }
}

checkAndConnect();
