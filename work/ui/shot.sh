#!/usr/bin/env bash
# usage: shot.sh "query" out.png   (real 390x844 mobile viewport via the kit's smoke driver)
cd "$(dirname "$0")"
node ../../../vibers-league/bin/smoke.mjs --url "file:///$(cygpath -m "$PWD")/lab.html?$1" --title-only --at title --shot "$2" 2>&1 | grep -v "^shot" | grep -v '^OK' 
