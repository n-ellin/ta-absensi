#!/bin/bash
# finish.sh "<pesan>": commit yang sudah di-stage, lalu perbarui PERUBAHAN.md
D="$(dirname "$0")"; A="Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git commit -q -m "$1" -m "$A" 2>/dev/null
node "$D/perubahan.cjs" && git add audit/PERUBAHAN.md 2>/dev/null && git commit -q -m "docs(audit): perbarui daftar perubahan" -m "$A" -- audit/PERUBAHAN.md 2>/dev/null
git log --oneline -2; rtk bypass git status --short
