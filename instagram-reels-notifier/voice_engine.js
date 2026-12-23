const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const KEY_FILE = path.join(__dirname, 'groq_key.txt');

function getGroqKey() {
  if (process.env.GROQ_API_KEY) return process.env.GROQ_API_KEY.trim();
  if (fs.existsSync(KEY_FILE)) {
    try {
      return fs.readFileSync(KEY_FILE, 'utf8').trim();
    } catch (e) {}
  }
  return null;
}

function setGroqKey(key) {
  fs.writeFileSync(KEY_FILE, (key || '').trim(), 'utf8');
}

async function transcribeAudioFile(inputFilePath) {
  const key = getGroqKey();
  if (!key) {
    return {
      ok: false,
      needKey: true,
      message: 'Groq API Key not configured'
    };
  }

  if (!fs.existsSync(inputFilePath)) {
    return { ok: false, error: 'Audio file not found' };
  }

  // Convert to mp3 if needed using ffmpeg
  let targetFile = inputFilePath;
  let tempConverted = null;

  try {
    if (!inputFilePath.endsWith('.mp3') && !inputFilePath.endsWith('.wav')) {
      tempConverted = path.join(__dirname, 'downloads', `voice_${Date.now()}.mp3`);
      const downloadsDir = path.join(__dirname, 'downloads');
      if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir, { recursive: true });

      execSync(`ffmpeg -y -i "${inputFilePath}" -ar 16000 -ac 1 -b:a 64k "${tempConverted}"`, {
        timeout: 20000,
        stdio: 'ignore'
      });
      if (fs.existsSync(tempConverted)) {
        targetFile = tempConverted;
      }
    }

    const fileBuffer = fs.readFileSync(targetFile);
    const fileName = path.basename(targetFile);

    const formData = new FormData();
    formData.append('file', new Blob([fileBuffer], { type: 'audio/mpeg' }), fileName);
    formData.append('model', 'whisper-large-v3-turbo');
    formData.append('response_format', 'json');

    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`
      },
      body: formData,
      signal: AbortSignal.timeout(30000)
    });

    const data = await res.json().catch(() => null);

    if (tempConverted && fs.existsSync(tempConverted)) {
      try { fs.unlinkSync(tempConverted); } catch (e) {}
    }

    if (res.ok && data?.text) {
      return { ok: true, text: data.text.trim() };
    }

    const errMsg = data?.error?.message || `HTTP ${res.status}`;
    return { ok: false, error: errMsg };
  } catch (e) {
    if (tempConverted && fs.existsSync(tempConverted)) {
      try { fs.unlinkSync(tempConverted); } catch (err) {}
    }
    return { ok: false, error: e.message };
  }
}

module.exports = {
  getGroqKey,
  setGroqKey,
  transcribeAudioFile
};
