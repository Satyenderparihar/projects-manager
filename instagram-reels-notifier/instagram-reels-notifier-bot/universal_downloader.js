const fs = require('fs');
const path = require('path');
const { spawn, execFile, execSync } = require('child_process');

const DOWNLOADS_DIR = path.join(__dirname, 'downloads');
if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

// Locate yt-dlp binary
function getYtDlpPath() {
  const localBin = path.join(__dirname, 'bin', 'yt-dlp');
  if (fs.existsSync(localBin)) {
    return localBin;
  }
  try {
    const which = execSync('command -v yt-dlp', { encoding: 'utf8' }).trim();
    if (which) return which;
  } catch (e) {}

  return 'yt-dlp';
}

// Media URL detector
function isMediaUrl(text) {
  if (!text || typeof text !== 'string') return false;
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const matches = text.match(urlRegex);
  if (!matches) return false;

  const supportedDomains = [
    'youtube.com', 'youtu.be',
    'instagram.com', 'instagr.am',
    'facebook.com', 'fb.watch', 'fb.com', 'fb.gg',
    'twitter.com', 'x.com',
    'reddit.com', 'v.redd.it',
    'tiktok.com',
    'pinterest.com', 'pin.it',
    'threads.net',
    'dailymotion.com', 'vimeo.com', 'soundcloud.com'
  ];

  return matches.some(url => {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      return supportedDomains.some(d => host === d || host.endsWith('.' + d));
    } catch (e) {
      return false;
    }
  });
}

function extractAllMediaUrls(text) {
  if (!text || typeof text !== 'string') return [];
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const matches = text.match(urlRegex);
  if (!matches) return [];

  const supportedDomains = [
    'youtube.com', 'youtu.be',
    'instagram.com', 'instagr.am',
    'facebook.com', 'fb.watch', 'fb.com', 'fb.gg',
    'twitter.com', 'x.com',
    'reddit.com', 'v.redd.it',
    'tiktok.com',
    'pinterest.com', 'pin.it',
    'threads.net',
    'dailymotion.com', 'vimeo.com', 'soundcloud.com'
  ];

  const results = [];
  for (const raw of matches) {
    try {
      const clean = raw.split(/[?#&]igsh=/)[0].trim();
      const parsed = new URL(clean);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      const isMatch = supportedDomains.some(d => host === d || host.endsWith('.' + d));
      if (isMatch && !results.includes(clean)) {
        results.push(clean);
      }
    } catch (e) {}
  }
  return results;
}

function extractFirstMediaUrl(text) {
  const all = extractAllMediaUrls(text);
  return all.length > 0 ? all[0] : null;
}

function getPlatformName(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('youtube') || host.includes('youtu.be')) return 'YouTube';
    if (host.includes('instagram') || host.includes('instagr.am')) return 'Instagram';
    if (host.includes('facebook') || host.includes('fb.watch')) return 'Facebook';
    if (host.includes('twitter') || host.includes('x.com')) return 'Twitter (X)';
    if (host.includes('reddit')) return 'Reddit';
    if (host.includes('tiktok')) return 'TikTok';
    if (host.includes('pinterest') || host.includes('pin.it')) return 'Pinterest';
    return 'Media Web';
  } catch (e) {
    return 'Web';
  }
}

// Fetch basic metadata quickly
function getMediaInfo(url) {
  return new Promise((resolve) => {
    const bin = getYtDlpPath();
    const args = [
      '--js-runtimes', 'node:node',
      '--remote-components', 'ejs:github',
      '--dump-json',
      '--no-playlist',
      '--no-warnings',
      '--skip-download',
      '--no-check-certificates',
      url
    ];

    execFile(bin, args, { maxBuffer: 10 * 1024 * 1024, timeout: 20000 }, (err, stdout) => {
      if (err || !stdout) {
        return resolve({
          title: getPlatformName(url) + ' Media',
          duration: null,
          thumbnail: null,
          uploader: null,
          filesize: null
        });
      }
      try {
        const data = JSON.parse(stdout);
        resolve({
          title: data.title || getPlatformName(url) + ' Media',
          duration: data.duration || null,
          thumbnail: data.thumbnail || null,
          uploader: data.uploader || data.channel || null,
          filesize: data.filesize || data.filesize_approx || null
        });
      } catch (e) {
        resolve({
          title: getPlatformName(url) + ' Media',
          duration: null,
          thumbnail: null,
          uploader: null,
          filesize: null
        });
      }
    });
  });
}

// Direct stream URL for Chrome / browser download
function getDirectStreamUrl(url, quality = '1080') {
  return new Promise((resolve) => {
    const bin = getYtDlpPath();
    let formatArg = 'bestvideo+bestaudio/best';
    if (quality === 'audio' || quality === 'mp3') {
      formatArg = 'bestaudio/best';
    } else if (quality === '720') {
      formatArg = 'bestvideo[height<=720]+bestaudio/best[height<=720]/best';
    } else if (quality === '480') {
      formatArg = 'bestvideo[height<=480]+bestaudio/best[height<=480]/best';
    }

    const args = [
      '--js-runtimes', 'node:node',
      '--remote-components', 'ejs:github',
      '-g',
      '-f', formatArg,
      '--no-playlist',
      '--no-warnings',
      url
    ];

    execFile(bin, args, { timeout: 15000 }, (err, stdout) => {
      if (stdout && stdout.trim()) {
        const lines = stdout.trim().split('\n').filter(Boolean);
        return resolve(lines[0] || null);
      }
      // Fallback with default args
      execFile(bin, ['-g', '--no-playlist', '--no-warnings', url], { timeout: 15000 }, (e2, out2) => {
        if (out2 && out2.trim()) {
          const lines = out2.trim().split('\n').filter(Boolean);
          return resolve(lines[0] || null);
        }
        resolve(null);
      });
    });
  });
}

// Download media with immediate >50MB error check & 5G high-speed streaming
async function downloadMedia(url, quality = '720', onProgress = null) {
  const isAudio = quality === 'audio' || quality === 'mp3';
  const info = await getMediaInfo(url);
  const maxTelegramBytes = 49.5 * 1024 * 1024;

  // 1. Immediate Pre-check: If video is already known to be > 50MB, abort IMMEDIATELY
  if (!isAudio) {
    const knownSize = info.filesize || info.filesize_approx;
    if (knownSize && knownSize > maxTelegramBytes) {
      console.log(`[!] Video filesize is known > 50MB (${(knownSize / 1024 / 1024).toFixed(1)} MB). Aborting immediately.`);
      return {
        success: false,
        oversized: true,
        fileSize: knownSize,
        title: info.title,
        error: `फ़ाइल का साइज ${(knownSize / (1024 * 1024)).toFixed(1)} MB है, जो Telegram की 50 MB सीमा से बड़ा है।`
      };
    }

    // Only abort upfront if duration is extreme (>15 min in 1080p, >25 min in 720p)
    if (info.duration) {
      const isExtremelyLong = (quality === '1080' && info.duration > 900) ||
                             (quality === '720' && info.duration > 1500) ||
                             (quality === '480' && info.duration > 2400);
      if (isExtremelyLong) {
        const durationMin = Math.round(info.duration / 60);
        console.log(`[!] Video duration (${durationMin} min) is far too long for 50MB. Aborting immediately.`);
        return {
          success: false,
          oversized: true,
          durationMin,
          title: info.title,
          error: `यह वीडियो ${durationMin} मिनट लंबी है और 50MB से काफी बड़ी है।`
        };
      }
    }
  }

  return new Promise((resolve) => {
    const bin = getYtDlpPath();
    const uniqueId = Date.now() + '_' + Math.floor(Math.random() * 1000);
    const outTemplate = path.join(DOWNLOADS_DIR, `${uniqueId}.%(ext)s`);

    // 5G High-Speed multi-fragment streaming options
    const args = [
      '--js-runtimes', 'node:node',
      '--remote-components', 'ejs:github',
      '--no-playlist',
      '--no-warnings',
      '--no-check-certificates',
      '--restrict-filenames',
      '--newline',
      '--concurrent-fragments', '16', // 16 parallel threads for 5G speed
      '--buffer-size', '16M',
      '--http-chunk-size', '10M',
      '--socket-timeout', '10',
      '--retries', '3',
      url,
      '-o', outTemplate
    ];

    let formatDesc = '720p HD';

    if (isAudio) {
      formatDesc = 'MP3 Audio';
      args.push(
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', '0'
      );
    } else if (quality === '1080') {
      formatDesc = '1080p Full HD';
      args.push(
        '-f', 'bestvideo[height<=1080]+bestaudio/best[height<=1080]/best',
        '--merge-output-format', 'mp4'
      );
    } else if (quality === '480' || quality === '360') {
      formatDesc = '480p SD (Data Saver)';
      args.push(
        '-f', 'bestvideo[height<=480]+bestaudio/best[height<=480]/best',
        '--merge-output-format', 'mp4'
      );
    } else {
      formatDesc = '720p HD (Fast)';
      args.push(
        '-f', 'bestvideo[height<=720]+bestaudio/best[height<=720]/best',
        '--merge-output-format', 'mp4'
      );
    }

    console.log(`[*] Starting 5G ultra-fast ${formatDesc} download for: ${url}`);

    let killedDueToSize = false;
    let detectedTotalBytes = 0;
    let stdoutBuffer = '';
    let stderrBuffer = '';

    const child = spawn(bin, args);

    child.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      stdoutBuffer += text;

      // Parse progress: [download]  45.2% of ~50.00MiB at 12.20MiB/s ETA 00:04
      const lines = text.split('\n');
      for (const line of lines) {
        const progMatch = line.match(/\[download\]\s+([\d.]+)%\s+of\s+~?([\d.]+\s*[KMGT]?i?B)\s+at\s+([\d.]+\s*[KMGT]?i?B\/s)\s+ETA\s+([\d:]+)/i);
        if (progMatch) {
          const percent = parseFloat(progMatch[1]);
          const totalStr = progMatch[2];
          const speed = progMatch[3];
          const eta = progMatch[4];

          // Check if size is clearly above 50MB (e.g. GiB or > 49.5 MiB)
          if (totalStr.includes('GiB') || totalStr.includes('GB')) {
            killedDueToSize = true;
          } else if (totalStr.includes('MiB') || totalStr.includes('MB')) {
            const mVal = parseFloat(totalStr);
            if (mVal > 49.5) {
              killedDueToSize = true;
              detectedTotalBytes = mVal * 1024 * 1024;
            }
          }

          if (killedDueToSize) {
            console.warn(`[!] Download detected > 50MB (${totalStr}). Aborting immediately!`);
            child.kill('SIGTERM');
            return;
          }

          if (typeof onProgress === 'function') {
            onProgress({
              percent,
              totalSize: totalStr,
              speed,
              eta
            });
          }
        }
      }
    });

    child.stderr.on('data', (chunk) => {
      stderrBuffer += chunk.toString();
    });

    const timeoutTimer = setTimeout(() => {
      try {
        child.kill('SIGTERM');
      } catch (e) {}
    }, 120000); // 2 minutes timeout for 5G speed

    child.on('close', async (code) => {
      clearTimeout(timeoutTimer);

      if (killedDueToSize) {
        cleanupUniqueParts(uniqueId);
        return resolve({
          success: false,
          oversized: true,
          fileSize: detectedTotalBytes,
          title: info.title,
          error: `फाइल का साइज़ 50MB से बड़ा है। Telegram की सीमा 50MB है।`
        });
      }

      // Check if file exists in downloads directory
      const files = fs.readdirSync(DOWNLOADS_DIR).filter(f => f.startsWith(uniqueId) && !f.endsWith('.part'));
      if (files.length === 0) {
        cleanupUniqueParts(uniqueId);
        const errorMsg = (stderrBuffer || stdoutBuffer || 'Download failed').slice(-300);
        console.error('[!] yt-dlp download failed:', errorMsg);
        return resolve({
          success: false,
          error: errorMsg
        });
      }

      const downloadedFile = path.join(DOWNLOADS_DIR, files[0]);
      const stats = fs.statSync(downloadedFile);
      const ext = path.extname(downloadedFile).toLowerCase();

      // Enforce 50MB Telegram file size limit
      if (stats.size > maxTelegramBytes) {
        console.warn(`[!] Downloaded file exceeds 50MB (${(stats.size / 1024 / 1024).toFixed(1)} MB). Aborting.`);
        cleanupFile(downloadedFile);
        return resolve({
          success: false,
          oversized: true,
          fileSize: stats.size,
          title: info.title,
          error: `फाइल का साइज़ ${(stats.size / (1024 * 1024)).toFixed(1)} MB है, जो Telegram की 50 MB सीमा से बड़ा है।`
        });
      }

      let title = info.title || path.basename(files[0], ext);
      const titleMatch = stdoutBuffer.match(/\[download\] Destination: (.+)/);
      if (titleMatch) {
        title = path.basename(titleMatch[1]);
      }

      resolve({
        success: true,
        filePath: downloadedFile,
        fileName: files[0],
        fileSize: stats.size,
        ext,
        formatDesc,
        isAudio
      });
    });
  });
}

function cleanupUniqueParts(uniqueId) {
  try {
    const parts = fs.readdirSync(DOWNLOADS_DIR).filter(f => f.startsWith(uniqueId));
    parts.forEach(p => {
      try { fs.unlinkSync(path.join(DOWNLOADS_DIR, p)); } catch (e) {}
    });
  } catch (e) {}
}

function cleanupFile(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`[✓] Temporary file deleted: ${filePath}`);
    }
  } catch (e) {}
}

// Auto-clean any stale temporary files older than maxAgeMinutes
function cleanAllOldDownloads(maxAgeMinutes = 5) {
  try {
    const files = fs.readdirSync(DOWNLOADS_DIR);
    const now = Date.now();
    for (const file of files) {
      try {
        const fp = path.join(DOWNLOADS_DIR, file);
        const stats = fs.statSync(fp);
        if (now - stats.mtimeMs > maxAgeMinutes * 60 * 1000) {
          fs.unlinkSync(fp);
          console.log(`[✓] Storage auto-clean removed: ${file}`);
        }
      } catch (e) {}
    }
  } catch (e) {}
}

module.exports = {
  isMediaUrl,
  extractFirstMediaUrl,
  extractAllMediaUrls,
  getPlatformName,
  getMediaInfo,
  getDirectStreamUrl,
  downloadMedia,
  cleanupFile,
  cleanAllOldDownloads
};
