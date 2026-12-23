@echo off
title Instagram Reel Bot 24/7 Launcher
cd /d "D:\Antigravity - Agent\Instagram-Reel-Notifier"
echo [✓] Starting Instagram Reel Notifier Bot Daemon...
start /b "" wscript.exe "run_daemon.vbs"
echo [✓] Bot Daemon launched silently in the background!
timeout /t 3 /nobreak >nul
