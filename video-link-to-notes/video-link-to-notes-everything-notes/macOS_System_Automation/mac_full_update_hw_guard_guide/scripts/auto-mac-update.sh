#!/bin/zsh

# Automatic Background Mac Updater (runs daily via LaunchAgent, no sudo needed)
# Updates Homebrew (formulas + casks + cleanup), Mac App Store (if `mas` installed),
# npm/pnpm global packages, uv tools, and preserves Internal KB OFF + Volume Keys OFF.
# Checks macOS system updates and sends a desktop notification if an OS update is available.

export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export NONINTERACTIVE=1
export HOMEBREW_NO_ENV_HINTS=1
export HOMEBREW_NO_ASK=1
export HOMEBREW_NO_AUTO_UPDATE=1
export npm_config_yes=true
export npm_config_fund=false
export npm_config_audit=false

LOG_FILE="$HOME/Library/Logs/auto-mac-update.log"
mkdir -p "$HOME/Library/Logs"

# Rotate log if > 1 MB
if [ -f "$LOG_FILE" ] && [ "$(stat -f%z "$LOG_FILE" 2>/dev/null || echo 0)" -gt 1048576 ]; then
  mv -f "$LOG_FILE" "${LOG_FILE}.old"
fi

notify() {
  local title="$1"
  local msg="$2"
  /usr/bin/osascript -e "display notification \"${msg}\" with title \"${title}\"" >/dev/null 2>&1 || true
}

{
  echo ""
  echo "========================================"
  echo "Auto Mac Update: $(date '+%Y-%m-%d %H:%M:%S')"
  echo "========================================"

  UPDATED_ITEMS=()

  # 1. Check macOS System Updates (read-only; no sudo)
  if command -v softwareupdate >/dev/null 2>&1; then
    SU_LIST="$(softwareupdate --list 2>&1 || true)"
    if echo "$SU_LIST" | grep -qi "No new software available"; then
      echo "macOS: Up to date"
    elif echo "$SU_LIST" | grep -qiE "^\s*\*\s*Label:|Title:"; then
      echo "macOS: Update available!"
      notify "Mac Update Available" "Open 'Full Mac Update.command' on Desktop to install macOS updates."
    else
      echo "macOS: Check skipped or offline"
    fi
  fi

  # 2. Homebrew (formulas, casks, cleanup)
  if command -v brew >/dev/null 2>&1; then
    echo "--- Homebrew ---"
    brew update && {
      OUTDATED_F="$(brew outdated --formula --quiet 2>/dev/null || true)"
      OUTDATED_C="$(brew outdated --cask --quiet 2>/dev/null || true)"
      if [ -n "$OUTDATED_F" ]; then
        brew upgrade && UPDATED_ITEMS+=("Brew formulas")
      fi
      if [ -n "$OUTDATED_C" ]; then
        brew upgrade --cask && UPDATED_ITEMS+=("Brew apps")
      fi
      brew cleanup --prune=7
    } || echo "WARN: Homebrew step had an issue"
  fi

  # 3. Mac App Store (via mas)
  if command -v mas >/dev/null 2>&1; then
    echo "--- Mac App Store ---"
    MAS_OUT="$(mas outdated 2>/dev/null || true)"
    if [ -n "$MAS_OUT" ]; then
      mas upgrade && UPDATED_ITEMS+=("App Store")
    else
      echo "App Store: Up to date"
    fi
  fi

  # 4. Node global packages (npm / pnpm)
  if command -v npm >/dev/null 2>&1; then
    echo "--- npm global ---"
    npm update -g && UPDATED_ITEMS+=("npm") || echo "WARN: npm update failed"
  fi

  if command -v pnpm >/dev/null 2>&1; then
    PNPM_OUT="$(pnpm list -g --depth=0 2>/dev/null || true)"
    if [ -n "$PNPM_OUT" ] && ! echo "$PNPM_OUT" | grep -qi "No global packages found"; then
      echo "--- pnpm global ---"
      pnpm update -g && UPDATED_ITEMS+=("pnpm") || echo "WARN: pnpm update failed"
    fi
  fi

  # 5. Python uv tools
  if command -v uv >/dev/null 2>&1; then
    UV_TOOLS="$(uv tool list 2>/dev/null | sed '/^[[:space:]]*$/d' || true)"
    if [ -n "$UV_TOOLS" ]; then
      echo "--- uv tools ---"
      uv tool upgrade --all && UPDATED_ITEMS+=("uv tools") || echo "WARN: uv update failed"
    fi
  fi

  # 6. Keep Hardware Guard keys active (do NOT reset user's manual volume mid-day)
  if [ -x "$HOME/.local/bin/mac-hw-guard" ]; then
    echo "--- Hardware Guard ---"
    "$HOME/.local/bin/mac-hw-guard" apply-keys-only || true
  fi

  echo "Finished: $(date '+%Y-%m-%d %H:%M:%S')"
  if [ ${#UPDATED_ITEMS[@]} -gt 0 ]; then
    echo "Updated: ${(j:, :)UPDATED_ITEMS}"
    notify "Mac Auto-Update Complete" "Updated: ${(j:, :)UPDATED_ITEMS}"
  fi
} >> "$LOG_FILE" 2>&1
