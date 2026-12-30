#!/bin/bash
# stage.sh <NN> <path...>: stage hanya file section + hunk INLINE_* api.ts, uji di salinan terpisah
S="$(cygpath -m "${TEMP:-/tmp}")/audit-figma"; C="$S/salinan"; N=$1; shift; mkdir -p "$C"
[ -e "$C/node_modules" ] || powershell -NoProfile -Command "New-Item -ItemType Junction -Path '$C/node_modules' -Target '$(pwd -W)/node_modules' | Out-Null"
git add -- "$@" audit/sections/section-$N.md 2>/dev/null
rtk bypass git diff -- src/core/api/api.ts 2>/dev/null > "$S/api.full"
node -e 'const f=require("fs");const s=f.readFileSync(process.argv[1],"utf8");const p=s.split(/\n(?=@@ )/);const k=p.slice(1).filter(h=>h.split("\n").some(l=>/^\+const INLINE_/.test(l)));if(k.some(h=>/^\+.*returnTo/m.test(h))){console.log("PERINGATAN: hunk tercampur");process.exit(3)}f.writeFileSync(process.argv[2],k.length?[p[0],...k].join("\n").replace(/\n?$/,"\n"):"");console.log("hunk api.ts: "+k.length)' "$S/api.full" "$S/api.patch" || exit 3
[ -s "$S/api.patch" ] && (cd "$(git rev-parse --show-toplevel)" && git apply --cached --recount "$S/api.patch")
echo "file staged: $(git diff --cached --name-only | wc -l)"; git diff --cached --name-only | grep -E 'src/(components|styles)|errors/' && echo "PERINGATAN: di luar cakupan"
rtk bypass git diff --cached -- src/core 2>/dev/null | grep '^[+-]' | cut -c1-90
T=$(git write-tree); rm -rf "$C/src" "$C/dist"
(cd "$(git rev-parse --show-toplevel)" && git archive "$T:ta-absensi-dev" | tar -x -C "$(cygpath -u "$C")" --exclude=node_modules)
cd "$C" || exit 1
{ timeout 100 node node_modules/vite/bin/vite.js build >"$S/build.log" 2>&1; echo "build exit $?"; } &
node node_modules/oxlint/bin/oxlint . >"$S/lint.log" 2>&1; echo "lint exit $? warn $(grep -c warning "$S/lint.log")"
wait
node "C:/Users/LENOVO/AppData/Local/npm-cache/_npx/5abcb55351612887/node_modules/typescript/bin/tsc" -p tsconfig.app.json --noEmit --incremental false >"$S/tsc.log" 2>&1; echo "tsc errors $(grep -c 'error TS' "$S/tsc.log")"
