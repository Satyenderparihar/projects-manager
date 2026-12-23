# projects-manager

Auto-synced repository for managing projects, Telegram bots, notes, and automation scripts (**3 project folders**). Any folder added, renamed, or deleted updates this README automatically.

## Projects

| # | Folder | Description |
| :-: | :--- | :--- |
| 1 | [`instagram-reels-notifier/`](instagram-reels-notifier/) | Instagram Reels Telegram Notifier bot (secrets moved to env vars) + `instagram-agent-skill/` |
| 2 | [`video-link-to-notes/`](video-link-to-notes/) | `@videolinktonoteseverything_bot` source code + `SKILL.md` + published video notes, screenshots & GitHub Pages blog |
| 3 | [`youtube-tools-extractor/`](youtube-tools-extractor/) | YouTube channels websites & AI tools scraper agent (renamed from `Websites-Scrapers`) |

## Structure

```text
projects-manager/
├── instagram-reels-notifier/
│   ├── instagram-agent-skill/
│   └── instagram-reels-notifier-bot/
├── video-link-to-notes/
│   ├── video-link-to-notes-everything-bot/
│   ├── video-link-to-notes-everything-notes/
│   └── video-link-to-notes-everything-skill/
└── youtube-tools-extractor/
```

## Security

- Never commit `.env` files, API keys, bot tokens, session files, or credentials.
- Use `.env.example` with placeholder values if a project needs configuration documentation.
