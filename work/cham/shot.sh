#!/usr/bin/env bash
# usage: shot.sh out.png [query]
out="$1"; q="${2:-}"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --mute-audio --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=900,1100 --virtual-time-budget=2500 --screenshot="$(cygpath -w "$PWD/$out")" "file:///C:/repo/vibers-league-workspace/game/work/cham/lab.html$q" 2>/dev/null
ls -la "$out"
