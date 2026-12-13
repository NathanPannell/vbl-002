#!/usr/bin/env bash
out="$1"; q="${2:-}"; sz="${3:-390,844}"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --mute-audio --use-angle=swiftshader --enable-unsafe-swiftshader --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=2 --window-size=$sz --virtual-time-budget=4000 --screenshot="$(cygpath -w "$PWD/$out")" "file:///C:/repo/vibers-league-workspace/game/work/cham/lab3d.html$q" 2>/dev/null
ls -la "$out"
