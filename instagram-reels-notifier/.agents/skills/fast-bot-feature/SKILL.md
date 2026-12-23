---
name: fast-bot-feature
description: Fast rapid-fire workflow to add, test, git-sync, and deploy new bot features into the 24/7 Termux Telegram bot in seconds.
---

# ⚡ Fast Bot Feature Workflow (Rapid Deployment Runbook)

Use this skill whenever the user requests a new feature or command for the Telegram bot (`@InstagramReelsNotifier_bot`).

## Standard 4-Step Process:

### 1. Register Feature in `custom_features.js`
Add the feature using the standard sandbox template:
```javascript
registerFeature({
  name: 'feature_name',
  description: 'Hindi & English feature description',
  match: (text, lower) => lower.startsWith('/cmd') || lower.startsWith('cmd'),
  execute: async ({ text, lower, senderId, sendMessage, sendDocument }) => {
    // 1. Parse parameters
    // 2. Perform action
    // 3. Send formatted reply via sendMessage
  }
});
```

### 2. Syntax Validation
Always run before deploying:
```bash
node -c custom_features.js && node -c bot_daemon.js
```

### 3. Git Sync & Hot Reload
One-liner command:
```bash
git add . && git commit -m "feat: add <feature_name>" && git push origin main && ./start_bot.sh restart
```

### 4. Verify Active Status
```bash
./start_bot.sh status
```

Follow this procedure in one single, fast step without unnecessary back-and-forth delays.
