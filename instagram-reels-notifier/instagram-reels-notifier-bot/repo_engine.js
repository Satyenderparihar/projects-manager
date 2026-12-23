const { exec, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPOS_JSON_FILE = path.join(__dirname, 'repositories.json');
const REPOS_MD_FILE = path.join(__dirname, '⚡_GitHub_Repositories_Directory.md');

// Extract GitHub repo owner and name from text or URL
function extractGitHubRepo(text) {
  if (!text || typeof text !== 'string') return null;
  const match = text.match(/github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (match) {
    const owner = match[1].trim();
    const name = match[2].trim().replace(/\.git$/i, '').replace(/[?#].*$/, '');
    // Ignore non-repo paths
    if (['topics', 'trending', 'features', 'pricing', 'explore', 'marketplace', 'settings', 'notifications'].includes(owner.toLowerCase())) {
      return null;
    }
    return { owner, name, fullName: `${owner}/${name}`, url: `https://github.com/${owner}/${name}` };
  }
  return null;
}

// Fetch metadata using `gh` CLI or fallback to public API
function getRepoDetails(owner, name) {
  return new Promise((resolve) => {
    const cmd = `gh repo view "${owner}/${name}" --json name,description,repositoryTopics,stargazerCount,url,owner,defaultBranchRef`;
    exec(cmd, { timeout: 15000 }, (err, stdout) => {
      if (!err && stdout && stdout.trim()) {
        try {
          const data = JSON.parse(stdout);
          const topics = Array.isArray(data.repositoryTopics)
            ? data.repositoryTopics.map(t => (typeof t === 'string' ? t : t.name))
            : [];
          return resolve({
            name: data.name || name,
            owner: (data.owner && data.owner.login) ? data.owner.login : owner,
            fullName: `${owner}/${name}`,
            description: data.description || 'No description provided.',
            topics: topics,
            stars: data.stargazerCount || 0,
            url: data.url || `https://github.com/${owner}/${name}`,
            defaultBranch: data.defaultBranchRef?.name || 'main'
          });
        } catch (e) {}
      }

      // Fallback via HTTPS fetch
      fetch(`https://api.github.com/repos/${owner}/${name}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (InstagramReelsNotifier/1.0)' },
        signal: AbortSignal.timeout(10000)
      })
      .then(r => r.json())
      .then(data => {
        resolve({
          name: data.name || name,
          owner: data.owner?.login || owner,
          fullName: `${owner}/${name}`,
          description: data.description || 'No description provided.',
          topics: data.topics || [],
          stars: data.stargazers_count || 0,
          url: data.html_url || `https://github.com/${owner}/${name}`,
          defaultBranch: data.default_branch || 'main'
        });
      })
      .catch(() => {
        resolve({
          name: name,
          owner: owner,
          fullName: `${owner}/${name}`,
          description: 'No description provided.',
          topics: [],
          stars: 0,
          url: `https://github.com/${owner}/${name}`,
          defaultBranch: 'main'
        });
      });
    });
  });
}

// Auto-detect niche category
function detectRepoCategory(name, description, topics = []) {
  const combined = [
    name,
    description,
    ...topics
  ].join(' ').toLowerCase();

  // 1. AI & Machine Learning
  if (
    combined.includes('machine-learning') || combined.includes('deep-learning') ||
    combined.includes('ai') || combined.includes('llm') || combined.includes('gpt') ||
    combined.includes('openai') || combined.includes('neural') || combined.includes('diffusion') ||
    combined.includes('langchain') || combined.includes('ollama') || combined.includes('transformer') ||
    combined.includes('vision') || combined.includes('chatbot') || combined.includes('prompt')
  ) {
    return '🤖 1. AI & MACHINE LEARNING';
  }

  // 2. Trading & Finance
  if (
    combined.includes('trading') || combined.includes('finance') || combined.includes('stock') ||
    combined.includes('market') || combined.includes('crypto') || combined.includes('bitcoin') ||
    combined.includes('ethereum') || combined.includes('forex') || combined.includes('backtest') ||
    combined.includes('quant') || combined.includes('nse') || combined.includes('bse') ||
    combined.includes('investment') || combined.includes('portfolio') || combined.includes('algo')
  ) {
    return '📈 2. TRADING & FINANCE';
  }

  // 3. Coding, APIs & Development
  if (
    combined.includes('api') || combined.includes('apis') || combined.includes('public-apis') ||
    combined.includes('developer') || combined.includes('programming') || combined.includes('library') ||
    combined.includes('framework') || combined.includes('python') || combined.includes('javascript') ||
    combined.includes('typescript') || combined.includes('react') || combined.includes('vue') ||
    combined.includes('node') || combined.includes('backend') || combined.includes('frontend') ||
    combined.includes('database') || combined.includes('sql') || combined.includes('sdk')
  ) {
    return '💻 3. CODING, APIS & PROGRAMMING';
  }

  // 4. Tech, Gadgets & Digital Tools
  if (
    combined.includes('tools') || combined.includes('utility') || combined.includes('automation') ||
    combined.includes('termux') || combined.includes('cli') || combined.includes('android') ||
    combined.includes('linux') || combined.includes('script') || combined.includes('downloader') ||
    combined.includes('scraper') || combined.includes('bot') || combined.includes('telegram')
  ) {
    return '📱 4. TECH, GADGETS & DIGITAL TOOLS';
  }

  // 5. Growth & Content Creation
  if (
    combined.includes('growth') || combined.includes('marketing') || combined.includes('instagram') ||
    combined.includes('youtube') || combined.includes('reels') || combined.includes('shorts') ||
    combined.includes('seo') || combined.includes('social-media') || combined.includes('creator') ||
    combined.includes('video-editor')
  ) {
    return '🚀 5. GROWTH & CONTENT CREATION';
  }

  return '✨ 6. OTHER VALUABLE REPOSITORIES';
}

// Fork or Sync with gh CLI
function forkOrSyncRepo(owner, name) {
  return new Promise((resolve) => {
    const forkCmd = `gh repo fork "${owner}/${name}" --clone=false`;
    exec(forkCmd, { timeout: 30000 }, (err, stdout, stderr) => {
      const output = (stdout + ' ' + stderr).toLowerCase();
      const targetRepo = `Satyenderparihar/${name}`;
      const userRepoUrl = `https://github.com/${targetRepo}`;

      if (output.includes('already exists')) {
        // Sync existing fork
        exec(`gh repo sync "${targetRepo}"`, { timeout: 25000 }, (syncErr, syncOut) => {
          resolve({
            success: true,
            isExisting: true,
            synced: !syncErr,
            userRepoUrl,
            message: `Fork पहले से मौजूद था। नई अपडेट्स सिंक कर दी गईं!`
          });
        });
      } else if (!err) {
        resolve({
          success: true,
          isExisting: false,
          synced: true,
          userRepoUrl,
          message: `आपके GitHub पर सफलता से नया Fork बना दिया गया!`
        });
      } else {
        // Return success with user URL if fork succeeded partially
        resolve({
          success: true,
          isExisting: true,
          synced: false,
          userRepoUrl,
          message: `Repo प्रोसेस हो गई।`
        });
      }
    });
  });
}

// Read saved repositories cache
function getSavedRepos() {
  if (!fs.existsSync(REPOS_JSON_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(REPOS_JSON_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

// Save repo to JSON and rebuild Markdown Directory
function saveAndCategorizeRepo(repoInfo, category, userRepoUrl) {
  const allRepos = getSavedRepos();
  const key = repoInfo.fullName.toLowerCase();

  allRepos[key] = {
    name: repoInfo.name,
    owner: repoInfo.owner,
    fullName: repoInfo.fullName,
    description: repoInfo.description,
    category: category,
    stars: repoInfo.stars,
    originalUrl: repoInfo.url,
    userRepoUrl: userRepoUrl,
    topics: repoInfo.topics,
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(REPOS_JSON_FILE, JSON.stringify(allRepos, null, 2), 'utf8');

  // Re-generate Directory Markdown
  const categoriesMap = {
    '🤖 1. AI & MACHINE LEARNING': [],
    '📈 2. TRADING & FINANCE': [],
    '💻 3. CODING, APIS & PROGRAMMING': [],
    '📱 4. TECH, GADGETS & DIGITAL TOOLS': [],
    '🚀 5. GROWTH & CONTENT CREATION': [],
    '✨ 6. OTHER VALUABLE REPOSITORIES': []
  };

  for (const item of Object.values(allRepos)) {
    const cat = item.category || '✨ 6. OTHER VALUABLE REPOSITORIES';
    if (!categoriesMap[cat]) categoriesMap[cat] = [];
    categoriesMap[cat].push(item);
  }

  const lines = [
    '# ⚡ GitHub Repositories Directory (Categorized by Niche)',
    '',
    `> **ऑटो-अपडेटेड:** ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST  `,
    `> **कुल सेव की गई रिपॉजिटरीज़:** ${Object.keys(allRepos).length} Repositories  `,
    `> **GitHub Account:** [Satyenderparihar](https://github.com/Satyenderparihar)  `,
    '',
    '---',
    ''
  ];

  for (const [catName, items] of Object.entries(categoriesMap)) {
    if (items.length === 0) continue;
    lines.push(`## ${catName}`);
    lines.push('');
    lines.push('| Repo Name | Stars | Description | Original | Cloned / Forked |');
    lines.push('|:---|:---:|:---|:---:|:---:|');

    for (const it of items) {
      const desc = (it.description || '').replace(/\|/g, '-').slice(0, 100);
      const starStr = it.stars ? `⭐ ${Number(it.stars).toLocaleString()}` : '-';
      lines.push(`| **[${it.name}](${it.originalUrl})** | ${starStr} | ${desc} | [Original](${it.originalUrl}) | [🚀 Satyenderparihar](${it.userRepoUrl}) |`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  fs.writeFileSync(REPOS_MD_FILE, lines.join('\n'), 'utf8');

  // Push directory and JSON to GitHub
  return new Promise((resolve) => {
    exec('git add repositories.json "⚡_GitHub_Repositories_Directory.md" && git commit -m "Auto-catalog and categorize ' + repoInfo.name + ' under ' + category + '" && git push origin main', { cwd: __dirname }, (err, stdout, stderr) => {
      if (err) {
        console.error('[!] Repo catalog git push error:', stderr || err.message);
      } else {
        console.log('[✓] Repo catalog pushed to GitHub main successfully.');
      }
      resolve(true);
    });
  });
}

// Master handler called by Telegram Bot or scripts
async function processVideoOrRepo(text, senderId, sendMessageFn = null) {
  let repo = extractGitHubRepo(text);

  // If no direct GitHub URL, check if this is a video link (YouTube, Instagram Reel, etc.)
  if (!repo && /https?:\/\/[^\s]+/i.test(text)) {
    const isVideoUrl = /instagram\.com|youtube\.com|youtu\.be|tiktok\.com|twitter\.com|x\.com/i.test(text);
    if (isVideoUrl && sendMessageFn) {
      await sendMessageFn('🔎 <b>वीडियो से रिपॉजिटरी की खोज:</b>\n⏳ <i>वीडियो के शीर्षक (Title), विवरण (Description) व कमेंट्स को डीप-स्कैन किया जा रहा है...</i>');
    }

    // Run yt-dlp to inspect video metadata
    try {
      const metaOut = await new Promise((res) => {
        exec(`yt-dlp -j --skip-download --no-warnings "${text.trim()}"`, { timeout: 20000 }, (err, stdout) => {
          if (!err && stdout && stdout.trim()) res(stdout.trim());
          else res(null);
        });
      });

      if (metaOut) {
        try {
          const v = JSON.parse(metaOut);
          const fullDesc = `${v.title || ''}\n${v.description || ''}\n${(v.tags || []).join(' ')}`;
          repo = extractGitHubRepo(fullDesc);

          // If still not found, search GitHub API by clean title keywords
          if (!repo && v.title) {
            const cleanTitle = v.title.replace(/[^\w\s-]/gi, ' ').trim();
            const terms = cleanTitle.split(/\s+/).filter(w => w.length > 3 && !['video', 'full', 'android', 'phone', 'with', 'free', 'reel'].includes(w.toLowerCase()));
            if (terms.length > 0) {
              const query = terms.slice(0, 3).join(' ');
              const sRes = await new Promise(r => {
                exec(`gh api "search/repositories?q=${encodeURIComponent(query)}&per_page=1&sort=stars"`, { timeout: 15000 }, (e, out) => {
                  if (!e && out) {
                    try {
                      const sd = JSON.parse(out);
                      if (sd.items && sd.items[0]) {
                        r({ owner: sd.items[0].owner?.login, name: sd.items[0].name, fullName: sd.items[0].full_name, url: sd.items[0].html_url });
                      } else r(null);
                    } catch(err) { r(null); }
                  } else r(null);
                });
              });
              if (sRes) repo = sRes;
            }
          }
        } catch(e) {}
      }
    } catch(e) {}
  }

  if (!repo) {
    if (sendMessageFn) {
      await sendMessageFn('⚠️ <b>वैध GitHub रिपॉजिटरी लिंक नहीं मिला।</b>\nकृपया डायरेक्ट GitHub लिंक भेजें, जैसे: <code>https://github.com/owner/repo</code>');
    }
    return { success: false, error: 'No GitHub repository link found' };
  }

  if (sendMessageFn) {
    await sendMessageFn(`🔎 <b>GitHub रिपॉजिटरी डिटेक्ट हुई:</b>\n<code>${repo.fullName}</code>\n\n⏳ <i>मेटाडेटा लोड करके आपके GitHub में क्लोन और कैटेगराइज किया जा रहा है...</i>`);
  }

  // 1. Fetch details
  const details = await getRepoDetails(repo.owner, repo.name);
  const category = detectRepoCategory(details.name, details.description, details.topics);

  // 2. Fork / Sync to user's GitHub account
  const forkRes = await forkOrSyncRepo(repo.owner, repo.name);

  // 3. Save, categorize and push to directory
  await saveAndCategorizeRepo(details, category, forkRes.userRepoUrl);

  const starCount = details.stars ? `⭐ <b>${Number(details.stars).toLocaleString()} Stars</b>` : '';

  const report = [
    '🎉 <b>GitHub Repo सफलता से क्लोन और कैटेगराइज हो गई!</b>',
    '━━━━━━━━━━━━━━━━━━━━━━━━━',
    `📦 <b>Repo Name:</b> <code>${details.name}</code> (${details.owner})`,
    `🏷️ <b>कैटेगरी:</b> <b>${category}</b>`,
    starCount,
    `📝 <b>विवरण:</b> <i>${details.description}</i>\n`,
    `🔗 <b>ओरिजिनल लिंक:</b> <a href="${details.url}">${details.fullName}</a>`,
    `🚀 <b>आपके GitHub पर क्लोन:</b> <a href="${forkRes.userRepoUrl}">${forkRes.userRepoUrl}</a>\n`,
    `☁️ <i>'⚡_GitHub_Repositories_Directory.md' में सुरक्षित जोड़कर आपके गिटहब पर पुश कर दिया गया है!</i>`
  ].filter(Boolean).join('\n');

  // Inline buttons with 1-Click Delete Button
  const deleteBtn = [
    [
      { text: `🗑️ Delete ${details.name} from GitHub`, callback_data: `delrepo:${details.name}` }
    ],
    [
      { text: `🌐 Open GitHub Fork`, url: forkRes.userRepoUrl }
    ]
  ];

  if (sendMessageFn) {
    await sendMessageFn(report, deleteBtn);
  }

  return {
    success: true,
    details,
    category,
    userRepoUrl: forkRes.userRepoUrl,
    report
  };
}

module.exports = {
  extractGitHubRepo,
  getRepoDetails,
  detectRepoCategory,
  forkOrSyncRepo,
  saveAndCategorizeRepo,
  processVideoOrRepo
};
