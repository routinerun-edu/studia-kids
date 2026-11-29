#!/bin/sh
# raid-engine.js(월말 보스 레이드 엔진)를 고친 뒤 실행: apps-script/Code.gs 맨 아래 사본을 똑같이 바꿔요.
set -e
cd "$(dirname "$0")"
F=apps-script/Code.gs
S='/* ==MR-ENGINE-START (raid-engine.js 사본, 직접 고치지 말고 ./sync-raid.sh) == */'
E='/* ==MR-ENGINE-END== */'
if grep -qF "$S" "$F"; then
  awk -v s="$S" -v e="$E" 'index($0,s){skip=1;next} index($0,e){skip=0;next} !skip' "$F" > "$F.tmp" && mv "$F.tmp" "$F"
fi
{ printf '\n%s\n' "$S"; cat raid-engine.js; printf '%s\n' "$E"; } >> "$F"
echo "Code.gs 안의 레이드 엔진을 바꿨어요"
