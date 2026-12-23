# projects-manager

Public repository for managing my projects, Telegram bots, and automation scripts.

## Projects

| Folder | Description | Status |
| --- | --- | --- |
| [`video-link-to-notes/`](video-link-to-notes/) | `@videolinktonoteseverything_bot` source code + `SKILL.md` + published video notes, screenshots & GitHub Pages blog | Active |
| [`instagram-reels-notifier/`](instagram-reels-notifier/) | Instagram Reels Telegram Notifier bot (Node.js/Python, secrets moved to env vars) + `instagram-agent-skill/` | Migrated |
| [`youtube-tools-extractor/`](youtube-tools-extractor/) | YouTube channels websites & AI tools scraper agent (renamed from `Websites-Scrapers`) | Migrated |

## Structure

Each project lives in its own top-level folder, for example:

```text
projects-manager/
├── README.md
├── .gitignore
├── .github/
│   ├── scripts/build_blog.py
│   └── workflows/
│       ├── deploy-video-notes-pages.yml
│       └── sync-video-notes-readme.yml
├── instagram-reels-notifier/
│   ├── instagram-reels-notifier-bot/
│   └── instagram-agent-skill/
├── video-link-to-notes/
│   ├── video-link-to-notes-everything-bot/
│   ├── video-link-to-notes-everything-notes/
│   └── video-link-to-notes-everything-skill/
└── youtube-tools-extractor/
```

## Security

- Never commit `.env` files, API keys, bot tokens, session files, or credentials.
- Use `.env.example` with placeholder values if a project needs configuration documentation.
