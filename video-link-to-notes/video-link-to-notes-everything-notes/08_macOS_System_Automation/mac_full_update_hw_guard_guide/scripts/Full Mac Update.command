#!/bin/zsh

# Full Mac Update Shortcut
# Updates macOS system/security updates, Homebrew (formulas + casks + cleanup),
# Mac App Store apps (if `mas` is installed), npm/pnpm global packages, and uv tools.

export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export NONINTERACTIVE=1
export HOMEBREW_NO_ENV_HINTS=1
export HOMEBREW_NO_ASK=1
export npm_config_yes=true
export npm_config_fund=false
export npm_config_audit=false

BOLD="\033[1m"
GREEN="\033[32m"
YELLOW="\033[33m"
RED="\033[31m"
BLUE="\033[34m"
RESET="\033[0m"

typeset -a SUMMARY=()
NEEDS_RESTART=0

header() {
  echo ""
  echo "${BLUE}${BOLD}==> $1${RESET}"
}

record() {
  local label="$1"
  local state="$2"
  local detail="$3"
  SUMMARY+=("${label}|${state}|${detail}")
}

clear 2>/dev/null || true
echo "${BOLD}========================================${RESET}"
echo "${BOLD}        FULL MAC UPDATE STARTED         ${RESET}"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "${BOLD}========================================${RESET}"
echo "Tip: Keep your Mac plugged in and connected to Wi-Fi."

# Check macOS updates first so we only ask for sudo password ONCE (at the start) if needed
SU_LIST=""
SU_LIST_RC=0
SU_HAS_UPDATES=0
if command -v softwareupdate >/dev/null 2>&1; then
  SU_LIST="$(softwareupdate --list 2>&1)"
  SU_LIST_RC=$?
  if [ $SU_LIST_RC -eq 0 ] && ! echo "$SU_LIST" | grep -qi "No new software available"; then
    SU_HAS_UPDATES=1
  fi
fi

NEED_SUDO=0
if [ $SU_HAS_UPDATES -eq 1 ]; then
  NEED_SUDO=1
fi
if [ -f "$HOME/.config/mac-hw-guard/internal_keyboard_disabled" ]; then
  if [ ! -f "/Library/LaunchDaemons/com.user.internal-kb-off.plist" ] || [ -f "/Library/Application Support/mac-hw-guard/internal_keyboard_disabled" ]; then
    NEED_SUDO=1
  fi
fi

HAVE_SUDO=0
SUDO_KEEPALIVE_PID=""
cleanup_sudo() {
  if [ -n "$SUDO_KEEPALIVE_PID" ]; then
    kill "$SUDO_KEEPALIVE_PID" 2>/dev/null || true
  fi
}
trap cleanup_sudo EXIT INT TERM

if [ $NEED_SUDO -eq 1 ]; then
  echo ""
  echo "${YELLOW}Enter Mac login password once (no yes/no prompts after this):${RESET}"
  if sudo -v; then
    HAVE_SUDO=1
    ( while true; do sudo -n true; sleep 50; kill -0 "$$" 2>/dev/null || exit; done ) >/dev/null 2>&1 &
    SUDO_KEEPALIVE_PID=$!
  else
    echo "${YELLOW}Admin password skipped — continuing without sudo steps.${RESET}"
  fi
fi

# 1. macOS System & Security Updates
header "1/6 macOS System & Security Updates"
if command -v softwareupdate >/dev/null 2>&1; then
  echo "$SU_LIST"

  if [ $SU_LIST_RC -ne 0 ]; then
    record "macOS Updates" "WARN" "Could not check Apple update server"
  elif [ $SU_HAS_UPDATES -eq 0 ]; then
    echo "${GREEN}macOS is already up to date.${RESET}"
    record "macOS Updates" "OK" "Already up to date"
  elif [ $HAVE_SUDO -eq 1 ]; then
    echo ""
    echo "${YELLOW}Installing macOS updates automatically...${RESET}"
    SU_LOG="$(mktemp -t mac_update_su.XXXXXX)"
    sudo softwareupdate -i -a 2>&1 | tee "$SU_LOG"
    SU_RC=${pipestatus[1]}
    if [ $SU_RC -eq 0 ]; then
      if grep -qi "restart" "$SU_LOG"; then
        NEEDS_RESTART=1
      fi
      record "macOS Updates" "OK" "Installed"
    else
      record "macOS Updates" "WARN" "Exit code $SU_RC — check output above"
    fi
    rm -f "$SU_LOG"
  else
    record "macOS Updates" "SKIP" "Admin password skipped"
  fi
else
  record "macOS Updates" "SKIP" "softwareupdate not found"
fi

# 2. Homebrew (Formulas, Casks & Cleanup)
header "2/6 Homebrew (Formulas, Apps & Cleanup)"
if command -v brew >/dev/null 2>&1; then
  BREW_OK=1

  echo "Running brew update..."
  if ! brew update; then BREW_OK=0; fi

  echo "Running brew upgrade (formulas)..."
  if ! brew upgrade; then BREW_OK=0; fi

  echo "Running brew upgrade --cask (apps)..."
  if ! brew upgrade --cask; then BREW_OK=0; fi

  echo "Running brew cleanup..."
  if ! brew cleanup --prune=7; then BREW_OK=0; fi

  if [ $BREW_OK -eq 1 ]; then
    record "Homebrew" "OK" "Updated & cleaned"
  else
    record "Homebrew" "WARN" "Some formula/cask steps had warnings"
  fi
else
  echo "${YELLOW}Homebrew not installed — skipping.${RESET}"
  record "Homebrew" "SKIP" "Not installed"
fi

# 3. Mac App Store (via mas)
header "3/6 Mac App Store Updates"
if command -v mas >/dev/null 2>&1; then
  if mas upgrade; then
    record "Mac App Store" "OK" "Updated"
  else
    record "Mac App Store" "WARN" "Check App Store sign-in or output"
  fi
else
  echo "${YELLOW}'mas' CLI is not installed — skipping automatic App Store updates.${RESET}"
  echo "Optional: run 'brew install mas' once to enable automatic App Store updates."
  record "Mac App Store" "SKIP" "Install 'mas' to enable"
fi

# 4. Node Global Packages (npm / pnpm)
header "4/6 Node.js Global Packages (npm & pnpm)"
NODE_UPDATED=0
NODE_OK=1

if command -v npm >/dev/null 2>&1; then
  echo "Updating npm global packages..."
  if npm update -g; then
    NODE_UPDATED=1
  else
    NODE_OK=0
  fi
fi

if command -v pnpm >/dev/null 2>&1; then
  PNPM_OUT="$(pnpm list -g --depth=0 2>/dev/null || true)"
  if [ -n "$PNPM_OUT" ] && ! echo "$PNPM_OUT" | grep -qi "No global packages found"; then
    echo "Updating pnpm global packages..."
    if pnpm update -g; then
      NODE_UPDATED=1
    else
      NODE_OK=0
    fi
  else
    echo "No global pnpm packages found — skipping."
  fi
fi

if [ $NODE_UPDATED -eq 0 ] && [ $NODE_OK -eq 1 ]; then
  record "npm / pnpm" "SKIP" "No global packages to update"
elif [ $NODE_OK -eq 1 ]; then
  record "npm / pnpm" "OK" "Updated"
else
  record "npm / pnpm" "WARN" "Check output above"
fi

# 5. Python uv tools
header "5/6 uv Tools"
if command -v uv >/dev/null 2>&1; then
  UV_TOOLS="$(uv tool list 2>/dev/null | sed '/^[[:space:]]*$/d' || true)"
  if [ -n "$UV_TOOLS" ]; then
    if uv tool upgrade --all; then
      record "uv tools" "OK" "Updated"
    else
      record "uv tools" "WARN" "Check output above"
    fi
  else
    echo "No uv tools installed — skipping."
    record "uv tools" "SKIP" "No uv tools installed"
  fi
else
  record "uv tools" "SKIP" "uv not installed"
fi

# 6. Hardware Guard (Preserve Internal KB OFF + Volume 50% & Volume Keys OFF)
header "6/6 Hardware Guard (Internal Keyboard & Volume)"
GUARD_BIN="$HOME/.local/bin/mac-hw-guard"
GUARD_PLIST="$HOME/Library/LaunchAgents/com.user.mac-hw-guard.plist"
OLD_VOL_PLIST="$HOME/Library/LaunchAgents/com.user.lockvolume100.plist"

if [ -f "$OLD_VOL_PLIST" ]; then
  launchctl unload "$OLD_VOL_PLIST" 2>/dev/null || true
  rm -f "$OLD_VOL_PLIST"
fi

if [ -x "$GUARD_BIN" ]; then
  if [ -f "$HOME/.config/mac-hw-guard/internal_keyboard_disabled" ]; then
    if [ ! -f "/Library/LaunchDaemons/com.user.internal-kb-off.plist" ]; then
      if [ $HAVE_SUDO -eq 1 ]; then
        if sudo "$GUARD_BIN" install-daemon; then
          echo "${GREEN}Permanent root LaunchDaemon installed!${RESET}"
        else
          echo "${YELLOW}Root daemon install failed — partial lock remains active.${RESET}"
        fi
      else
        echo "${YELLOW}Admin password skipped — partial internal keyboard lock remains active.${RESET}"
      fi
    elif [ -x "/usr/local/bin/internal-kb-guard" ] && [ -f "/Library/Application Support/mac-hw-guard/internal_keyboard_disabled" ] && [ $HAVE_SUDO -eq 1 ]; then
      echo "Re-applying full internal keyboard lock..."
      sudo /usr/local/bin/internal-kb-guard apply || true
    fi
  fi
  if [ -f "$GUARD_PLIST" ]; then
    launchctl unload "$GUARD_PLIST" 2>/dev/null || true
    launchctl load -w "$GUARD_PLIST" 2>/dev/null || true
  fi
  if "$GUARD_BIN" apply; then
    record "Hardware Guard" "OK" "Settings preserved & applied"
  else
    record "Hardware Guard" "WARN" "Check mac-hw-guard output"
  fi
else
  record "Hardware Guard" "SKIP" "mac-hw-guard not found"
fi

# Final Summary
echo ""
echo "${BOLD}========================================${RESET}"
echo "${BOLD}              UPDATE SUMMARY            ${RESET}"
echo "${BOLD}========================================${RESET}"
for entry in "${SUMMARY[@]}"; do
  IFS="|" read -r label state detail <<< "$entry"
  case "$state" in
    OK)   COLOR="$GREEN" ;;
    WARN) COLOR="$YELLOW" ;;
    *)    COLOR="$BLUE" ;;
  esac
  printf "  %-16s ${COLOR}[%s]${RESET} %s\n" "$label" "$state" "$detail"
done
echo "${BOLD}========================================${RESET}"
echo "Finished at: $(date '+%Y-%m-%d %H:%M:%S')"

# Notify if macOS requested a restart (no Y/N prompt)
if [ $NEEDS_RESTART -eq 1 ]; then
  echo ""
  echo "${YELLOW}${BOLD}NOTE: macOS updates require a restart. Please restart your Mac when convenient.${RESET}"
fi

echo ""
echo "Done! Closing in 10 seconds (or press Enter now)..."
read -t 10 -r _ 2>/dev/null || true
