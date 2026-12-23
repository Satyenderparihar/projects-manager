@echo off
title Upload Instagram Reels Notifier to GitHub
cd /d "D:\Antigravity - Agent\Instagram-Reel-Notifier"
echo ========================================================
echo   Pushing code to GitHub: Satyenderparihar
echo ========================================================
git push -u origin main
echo.
if %ERRORLEVEL% equ 0 (
    echo [✓] SUCCESS! Code uploaded to GitHub successfully!
) else (
    echo [!] If repo does not exist, create it first at:
    echo     https://github.com/new (Name: instagram-reels-notifier)
)
echo.
pause
