# PinoutAI test build: quick start

Thanks for trying this. It is an experimental app that reads your car through a cheap Bluetooth OBD-II adapter and explains what it finds with an AI. **It is a test build with no warranty. Never use it while driving, and don't rely on it for safety decisions.**

## What you need
- An Android phone (Android 10 or newer).
- An ELM327 Bluetooth OBD-II adapter (about $10-20) plugged into your car's diagnostic port (usually under the dash, driver's side).
- An API key from an AI service, or your own agent server with a QR code (not needed for the demo car).

## Install
1. Send the APK file (`PinoutAI-3.24.0.apk`) to your phone and open it.
2. Android will ask to allow installing from this source. Allow it for that one app (your browser or file manager).
3. Open **PinoutAI**. Read and accept the first screen.

## Choose how PinoutAI thinks (first screen after accepting)
- **My own API key**: paste a key from OpenAI, OpenRouter, Gemini or Groq. Needs internet. Your provider bills you.
- **Connect my agent**: if you have an agent server, scan its QR code.
- **Just look around**: a demo car, no adapter needed.

## Finish setup
Open the setup drawer (the gear). Work down the **Setup checklist** and tap **Fix** on anything marked ⬜: Bluetooth, notifications, choose your OBD adapter. "Location all the time" lets trips be recorded with the screen off; it is optional.

## Pair your adapter (inside the app)
1. Plug the adapter into the car and turn the key to ON (engine can be off or running).
2. Setup drawer (the gear) → **Find, pair or choose your adapter** → **Find adapters**.
3. Tap yours (often named "OBDII", "ELM327" or "vLinker"). If the phone asks for a code, try `1234` or `0000`.

## Using it
- Ask in plain words: "How hot is the engine?", "What does P0128 mean?", "Is my car ready for an emissions test?"
- **Car** menu: live gauges, trouble codes, readiness, trips, recalls, drive health (after a few trips) and a guided EVAP check.
- If a new trouble code appears while connected, you get a notification; open the app to have it explained.
- Your chat is kept on the phone. The new-chat button erases it.
- Clearing codes and system tests are **off** until you turn on *Advanced car commands* in Privacy & security. Clearing codes also erases the freeze frame and resets emissions readiness, so only do it when you mean to.

- **Deep Thinking** (settings): off by default. Turn it on when you want the AI to reason
  through a problem before answering — better diagnostics, but the first reply takes a few
  seconds longer. Normal chat stays instant with it off.

## Your privacy
- Nothing is sent anywhere unless you pick an AI service or a server. Your API key is stored encrypted on the phone.
- In **Privacy & security** you can encrypt logs, block screenshots, lock the app, remove GPS from shared logs, and **delete all your data**.

## If something goes wrong
Setup drawer → Privacy & security → **Send test report**. It shares a text report (app version, phone model, adapter and connection state, recent errors; no keys, passwords, full VIN or location) that you can send to whoever gave you this build. Please say what you were doing and what car and adapter you have.

Things we especially want to hear: did the adapter connect, did anything crash, anything confusing.

- If the Car screen or the AI cannot reach the car while everything is plugged in at home:
  close PinoutAI completely and reopen it — the car bridge restarts with the app.
