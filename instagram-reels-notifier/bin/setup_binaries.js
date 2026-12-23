const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const binDir = path.join(__dirname, '..', 'bin');
if (!fs.existsSync(binDir)) {
  fs.mkdirSync(binDir, { recursive: true });
}

const ytdlpPath = path.join(binDir, 'yt-dlp');

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download: status ${res.statusCode}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve());
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    }).on('error', reject);
  });
}

async function setup() {
  console.log('[*] Setting up binaries for Universal Downloader...');
  
  // 1. Check if yt-dlp binary is already present
  if (fs.existsSync(ytdlpPath)) {
    console.log('[✓] yt-dlp binary already exists at:', ytdlpPath);
    try {
      fs.chmodSync(ytdlpPath, 0o755);
    } catch (e) {}
    return;
  }

  // 2. Download official standalone Linux yt-dlp binary
  console.log('[*] Downloading latest yt-dlp binary from GitHub releases...');
  const downloadUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp';
  try {
    await downloadFile(downloadUrl, ytdlpPath);
    fs.chmodSync(ytdlpPath, 0o755);
    console.log('[✓] yt-dlp successfully downloaded and made executable at:', ytdlpPath);
  } catch (err) {
    console.warn('[!] Could not download standalone yt-dlp (will fallback to system/python yt-dlp):', err.message);
  }
}

if (require.main === module) {
  setup();
}

module.exports = { setup, ytdlpPath };
