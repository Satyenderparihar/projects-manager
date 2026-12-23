const { execFile, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

function getYtDlpPath() {
  const localBin = path.join(__dirname, 'bin', 'yt-dlp');
  if (fs.existsSync(localBin)) return localBin;
  try {
    const which = execSync('command -v yt-dlp || which yt-dlp', { encoding: 'utf8' }).trim();
    if (which) return which;
  } catch (e) {}
  return 'yt-dlp';
}

// Fetch complete video metadata
function getVideoMetadata(url) {
  return new Promise((resolve) => {
    const bin = getYtDlpPath();
    const args = [
      '--js-runtimes', 'node:node',
      '--remote-components', 'ejs:github',
      '--dump-json',
      '--no-playlist',
      '--skip-download',
      '--no-warnings',
      url
    ];

    execFile(bin, args, { maxBuffer: 15 * 1024 * 1024, timeout: 25000 }, (err, stdout) => {
      if (err || !stdout) {
        return resolve(null);
      }
      try {
        const data = JSON.parse(stdout);
        resolve({
          title: data.title || 'वीडियो',
          description: data.description || '',
          duration: data.duration || null,
          uploader: data.uploader || data.channel || 'Creator',
          tags: data.tags || [],
          categories: data.categories || []
        });
      } catch (e) {
        resolve(null);
      }
    });
  });
}

// Query AI using Pollinations API with fallback
async function queryAI(prompt) {
  try {
    const encoded = encodeURIComponent(prompt);
    const url = `https://text.pollinations.ai/${encoded}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (res.ok) {
      const text = await res.text();
      if (text && !text.includes('Free limit reached') && !text.includes('Error')) {
        return text.trim();
      }
    }
  } catch (e) {}

  return null;
}

// Fallback rule-based extractor if AI endpoint is rate-limited
function smartHeuristicSummary(meta) {
  const title = meta.title || '';
  const desc = meta.description || '';

  // Extract links and resources
  const urlMatches = desc.match(/https?:\/\/[^\s]+/g) || [];
  const cleanUrls = [...new Set(urlMatches)].slice(0, 3);

  // Extract meaningful lines from description (ignore social handles or disclaimers)
  const lines = desc.split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 10 && !l.startsWith('http') && !l.includes('Follow') && !l.includes('Subscribe'));

  const highlights = [];
  if (lines.length > 0) highlights.push(lines[0]);
  if (lines.length > 1) highlights.push(lines[1]);
  if (lines.length > 2) highlights.push(lines[2]);

  if (highlights.length === 0) {
    highlights.push(title);
    highlights.push('मुख्य जानकारी और टिप्स वीडियो में विस्तार से समझाई गई हैं।');
  }

  return {
    highlights,
    resources: cleanUrls
  };
}

// Generate comprehensive 10-second AI summary
async function generateVideoSummary(url) {
  const meta = await getVideoMetadata(url);
  if (!meta) {
    return {
      success: false,
      error: 'वीडियो का डेटा प्राप्त नहीं हो सका।'
    };
  }

  const prompt = `Summarize this short/video for a Telegram user in clean Hindi (with English technical terms) in 3 crisp bullet points.
Video Title: ${meta.title}
Creator: ${meta.uploader}
Description context: ${meta.description.slice(0, 1000)}

Format response strictly like:
• 🎯 [Main point 1]
• ⚡ [Main point 2]
• 💡 [Main point 3]`;

  let aiSummaryText = await queryAI(prompt);
  let summaryPoints = [];
  let resources = [];

  if (aiSummaryText && aiSummaryText.length > 20) {
    summaryPoints = aiSummaryText.split('\n').filter(l => l.trim().length > 0);
  } else {
    const fallback = smartHeuristicSummary(meta);
    summaryPoints = fallback.highlights.map(h => `• 📌 ${h}`);
    resources = fallback.resources;
  }

  const durationMin = meta.duration ? (meta.duration > 60 ? `${Math.floor(meta.duration / 60)}m ${meta.duration % 60}s` : `${meta.duration}s`) : 'Short';

  const formattedResponse = [
    '🧠 <b>10-सेकंड AI वीडियो समरी (Quick Notes)</b>',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    `🎬 <b>शीर्षक:</b> ${meta.title}`,
    `👤 <b>क्रिएटर:</b> <b>${meta.uploader}</b> | ⏰ <b>अवधि:</b> ${durationMin}\n`,
    '📌 <b>मुख्य बिंदु (Key Highlights):</b>',
    summaryPoints.join('\n'),
    resources.length > 0 ? '\n🔗 <b>संबंधित लिंक्स / रिसोर्सेज:</b>\n' + resources.map(u => `• <a href="${u}">${u}</a>`).join('\n') : '',
    '\n━━━━━━━━━━━━━━━━━━━━━━━━━',
    '💡 <i>Master All-in-One AI Assistant (5G Fast)</i>'
  ].filter(Boolean).join('\n');

  const captionNotes = summaryPoints.slice(0, 3).map(p => p.startsWith('•') ? p : `• ${p}`).join('\n');

  return {
    success: true,
    title: meta.title,
    uploader: meta.uploader,
    summaryPoints,
    captionNotes,
    resources,
    text: formattedResponse
  };
}

async function getQuickCaptionNotes(url) {
  try {
    const res = await generateVideoSummary(url);
    if (res.success && res.captionNotes) {
      return res.captionNotes;
    }
  } catch (e) {}
  return null;
}

module.exports = {
  getVideoMetadata,
  generateVideoSummary,
  getQuickCaptionNotes
};
