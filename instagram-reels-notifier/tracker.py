import os
import sys
import json
import time
import re
import requests

# Files configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CREATORS_FILE = os.path.join(BASE_DIR, "creators.txt")
LAST_SEEN_FILE = os.path.join(BASE_DIR, "last_seen.json")
CONFIG_FILE = os.path.join(BASE_DIR, "config.json")

def load_credentials():
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID")

    # Fallback to local config.json if environment variables are not set
    if (not token or not chat_id) and os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                cfg = json.load(f)
                token = token or cfg.get("telegram_bot_token")
                chat_id = chat_id or cfg.get("telegram_chat_id")
        except Exception as e:
            print(f"[!] Error loading config.json: {e}")

    return token, chat_id

def send_telegram_alert(token, chat_id, username, shortcode, caption=""):
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    reel_url = f"https://www.instagram.com/reel/{shortcode}/"
    
    clean_caption = ""
    if caption:
        # Limit caption length for clean notification
        clean_caption = caption[:120].replace("<", "&lt;").replace(">", "&gt;")
        if len(caption) > 120:
            clean_caption += "..."
        clean_caption = f"\n📝 <i>{clean_caption}</i>"

    message = (
        f"🎬 <b>New Reel Alert!</b>\n\n"
        f"👤 <b>Creator:</b> @{username}"
        f"{clean_caption}\n\n"
        f"🔗 <b>Watch:</b> <a href=\"{reel_url}\">Click here to open Reel</a>"
    )

    payload = {
        "chat_id": chat_id,
        "text": message,
        "parse_mode": "HTML",
        "disable_web_page_preview": False
    }

    try:
        resp = requests.post(url, json=payload, timeout=15)
        if resp.status_code == 200:
            print(f"[✓] Telegram notification sent for @{username} ({shortcode})")
            return True
        else:
            print(f"[✗] Telegram API error: {resp.status_code} - {resp.text}")
            return False
    except Exception as e:
        print(f"[!] Failed to send Telegram alert: {e}")
        return False

def get_latest_reels(username):
    """
    Multi-source fetcher to extract latest reel shortcodes for a public profile.
    """
    headers_list = [
        {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            "X-IG-App-ID": "936619743392459",
            "Accept-Language": "en-US,en;q=0.9",
            "Accept": "*/*",
            "Referer": f"https://www.instagram.com/{username}/"
        },
        {
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 324.0.0.18.109",
            "X-IG-App-ID": "936619743392459",
            "Accept-Language": "en-US,en;q=0.9",
            "Accept": "*/*"
        }
    ]

    reels_found = []

    # Strategy 1: Instagram Web Profile Info API
    api_url = f"https://www.instagram.com/api/v1/users/web_profile_info/?username={username}"
    for h in headers_list:
        try:
            r = requests.get(api_url, headers=h, timeout=12)
            if r.status_code == 200:
                data = r.json()
                user_data = data.get("data", {}).get("user", {})
                edges = user_data.get("edge_owner_to_timeline_media", {}).get("edges", [])
                for edge in edges:
                    node = edge.get("node", {})
                    if node.get("is_video") or node.get("__typename") == "GraphVideo":
                        code = node.get("shortcode")
                        caption = ""
                        try:
                            caption = node.get("edge_media_to_caption", {}).get("edges", [])[0]["node"]["text"]
                        except Exception:
                            pass
                        if code:
                            reels_found.append({"shortcode": code, "caption": caption})
                if reels_found:
                    return reels_found
        except Exception as e:
            pass

    # Strategy 2: Direct Profile HTML Shortcode Regex (Matches public reels / posts)
    profile_url = f"https://www.instagram.com/{username}/"
    try:
        r = requests.get(profile_url, headers=headers_list[0], timeout=12)
        if r.status_code == 200:
            html = r.text
            # Look for /reel/CODE/ or /p/CODE/
            matches = re.findall(r'/(?:reel|p)/([A-Za-z0-9_-]{10,13})/', html)
            seen = set()
            for code in matches:
                if code not in seen:
                    seen.add(code)
                    reels_found.append({"shortcode": code, "caption": ""})
            if reels_found:
                return reels_found
    except Exception as e:
        pass

    return reels_found

def main():
    print("=" * 50)
    print("🚀 Starting Instagram Reel Notifier Run")
    print("=" * 50)

    token, chat_id = load_credentials()
    if not token or not chat_id:
        print("[!] ERROR: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is missing!")
        print("    Please set them in GitHub Secrets or in config.json")
        sys.exit(1)

    if not os.path.exists(CREATORS_FILE):
        print(f"[!] creators.txt not found at {CREATORS_FILE}")
        sys.exit(1)

    # Read creators list
    creators = []
    with open(CREATORS_FILE, "r", encoding="utf-8") as f:
        for line in f:
            l = line.strip()
            if not l or l.startswith("#"):
                continue
            if "|" in l:
                c = l.split("|")[0].strip().lstrip("@")
            else:
                c = l.lstrip("@").strip()
            if c and c not in creators:
                creators.append(c)

    if not creators:
        print("[i] creators.txt is empty. No creators to track.")
        return

    print(f"[*] Loaded {len(creators)} creators to check: {', '.join(creators)}")

    # Load last seen database
    last_seen = {}
    if os.path.exists(LAST_SEEN_FILE):
        try:
            with open(LAST_SEEN_FILE, "r", encoding="utf-8") as f:
                last_seen = json.load(f)
        except Exception:
            last_seen = {}

    total_new_alerts = 0

    for idx, creator in enumerate(creators, 1):
        print(f"\n[{idx}/{len(creators)}] Checking @{creator}...")
        reels = get_latest_reels(creator)

        if not reels:
            print(f"    [-] No new reels found or profile protected for @{creator}")
            time.sleep(2)
            continue

        latest_reel = reels[0]
        latest_code = latest_reel["shortcode"]
        caption = latest_reel.get("caption", "")

        previous_code = last_seen.get(creator)

        if previous_code is None:
            # First time tracking this creator: record the latest reel so we don't spam old reels
            print(f"    [i] Initialized @{creator} with latest reel: {latest_code}")
            last_seen[creator] = latest_code
            # Also send 1 initial alert so user knows bot is successfully tracking!
            send_telegram_alert(token, chat_id, creator, latest_code, caption)
            total_new_alerts += 1
        elif previous_code != latest_code:
            print(f"    [!] NEW REEL DETECTED for @{creator}! ({previous_code} -> {latest_code})")
            if send_telegram_alert(token, chat_id, creator, latest_code, caption):
                last_seen[creator] = latest_code
                total_new_alerts += 1
        else:
            print(f"    [✓] No new reels since last check ({latest_code})")

        # Friendly delay between profiles to stay undetectable
        time.sleep(2)

    # Save state back to last_seen.json
    with open(LAST_SEEN_FILE, "w", encoding="utf-8") as f:
        json.dump(last_seen, f, indent=2)

    print("\n" + "=" * 50)
    print(f"🎉 Check completed! Sent {total_new_alerts} new alert(s).")
    print("=" * 50)

if __name__ == "__main__":
    main()
