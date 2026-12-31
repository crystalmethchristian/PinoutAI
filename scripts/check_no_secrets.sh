#!/bin/bash
# Fails (exit 1) if the app/server could write an API key or token to a log, or if a token is hard-coded in the app.
# Run automatically by android-app/build_pinoutai.sh.
cd "$(dirname "$0")/.." || exit 2
bad=0
hits=$(grep -rn -i -E "Log\.[a-z]\(|System\.out|printStackTrace" android-app/src --include=*.java | grep -v "\.bak" | grep -i -E "key|token|secret|password|bearer|auth")
[ -n "$hits" ] && { echo "Java logging near a secret:"; echo "$hits"; bad=1; }
hits=$(grep -n -i -E "console\.(log|info|warn|error|debug)" static/*.js android-app/assets/standalone.html | grep -i -E "key|token|secret|bearer|authorization")
[ -n "$hits" ] && { echo "JS console near a secret:"; echo "$hits"; bad=1; }
hits=$(grep -n -E "print\(|logging\.|log\.(info|debug|warning|error)" $(ls server.py hermes_bridge.py pairing.py car_relay.py 2>/dev/null || true) | grep -i -E "api_key|token|secret|bearer|authorization|VOICE_AUTH|llm_key")
[ -n "$hits" ] && { echo "Python logging near a secret:"; echo "$hits"; bad=1; }
hits=$(grep -rn -E "(TOKEN|SECRET|API_KEY|PASSWORD)[A-Za-z_]*\s*=\s*\"[A-Za-z0-9_\-]{24,}\"" android-app/src android-app/AndroidManifest.xml --include=*.java --include=*.xml | grep -v "\.bak")
[ -n "$hits" ] && { echo "Hard-coded secret in the app:"; echo "$hits"; bad=1; }
[ $bad -eq 0 ] && echo "secret check: clean"
exit $bad
