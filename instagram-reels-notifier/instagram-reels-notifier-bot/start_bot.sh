#!/usr/bin/env bash
export PATH="/data/user/0/ai.antigem/files/usr/bin:/data/user/0/com.termux/files/usr/bin:$PATH"
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR" || exit 1

PID_FILE="$DIR/daemon.pid"
LOG_FILE="$DIR/bot_runtime.log"

rotate_logs() {
    if [ -f "$LOG_FILE" ]; then
        SIZE=$(wc -c < "$LOG_FILE" 2>/dev/null || echo 0)
        if [ "$SIZE" -gt 5242880 ]; then
            tail -n 2000 "$LOG_FILE" > "$LOG_FILE.tmp" && mv "$LOG_FILE.tmp" "$LOG_FILE"
        fi
    fi
}

start_daemon() {
    if [ -f "$PID_FILE" ]; then
        OLD_PID=$(cat "$PID_FILE" 2>/dev/null)
        if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
            echo "[✓] Bot Daemon is ALREADY running (PID: $OLD_PID)."
            return 0
        fi
    fi

    echo "[$(date '+%Y-%m-%d %H:%M:%S')] === Bot Daemon Starting ===" >> "$LOG_FILE"
    nohup node bot_daemon.js >> "$LOG_FILE" 2>&1 &
    NEW_PID=$!
    echo $NEW_PID > "$PID_FILE"
    echo "[✓] Bot daemon started in background (PID: $NEW_PID)."
}

stop_daemon() {
    if [ -f "$PID_FILE" ]; then
        OLD_PID=$(cat "$PID_FILE" 2>/dev/null)
        if [ -n "$OLD_PID" ]; then
            kill -9 "$OLD_PID" 2>/dev/null || true
        fi
        rm -f "$PID_FILE"
    fi
    pkill -9 -f "node bot_daemon.js" 2>/dev/null || true
    echo "[✓] Bot daemon stopped successfully."
}

case "$1" in
    stop)
        stop_daemon
        ;;
    restart)
        stop_daemon
        sleep 1
        start_daemon
        ;;
    status)
        if pgrep -f "node bot_daemon.js" >/dev/null; then
            echo "🟢 Node bot_daemon is ACTIVE (PID: $(pgrep -f 'node bot_daemon.js' | tr '\n' ' '))."
        else
            echo "🔴 Node bot_daemon is INACTIVE."
        fi
        ;;
    run)
        node bot_daemon.js
        ;;
    *)
        start_daemon
        ;;
esac
