#!/usr/bin/env bash
# Auto-sync PinOut definitions from obd_pack.db -> PinoutAI.apk (always stays in parity!)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_DIR="$ROOT/android-app"
SRC_DB="$ROOT/obd_pack.db"
OUT_DB="$APP_DIR/assets/pinout_mobile.db"
VER_FILE="$APP_DIR/assets/pinout_mobile.ver"
SDK_DIR="$HOME/Android/Sdk"
BT=$(ls -1 "$SDK_DIR/build-tools" | sort -V | tail -n1)
PL=$(ls -1 "$SDK_DIR/platforms" | sort -V | tail -n1)

if [ ! -f "$SRC_DB" ]; then
  echo "[PinoutAI] Using prepackaged database: $OUT_DB"
else
echo "[PinoutAI] Syncing latest PinOut signals & DTC definitions from $SRC_DB..." 
python3 - "$SRC_DB" "$OUT_DB" "$VER_FILE" <<'PY'
import hashlib, os, sqlite3, sys, time

src_db, out_db, ver_file = sys.argv[1], sys.argv[2], sys.argv[3]
if os.path.exists(out_db):
    os.remove(out_db)

scon = sqlite3.connect(f"file:{src_db}?mode=ro", uri=True)
dcon = sqlite3.connect(out_db)
dcon.execute("""
CREATE TABLE signals (
    kind TEXT NOT NULL DEFAULT 'obd',
    vehicle TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    hdr TEXT DEFAULT '',
    rax TEXT DEFAULT '',
    eax TEXT DEFAULT '',
    cmd TEXT DEFAULT '',
    formula TEXT DEFAULT '',
    unit TEXT DEFAULT '',
    extra TEXT DEFAULT '',
    year_from INTEGER,
    year_to INTEGER
)
""")
dcon.execute("""
CREATE TABLE dtcs (
    code TEXT NOT NULL,
    make TEXT DEFAULT '',
    description TEXT NOT NULL,
    possible_causes TEXT DEFAULT ''
)
""")

# 'obd' = active read signals (need a command); 'can' = passive CAN broadcast frame definitions (reference only)
# Source-schema tolerant: obd_pack.db may or may not carry eax/year_from/year_to (the 2026-12-25
# pack rebuild dropped them); the bundled DB always keeps the full shape the app reads.
src_cols = {r[1] for r in scon.execute("PRAGMA table_info(signals)")}
_missing = {"eax", "year_from", "year_to"} - src_cols
if _missing:
    print(f"[PinoutAI] WARNING: source obd_pack.db signals missing {sorted(_missing)} — "
          "bundled DB will carry ''/NULL fillers and live signal lookups degrade. "
          "Rebuild the pack (build_obd_pack.py) first.", file=sys.stderr)
def pick(col, fill):
    return col if col in src_cols else f"{fill} AS {col}"
sig_rows = scon.execute(
    "SELECT kind, vehicle, name, description, hdr, rax, "
    + pick("eax", "''") + ", cmd, formula, unit, extra, "
    + pick("year_from", "NULL") + ", " + pick("year_to", "NULL") + " FROM signals "
    "WHERE (kind='obd' AND cmd != '') OR kind='can'"
).fetchall()
dcon.executemany("INSERT INTO signals VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)", sig_rows)

dtc_rows = scon.execute("SELECT code, make, description, possible_causes FROM dtcs").fetchall()
dcon.executemany("INSERT INTO dtcs VALUES (?,?,?,?)", dtc_rows)

dcon.execute("CREATE INDEX idx_sig_veh ON signals(kind, vehicle)")
dcon.execute("CREATE INDEX idx_sig_name ON signals(name)")
dcon.execute("CREATE INDEX idx_dtc_code ON dtcs(code)")
dcon.commit()
dcon.execute("VACUUM")
dcon.close()
scon.close()

ver = f"{len(sig_rows)}_{len(dtc_rows)}_{int(time.time())}"
with open(ver_file, "w") as f:
    f.write(ver + "\n")
print(f"[PinoutAI] Bundled {len(sig_rows)} brand signals + {len(dtc_rows)} DTCs -> {os.path.getsize(out_db)//1024} KB (ver={ver})")
PY
fi

mkdir -p "$APP_DIR/res/mipmap-xxxhdpi"
mkdir -p "$APP_DIR/assets/car"
cp "$ROOT"/static/car{.js,.css,-local.js,-decode.js,-more.js,-gauges.js,-pro.js,-active.js,-health.js,-extra.js,-standalone.css} "$ROOT"/static/setup-check.js "$ROOT"/static/security-panel.js "$ROOT"/static/agent-core.js "$ROOT"/static/onboarding.js "$ROOT"/static/report-reply.js "$APP_DIR/assets/car/"
cp "$ROOT"/static/icon-192.png "$APP_DIR/res/mipmap-xxxhdpi/ic_launcher.png"
# The one screen: the whole page travels inside the app, so it looks the same with or without home.
rm -rf "$APP_DIR/assets/web"
mkdir -p "$APP_DIR/assets/web/static/vendor"
cp "$ROOT"/static/{index.html,manifest.webmanifest,icon-192.png,icon-512.png} "$APP_DIR/assets/web/"
cp "$ROOT"/static/*.{js,css,png} "$APP_DIR/assets/web/static/"
cp "$ROOT"/static/vendor/* "$APP_DIR/assets/web/static/vendor/"
rm -f "$APP_DIR/assets/web/static/sw.js"
# A build for one person can carry their service and key (build_friend.sh).
[ -n "${BUNDLE_JS:-}" ] && cp "$BUNDLE_JS" "$APP_DIR/assets/web/static/bundled.js"
cd "$APP_DIR"
export ANDROID_HOME="${ANDROID_HOME:-$SDK_DIR}"
if [[ "${1:-}" != "--release" && "${1:-}" != "--aab" && ! -f "$APP_DIR/debug.keystore" ]]; then
  echo "[PinoutAI] Generating local debug.keystore..."
  keytool -genkeypair -v -keystore "$APP_DIR/debug.keystore" -storepass android \
    -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi
"$ROOT"/scripts/check_no_secrets.sh || { echo "Build stopped: secret check failed"; exit 1; }
GRADLE=$(ls -d "$HOME"/.gradle/wrapper/dists/gradle-9.5.0-bin/*/gradle-9.5.0/bin/gradle | head -1)
if [[ "${1:-}" == "--aab" ]]; then
  # Play Store upload: a signed App Bundle (Play re-signs it with its own key; release.keystore is the upload key).
  "$GRADLE" :app:bundleRelease -q
  cp app/build/outputs/bundle/release/app-release.aab build/PinoutAI.aab
  echo "App Bundle: build/PinoutAI.aab"
  exit 0
fi
if [[ "${1:-}" == "--release" ]]; then
  "$GRADLE" :app:assembleRelease -q
  cp app/build/outputs/apk/release/app-release.apk build/PinoutAI.apk
  OUT_KIND=release
else
  "$GRADLE" :app:assembleDebug -q
  cp app/build/outputs/apk/debug/app-debug.apk build/PinoutAI.apk
  OUT_KIND=debug
fi
mkdir -p build
cp build/PinoutAI.apk build/maurice-voice.apk
ls -lh build/PinoutAI.apk

if [[ "${1:-}" == "--install" ]]; then
  ADB=(adb)
  [ -n "${ADB_SERIAL:-}" ] && ADB+=( -s "$ADB_SERIAL" )
  "${ADB[@]}" install -r -i com.android.vending build/PinoutAI.apk
  "${ADB[@]}" shell dumpsys deviceidle whitelist +com.pinoutai.app
  "${ADB[@]}" shell appops set com.pinoutai.app RUN_ANY_IN_BACKGROUND allow
  "${ADB[@]}" shell pm grant com.pinoutai.app android.permission.ACCESS_FINE_LOCATION 2>/dev/null || true
  "${ADB[@]}" shell pm grant com.pinoutai.app android.permission.ACCESS_COARSE_LOCATION 2>/dev/null || true
  "${ADB[@]}" shell am start -n com.pinoutai.app/.MainActivity
fi
