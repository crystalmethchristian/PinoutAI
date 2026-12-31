# PinoutAI

An Android OBD-II diagnostic and AI voice assistant that runs on your phone with **zero built-in server or account requirement**.

## Features
- **Prepackaged offline OBD-II library:** `android-app/assets/pinout_mobile.db` ships with **43,149** manufacturer-specific UDS/Mode-22 signals and **18,677** DTC definitions.
- **OpenDBC CAN database:** `can.db` includes **78** DBC definitions (`4,107` messages, `32,133` signals). See `can.db.LICENSE-opendbc.txt`.
- **Full on-device OBD tools:** Live telemetry, DTC scan/lookup, readiness monitors, freeze frame, VIN decode, trends, vehicle inspection, module scanning, and optional gated write commands.
- **Bring Your Own Key (BYOK):** Plug in your own API key from **OpenAI**, **OpenRouter**, **Gemini**, **Groq**, **Ollama**, or any OpenAI-compatible endpoint.
- **Connect your own agent (QR pairing):** Pair with your own self-hosted agent server (Hermes or compatible) via one-time QR code exchange (`pairing.py`).

## Build the Android App
```bash
cd android-app
./build_pinoutai.sh
```
Install on a connected device:
```bash
ADB_SERIAL=<device> ./build_pinoutai.sh --install
```

For a release or Play Store bundle, create your own `android-app/release.keystore` and `android-app/keystore.properties` (both are gitignored).

## Privacy & Security
- No remote server, API key, token, or personal vehicle history is built into the app.
- Run `./scripts/check_no_secrets.sh` before publishing changes.
- See [PRIVACY_POLICY.md](PRIVACY_POLICY.md) and [TESTER_GUIDE.md](TESTER_GUIDE.md).
