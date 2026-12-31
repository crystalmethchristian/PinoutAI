/* The home screen with no home server: this file answers what the server would, on the phone.
   It only acts at the app's own built-in address; with a paired server it does nothing. */
(() => {
  if (location.host !== "app.pinoutai.invalid") return;
  window.paiLocal = true;
  const native = () => window.PinoutNative;
  const BRIDGE = "http://127.0.0.1:8765";
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

  // ---------- which AI ----------
  const given = window.PAI_BUNDLED || {};
  const secret = () => native()?.secureGet?.("byok_key") || "";
  const config = () => ({
    url: localStorage.getItem("byok_url") || given.url || "https://api.openai.com/v1",
    model: localStorage.getItem("byok_model") || given.model || "gpt-4o-mini",
    key: secret() || given.key || "",
  });
  window.paiModel = config().model;
  let agent = null;
  const theAgent = () => (agent ||= window.PaiAgent(config));

  // ---------- chats, kept on the phone ----------
  const STORE = "pai_sessions_v1";
  const sessions = () => read(STORE, []);
  function keep(session) {
    const all = [session, ...sessions().filter((s) => s.id !== session.id)].slice(0, 40);
    for (let n = all.length; n > 0; n--) {
      try { localStorage.setItem(STORE, JSON.stringify(all.slice(0, n))); return; } catch {}
    }
  }
  const blank = () => ({ id: "p" + Date.now().toString(36), title: "New chat", last_activity_at: 0, messages: [], history: [] });
  const listing = (q) => sessions()
    .filter((s) => !q || s.messages.some((m) => m.content.toLowerCase().includes(q.toLowerCase())))
    .map((s) => ({ id: s.id, title: s.title, last_activity_at: s.last_activity_at, message_count: s.messages.length, preview: s.messages.at(-1)?.content.slice(0, 90) || "" }));

  // ---------- the server's web answers ----------
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  const real = window.fetch.bind(window);
  async function answer(path, url, init) {
    const method = (init?.method || "GET").toUpperCase();
    const body = () => { try { return JSON.parse(init.body); } catch { return {}; } };
    const car = async (p, opts) => { try { return await real(BRIDGE + p, opts); } catch { return json({ ok: false, running: false, connected: false, error: "OBD is off" }); } };
    if (path === "app-config") return json({ assistant_name: "PinoutAI", user_name: "", onboarded: true, version: "local" });
    if (path === "models") {
      const { model } = config();
      return json({ default: model, models: [{ id: model, proxy_id: model, label: model, status: "loaded" }] });
    }
    if (path === "capabilities") return json({ server: "local", subagents: { available: false, reason: "Needs your own agent server", models: [] } });
    if (path === "providers") return json({ ok: true, providers: [] });
    if (path === "voices") return json({ voices: [] });
    if (path === "bookmarks") return json({ ok: true, bookmarks: [] });
    if (path === "sessions") return json({ sessions: listing("") });
    if (path === "sessions/search") return json({ sessions: listing(url.searchParams.get("q") || "") });
    if (path.startsWith("sessions/") && method === "DELETE") {
      localStorage.setItem(STORE, JSON.stringify(sessions().filter((s) => s.id !== decodeURIComponent(path.slice(9)))));
      return json({ ok: true });
    }
    if (path === "system/health") return json({ ok: true, items: [] });
    if (path === "obd/status") return car("/status");
    if (path === "obd/telemetry") return car("/snapshot");
    if (path === "obd/series") return car("/series");
    if (path === "obd/config") return car("/config", method === "POST" ? { method, headers: { "Content-Type": "application/json" }, body: init.body } : undefined);
    if (path === "car/relay/poll") return json({ ok: false }, 404);
    if (path === "settings" && method === "GET") return json({ ok: true, exists: false, settings: {} });
    return json({ ok: false, error: "This needs your own home server." }, 200);
  }
  window.fetch = (input, init) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return real(input, init);
    return answer(url.pathname.slice(5), url, init);
  };

  // ---------- the server's live connection ----------
  const Socket = window.WebSocket;
  class Local {
    constructor() {
      this.readyState = 0; this.session = blank(); this.voice = true; this.stop = null;
      setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 30);
    }
    emit(msg) { this.onmessage?.({ data: JSON.stringify(msg) }); }
    close() { this.readyState = 3; this.stop?.abort(); }
    open(session) {
      this.stop?.abort();
      this.session = session;
      this.emit({ type: "session_loaded", session_id: session.id, title: session.title, messages: session.messages });
    }
    send(raw) {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      if (msg.type === "init") {
        this.voice = msg.voice_replies !== false;
        const old = sessions().find((s) => s.id === msg.session_id);
        if (old) this.open(old);
        else this.emit({ type: "session", session_id: this.session.id, title: this.session.title });
      } else if (msg.type === "ping") this.emit({ type: "pong" });
      else if (msg.type === "set_voice_replies") this.voice = msg.enabled !== false;
      else if (msg.type === "new_session") {
        this.stop?.abort(); this.session = blank();
        this.emit({ type: "session_loaded", session_id: this.session.id, title: this.session.title, messages: [] });
      } else if (msg.type === "load_session") {
        const found = sessions().find((s) => s.id === msg.session_id);
        if (found) this.open(found);
      } else if (msg.type === "cancel" || msg.type === "cancel_turn") {
        this.stop?.abort(); native()?.stopNativeSpeech?.();
      } else if (msg.type === "user_text") this.ask(String(msg.text || "").trim());
    }
    async ask(text) {
      if (!text) return this.emit({ type: "status", state: "idle", detail: "Ready" });
      if (!config().key && !/127\.0\.0\.1|localhost/.test(config().url)) {
        this.emit({ type: "error", message: "Add your AI key first: Settings, top of the list." });
        return this.emit({ type: "status", state: "idle", detail: "Ready" });
      }
      this.stop?.abort();
      const stop = (this.stop = new AbortController());
      const session = this.session, started = Date.now();
      let shown = "";
      this.emit({ type: "status", state: "thinking", detail: config().model });
      try {
        const { reply, used } = await theAgent().ask(session.history, text, {
          signal: stop.signal,
          onText: (all) => {
            if (!all.startsWith(shown)) { this.emit({ type: "assistant_reset" }); shown = ""; }
            this.emit({ type: "assistant_delta", text: all.slice(shown.length) });
            shown = all;
          },
          onTool: (name, args) => { shown = ""; this.emit({ type: "tool_call", name, args }); this.emit({ type: "status", state: "tool", detail: name }); },
        });
        session.messages.push({ role: "user", content: text }, { role: "assistant", content: reply });
        session.history.splice(0, Math.max(0, session.history.length - 60));
        while (session.history.length && session.history[0].role !== "user") session.history.shift();
        if (session.title === "New chat") session.title = text.slice(0, 48);
        session.last_activity_at = Date.now() / 1000;
        keep(session);
        this.emit({ type: "assistant_done", text: reply, elapsed_s: (Date.now() - started) / 1000, tools_used: used });
        this.emit({ type: "session", session_id: session.id, title: session.title });
        if (this.voice) this.say(reply, stop.signal);
      } catch (e) {
        if (e.name === "AbortError") this.emit({ type: "turn_cancelled" });
        else this.emit({ type: "error", message: e.message });
      }
      this.emit({ type: "status", state: "idle", detail: "Ready" });
    }
    // The service's own voice where it has one (the Tower does); otherwise the phone's.
    async say(text, signal) {
      const { url, key } = config();
      try {
        const r = await real(url.replace(/\/+$/, "") + "/audio/speech", { method: "POST", signal,
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify({ model: "tts-1", voice: "bm_george", input: text.slice(0, 900), response_format: "wav" }) });
        if (!r.ok) throw new Error("no voice");
        const audio = await r.arrayBuffer();
        if (!signal.aborted) this.onmessage?.({ data: audio });
      } catch { if (!signal.aborted) native()?.speakNative?.(text.slice(0, 900)); }
    }
  }
  Local.CONNECTING = 0; Local.OPEN = 1; Local.CLOSING = 2; Local.CLOSED = 3;
  window.WebSocket = function (url, protocols) {
    return String(url).startsWith(`wss://${location.host}/`) ? new Local() : new Socket(url, protocols);
  };
  Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });

  // ---------- screen: hide what needs a home server, add the AI key ----------
  const style = document.createElement("style");
  style.textContent = `.mode-bar, #modeLive, .stab-panel[data-panel="voice"], #photoBtn, [data-quick="farm"], [data-quick="savecall"], [data-quick="idpart"],
    [data-prompt="__IDPART__"], [data-prompt*="farm status"], .stab-btn[data-tab="voice"], .stab-btn[data-tab="brain"], #presetBar { display: none !important; }`;
  document.head.append(style);

  // Talking uses the phone's own speech recognition.
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest?.("#orbBtn")) return;
    e.stopImmediatePropagation(); e.preventDefault();
    native()?.startVoiceInput?.();
  }, true);
  window.__pinoutVoiceResult = (spoken) => {
    const box = document.getElementById("textInput");
    if (!spoken || !box) return;
    box.value = spoken;
    (document.getElementById("sendBtn") || box.form?.querySelector("button[type=submit]"))?.click();
  };

  function keyCard() {
    const body = document.querySelector("#settingsModal .settings-body");
    if (!body || document.getElementById("paiKeyCard")) return;
    const card = document.createElement("div");
    card.id = "paiKeyCard";
    card.style.cssText = "border:1px solid rgba(148,163,184,.3);border-radius:12px;padding:12px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px";
    const title = document.createElement("b");
    title.textContent = "Your AI";
    const field = (label, value, type = "text") => {
      const input = document.createElement("input");
      input.type = type; input.value = value; input.placeholder = label; input.setAttribute("aria-label", label);
      input.style.cssText = "padding:9px;border-radius:8px;border:1px solid rgba(148,163,184,.3);background:#081020;color:#f1f5f9";
      return input;
    };
    const url = field("Service address", config().url);
    const model = field("Model name", config().model);
    const key = field(given.key && !secret() ? "Key built in (type to replace)" : "API key", secret(), "password");
    const presets = [
      ["OpenAI", "https://api.openai.com/v1", "gpt-4o-mini"],
      ["OpenRouter", "https://openrouter.ai/api/v1", "openai/gpt-4o-mini"],
      ["Gemini", "https://generativelanguage.googleapis.com/v1beta/openai", "gemini-2.0-flash"],
      ["Groq", "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile"],
      ["Ollama", "http://127.0.0.1:11434/v1", "llama3.2"],
    ];
    const presetRow = document.createElement("div");
    presetRow.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
    for (const [label, pUrl, pModel] of presets) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn preset-btn"; b.textContent = label;
      b.style.cssText = "padding:4px 8px;font-size:12px";
      b.onclick = () => { url.value = pUrl; model.value = pModel; };
      presetRow.append(b);
    }
    const note = document.createElement("small");
    const save = document.createElement("button");
    save.type = "button"; save.className = "btn preset-btn"; save.textContent = "Save";
    save.onclick = () => {
      const cleanUrl = url.value.trim();
      const cleanModel = model.value.trim();
      if (cleanUrl) localStorage.setItem("byok_url", cleanUrl);
      else localStorage.removeItem("byok_url");
      if (cleanModel) localStorage.setItem("byok_model", cleanModel);
      else localStorage.removeItem("byok_model");
      native()?.secureSet?.("byok_key", key.value.trim());
      note.textContent = "Saved. Reopening…";
      setTimeout(() => location.reload(), 400);
    };
    const pair = document.createElement("button");
    pair.type = "button"; pair.className = "btn preset-btn"; pair.textContent = "📷 Connect my own agent (QR)";
    pair.onclick = () => native()?.scanPairingQr?.();
    card.append(title, presetRow, url, model, key, save, pair, note);
    body.prepend(card);
  }
  document.addEventListener("DOMContentLoaded", () => {
    keyCard();
    const curModel = config().model;
    const sub = document.getElementById("sessionSub");
    if (sub) sub.textContent = "On-device · " + curModel;
    const picker = document.getElementById("modelPickerLabel");
    if (picker) picker.textContent = curModel;
    const welcome = document.getElementById("welcomeSub");
    if (welcome) welcome.textContent = "Tap to talk, or type. Tap OBD to connect your car.";
    document.querySelector('.stab-btn[data-tab="call"]')?.click();
    if (!config().key && !/127\.0\.0\.1|localhost/.test(config().url)) document.getElementById("settingsBtn")?.click();
  });
})();
