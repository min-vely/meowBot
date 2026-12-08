#!/usr/bin/env bash
# Start meow at Windows login: ./scripts/autostart.sh on|off
# Puts a small .vbs in the user's Startup folder that runs run-windows.sh through
# WSL without a console window. Going through WSL lets the GitLab token still come
# from glab at launch, so it is never written on the Windows side.
# What happened at the last login is in ~/.meow-autostart.log.
set -euo pipefail
# Started at login, WSL may not have the Windows folders on PATH.
export PATH="$PATH:/mnt/c/Windows/System32:/mnt/c/Windows/System32/WindowsPowerShell/v1.0"
RUN="$(cd "$(dirname "$0")" && pwd)/run-windows.sh"
cd /mnt/c   # powershell.exe complains about UNC working directories
STARTUP="$(powershell.exe -NoProfile -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('Startup')" | tr -d '\r')"
[ -n "$STARTUP" ] || { echo "Windows Startup folder not found" >&2; exit 1; }
VBS="$(wslpath "$STARTUP")/meow.vbs"

case "${1:-}" in
  on)
    printf 'CreateObject("WScript.Shell").Run "wsl.exe -d %s --exec bash -lc ""exec '"'%s'"' > ~/.meow-autostart.log 2>&1""", 0, False\r\n' \
      "$WSL_DISTRO_NAME" "$RUN" > "$VBS"
    echo "autostart on: $VBS" ;;
  off)
    rm -f "$VBS"
    echo "autostart off" ;;
  *)
    echo "usage: $0 on|off" >&2; exit 1 ;;
esac
