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

# Stop a running instance (only our meow electron, not other electron apps) and wait until it is really gone:
# while it still holds the single-instance lock, a new one would quit right away. One that hangs can take a while.
stop_meow() {
  local left
  left="$(powershell.exe -NoProfile -Command "
    function Get-Meow { Get-CimInstance Win32_Process -Filter \"name='electron.exe'\" | Where-Object { \$_.CommandLine -like '*\\meow*' } }
    for (\$i = 0; \$i -lt 60 -and @(Get-Meow).Count; \$i++) { Get-Meow | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 500 }
    @(Get-Meow).Count" </dev/null | tr -d '\r')"
  [ "$left" = 0 ] || { echo "error: the old meow does not stop (${left:-?} processes left)" >&2; exit 1; }
}
stop_meow

if [ ! -f node_modules/electron/dist/electron.exe ]; then
  echo "Installing Electron on the Windows side (first run only)..."
  cmd.exe /c "npm install --no-audit --no-fund"
fi

TOKEN="${MEOW_GITLAB_TOKEN:-$(glab config get token --host "$HOST" 2>/dev/null || true)}"
[ -z "$TOKEN" ] && echo "warning: no GitLab token (glab auth login --hostname $HOST)" >&2
# Jira personal access token: env > ~/.bashrc. Autostart runs a non-interactive shell that skips ~/.bashrc,
# so ask an interactive one for it (only the last line: ~/.bashrc may print something first).
JIRA_TOKEN="${MEOW_JIRA_TOKEN:-${JIRA_PERSONAL_TOKEN:-$(bash -ic 'printf "\n%s" "${JIRA_PERSONAL_TOKEN:-}"' 2>/dev/null </dev/null | tail -n1)}}"

# The app writes this file once the cat's window has loaded. A process that merely exists proves nothing:
# right after login it can hang without ever showing the cat, so then it is started again.
READY="$DEST/.ready"
for try in 1 2 3; do
  rm -f "$READY"
  MEOW_READY_FILE="$WIN_LOCAL\\meow\\.ready" MEOW_DEBUG="${MEOW_DEBUG:-}" MEOW_GITLAB_TOKEN="$TOKEN" MEOW_JIRA_TOKEN="$JIRA_TOKEN" \
    WSLENV="MEOW_READY_FILE:MEOW_GITLAB_TOKEN:MEOW_JIRA_TOKEN:MEOW_DEBUG${WSLENV:+:$WSLENV}" \
    powershell.exe -NoProfile -Command "Start-Process -FilePath '$WIN_LOCAL\\meow\\node_modules\\electron\\dist\\electron.exe' -ArgumentList '.' -WorkingDirectory '$WIN_LOCAL\\meow'" </dev/null >/dev/null 2>&1 || true
  for _ in $(seq 60); do
    if [ -f "$READY" ]; then echo "$(date '+%F %T') meow is running 🐱  (right-click the cat for the menu)"; exit 0; fi
    sleep 1
  done
  echo "$(date '+%F %T') meow did not come up (try $try)" >&2
  stop_meow
done
echo "error: meow did not start" >&2
exit 1
