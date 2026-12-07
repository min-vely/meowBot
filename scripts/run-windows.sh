#!/usr/bin/env bash
# Sync ~/meow to %LOCALAPPDATA%\meow and launch it with Windows Electron, so the
# widget is a native Windows window that stays on top of everything.
set -euo pipefail
# Started at login, WSL may not have the Windows folders on PATH.
export PATH="$PATH:/mnt/c/Windows/System32:/mnt/c/Windows/System32/WindowsPowerShell/v1.0"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
# GitLab host for the glab token: env > config/config.json > config/config.example.json
CFG="$SRC/config/config.json"; [ -f "$CFG" ] || CFG="$SRC/config/config.example.json"
HOST="${MEOW_GITLAB_HOST:-$(python3 -c 'import json,sys;from urllib.parse import urlparse;print(urlparse(json.load(open(sys.argv[1]))["gitlabHost"]).hostname)' "$CFG")}"

WIN_LOCAL="$(cmd.exe /c "echo %LOCALAPPDATA%" 2>/dev/null | tr -d '\r')"
DEST="$(wslpath "$WIN_LOCAL\\meow")"
mkdir -p "$DEST"
rsync -a --delete --exclude node_modules --exclude .git "$SRC/" "$DEST/"
cd "$DEST"   # a /mnt/c cwd so cmd.exe doesn't complain about UNC paths

# Stop a running instance (only our meow electron, not other electron apps).
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='electron.exe'\" | Where-Object { \$_.CommandLine -like '*\\meow*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" >/dev/null 2>&1 || true

if [ ! -f node_modules/electron/dist/electron.exe ]; then
  echo "Installing Electron on the Windows side (first run only)..."
  cmd.exe /c "npm install --no-audit --no-fund"
fi

TOKEN="${MEOW_GITLAB_TOKEN:-$(glab config get token --host "$HOST" 2>/dev/null || true)}"
[ -z "$TOKEN" ] && echo "warning: no GitLab token (glab auth login --hostname $HOST)" >&2

MEOW_DEBUG="${MEOW_DEBUG:-}" MEOW_GITLAB_TOKEN="$TOKEN" WSLENV="MEOW_GITLAB_TOKEN:MEOW_DEBUG${WSLENV:+:$WSLENV}" \
  powershell.exe -NoProfile -Command "Start-Process -FilePath '$WIN_LOCAL\\meow\\node_modules\\electron\\dist\\electron.exe' -ArgumentList '.' -WorkingDirectory '$WIN_LOCAL\\meow'" </dev/null >/dev/null 2>&1
echo "meow is running 🐱  (right-click the cat for the menu)"
