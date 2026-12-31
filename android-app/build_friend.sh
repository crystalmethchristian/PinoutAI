#!/usr/bin/env bash
# A copy of the app for one person, already set to their AI service with their key inside.
# Usage: build_friend.sh <output.apk> <keyfile> [service_url] [model]
# Anyone holding the APK can dig the key out, so treat the file as a secret.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT=${1:?output apk}; KEYFILE=${2:?key file}
URL=${3:-https://api.openai.com/v1}; MODEL=${4:-gpt-4o-mini}
JS=$(mktemp); trap 'rm -rf "$JS" "$HERE/assets/web" "$HERE/app/build" "$HERE/build/PinoutAI.apk" "$HERE/build/maurice-voice.apk"' EXIT
python3 - "$KEYFILE" "$URL" "$MODEL" > "$JS" <<'PY'
import json, re, sys
key = re.search(r"[A-Za-z0-9_\-]{16,128}", open(sys.argv[1]).read()).group(0)
print("window.PAI_BUNDLED = %s;" % json.dumps({"url": sys.argv[2], "model": sys.argv[3], "key": key}))
PY
BUNDLE_JS="$JS" "$HERE/build_pinoutai.sh" --release
install -m 600 "$HERE/build/PinoutAI.apk" "$OUT"
git -C "$HERE/.." checkout -q android-app/assets/pinout_mobile.ver
echo "Built $OUT (keep it private)"
