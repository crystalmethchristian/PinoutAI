if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
// The Car menu: codes, live data, graphs, trips, fuel, maintenance and 0-60.
// Car readings come from the OBD bridge on this phone; records live on the server.
(() => {
  let BRIDGE = "http://127.0.0.1:8765";
  // Set by car-local.js on the standalone page, which has no home server.
  const local = window.mvLocalServer || null;
  const TRIPS = "mv_trips_cache", PENDING = "mv_fuel_pending", AUTOSTART = "mv_obd_autostart";

  // ---------- plumbing ----------
  const api = (p) => (location.pathname.endsWith("/") ? location.pathname : location.pathname + "/") + p;
  async function request(url, body, ms, method) {
    const res = await fetch(url, {
      method: method || (body ? "POST" : "GET"),
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(ms),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  }
  const bridge = (p, body, ms = 4000) => request(BRIDGE + p, body, ms);
  const home = (p, body, method) => request(api("api/obd/" + p), body, 8000, method);
  // Lookups the app can answer from its own library when home doesn't.
  async function onPhone(path) {
    const [kind, query] = path.split("?");
    const arg = (name) => encodeURIComponent(new URLSearchParams(query || "").get(name) || "");
    if (kind === "brand-signals") return request(`http://127.0.0.1:8766/brand-signals?vehicle=${arg("vehicle")}&q=${arg("q")}`, null, 6000);
    if (kind !== "dtc-library") return null;
    const found = await request(`http://127.0.0.1:8766/dtc-lookup?code=${arg("q")}`, null, 5000);
    return { ok: true, items: (found.entries || []).map((e) => ({ code: found.code, description: e.description, possible_causes: e.causes })) };
  }
  const server = local || (async (p, body, method) => {
    try { return await home(p, body, method); } catch (e) {
      const answer = window.PinoutNative && !body && !method ? await onPhone(p) : null;
      if (answer) return answer;
      throw e;
    }
  });
  const stored = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const keep = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const num = (v) => Number(String(v).replace(/[,$\s]/g, ""));
  const fmt = (v, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");
  const day = (ms) => new Date(ms).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const miles = (v) => Math.round(v).toLocaleString();

  // ---------- records for Car Drives ----------
  // Anything the car produces is queued here and filed by the server.
  const LOGQ = "mv_log_queue";
  const stamp = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  let flushing = false;
  async function flushLogs() {
    if (flushing) return;
    flushing = true;
    try {
      for (const entry of stored(LOGQ, [])) {
        const r = await server("drive-logs/event", entry);
        if (!r.ok && r.error !== "Bad record") break;
        keep(LOGQ, stored(LOGQ, []).filter((x) => x.id !== entry.id));
      }
    } catch {}
    flushing = false;
  }
  function logEvent(kind, title, lines, extra = {}) {
    const entry = { id: extra.id || `${kind}-${newId()}`, kind, title, lines, ts: Date.now(), vin: extra.vin || window.mvObdVin || "", csv: extra.csv || "" };
    const queue = [...stored(LOGQ, []).filter((x) => x.id !== entry.id), entry].slice(-500);
    // If the phone's storage for the page is full, keep the record without its big data file.
    if (!keep(LOGQ, queue)) keep(LOGQ, [...queue.slice(0, -1), { ...entry, csv: "", lines: [...lines, "(data file dropped: phone storage full)"] }]);
    flushLogs();
  }

  // Sends finished trips (and any standalone-mode logs) from this phone to the server.
  let syncing = false;
  async function syncLogs() {
    // Only while the app is on screen: a timer that runs all day keeps the radio awake.
    if (syncing || !window.PinoutNative || document.hidden) return;
    syncing = true;
    try {
      await flushLogs();
      const known = new Set((await server("drive-logs")).known);
      try {
        for (const t of (await bridge("/trips")).trips || []) {
          if (t.deleted || String(t.id).startsWith("pinout-") || known.has(t.id)) continue;
          const log = await bridge("/trips/log?id=" + encodeURIComponent(t.id), null, 8000);
          await server("drive-logs/trip", { trip: t, csv: log.csv || "" });
        }
      } catch {}
      const native = window.PinoutNative;
      if (!local && typeof native.logRead === "function") {
        for (const f of JSON.parse(native.logList() || "[]")) {
          const id = `standalone-${f.name}-${f.bytes}`.slice(0, 60);
          if (known.has("event:" + id)) continue;
          const text = native.logRead(f.name);
          if (text) await server("drive-logs/event", { id, kind: "standalone-log", title: "Standalone mode drive log", ts: f.mtime, lines: text.split("\n").slice(0, 4000) });
        }
      }
    } catch {}
    syncing = false;
  }

  // Typical warm-engine ranges; outside them a reading is coloured, not judged.
  const NORMAL = { coolant_f: [160, 225], stft_b1_pct: [-10, 10], ltft_b1_pct: [-10, 10], stft_b2_pct: [-10, 10], ltft_b2_pct: [-10, 10] };
  const offRange = (key, v, rpm) => {
    const range = key === "voltage_v" ? (rpm >= 300 ? [13.2, 14.8] : [12.0, 13.2]) : NORMAL[key];
    return !!range && typeof v === "number" && (v < range[0] || v > range[1]);
  };

  // Poll a few readings fast, then put the bridge back exactly as it was. Speed and RPM
  // stay on a slow tick so a trip being recorded keeps counting.
  async function focus(keys) {
    let before = null;
    try { before = await bridge("/config"); } catch {}
    const all = [...new Set([...keys, "rpm", "speed_mph"])];
    const every = Object.fromEntries(all.map((k) => [k, keys.includes(k) ? 100 : 2000]));
    try { await bridge("/config", { focused_mode: true, focused_pids: all, pid_intervals: every }); } catch {}
    let done = false;
    return () => {
      if (done) return;
      done = true;
      const old = before?.pid_intervals || {};
      const restore = Object.fromEntries(all.filter((k) => old[k] !== undefined).map((k) => [k, old[k]]));
      bridge("/config", { focused_mode: false, pid_intervals: restore }).catch(() => {});
      window.mvApplyDashPolling?.();
    };
  }

  // ---------- small DOM builders (text only, never markup) ----------
  function el(tag, cls, ...kids) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.append(...kids.filter((k) => k !== null && k !== undefined && k !== ""));
    return e;
  }
  const button = (label, cls, onclick) => {
    const b = el("button", cls, label);
    b.type = "button";
    b.onclick = onclick;
    return b;
  };
  const card = (title, ...kids) => el("div", "car-card", title ? el("h4", "", title) : null, ...kids);
  const stats = (...pairs) => el("div", "car-stats", ...pairs.map(([v, l]) => el("div", "car-stat", el("b", "", v), el("small", "", l))));
  const row = (title, sub, right, cls = "") =>
    el("div", "car-row " + cls, el("div", "grow", el("b", "", title), sub ? el("small", "", sub) : null), right);
  const message = (text = "") => el("div", "car-msg", text);
  function input(placeholder, decimal = true) {
    const i = el("input", "car-input");
    i.placeholder = placeholder;
    i.setAttribute("aria-label", placeholder);
    if (decimal) i.inputMode = "decimal";
    return i;
  }
  const deleteButton = (question, run) => {
    const b = button("🗑", "car-del", async (e) => {
      e.stopPropagation();
      if (!confirm(question)) return;
      try { await run(); } catch {}
    });
    b.setAttribute("aria-label", "Delete");
    return b;
  };

  // ---------- the sheet ----------
  const back = button("‹", "icon-btn car-back", () => go(current.parent || "home"));
  back.setAttribute("aria-label", "Back");
  const title = el("h3");
  const close = button("✕", "icon-btn", () => shut());
  close.setAttribute("aria-label", "Close");
  const body = el("div", "car-body");
  const backdrop = el("div", "modal-backdrop", el("div", "modal car-sheet", el("div", "car-head", back, title, close), body));
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) shut(); });
  document.body.appendChild(backdrop);

  const views = {};
  let current = { name: "home" };
  let turn = 0;          // bumps on every screen change so late replies are ignored
  let cleanup = null;    // stops timers belonging to the screen being left

  function leave() {
    turn++;
    if (cleanup) { cleanup(); cleanup = null; }
  }
  async function go(name, arg) {
    leave();
    const view = views[name];
    current = { name, parent: view.parent };
    title.textContent = view.title;
    back.hidden = name === "home";
    body.replaceChildren();
    body.scrollTop = 0;
    const mine = turn;
    await view.render({ arg, alive: () => mine === turn, onLeave: (fn) => { cleanup = fn; } });
  }
  function shut() {
    leave();
    backdrop.classList.remove("open");
  }
  const open = async (name = "home", arg) => {
    backdrop.classList.add("open");
    if (window.mvPickBridge) BRIDGE = await window.mvPickBridge();
    go(name, arg);
  };

  // ---------- home ----------
  async function tripData() {
    try {
      let data = await bridge("/trips");
      if (!data.ok || !Array.isArray(data.trips)) throw new Error("old bridge");
      // Bring PinOut's old trips onto the phone once; the bridge skips ones it has.
      if (!data.trips.some((t) => String(t.id).startsWith("pinout-"))) {
        try {
          const old = (await server("pinout-trips")).trips || [];
          if (old.length && (await bridge("/trips/import", { trips: old })).added) data = await bridge("/trips");
        } catch {}
      }
      keep(TRIPS, { trips: data.trips });
      return { ...data, live: true };
    } catch {
      let cached = stored(TRIPS, null);
      if (!cached) { try { cached = { trips: (await server("pinout-trips")).trips || [] }; } catch {} }
      return { trips: cached?.trips || [], live: false };
    }
  }
  const shownTrips = (data) => data.trips.filter((t) => !t.deleted).sort((a, b) => b.start - a.start);
  const tripMpg = (t) => (t.gallons > 0.02 && t.fuel_miles > 0.2 ? t.fuel_miles / t.gallons : null);

  views.home = {
    title: "🧰 Car",
    async render({ alive }) {
      const tiles = {};
      const tile = (name, ico, label, sub) => {
        const note = el("small", "", sub);
        const b = button("", "car-tile", () => (name === "graphs" ? graphs() : go(name)));
        b.dataset.view = name;
        b.append(el("span", "ico", ico), el("b", "", label), note);
        tiles[name] = note;
        return b;
      };
      const status = message();
      const graphs = () => {
        if (!window.mvCarConnected?.()) { status.textContent = "Graphs need the car connected. Tap OBD and wait for Live."; return; }
        shut();
        window.mvOpenGraphs?.();
      };
      const grid = (...kids) => el("div", "car-grid", ...kids);
      const section = (label) => el("h4", "car-section", label);
      const drive = grid(
        tile("gauges", "🎛️", "Gauges", "Your own layout"),
        tile("scope", "📉", "Graphing", "Triggers and recording"),
        tile("alldata", "📋", "All data", "Every standard reading"),
        tile("live", "📟", "Live data", "Every reading"),
        tile("graphs", "📈", "Graphs", "Trends and inspection"),
        tile("trips", "🧭", "Trips", "History and playback"),
        tile("zero", "⏱️", "0–60", "Acceleration timer"),
        tile("power", "🐎", "Power", "Horsepower estimate"));
      const diagnose = grid(
        tile("scan", "🔎", "Code scan", "Every module"),
        tile("codes", "🧹", "Trouble codes", "Read and clear"),
        tile("guided", "🧭", "Guided tests", "Step by step"),
        tile("actions", "⚙️", "On-car tests", "Commands the car runs"),
        tile("inspect", "🛒", "Used-car check", "Before you buy"),
        tile("recalls", "📣", "Recalls", "NHTSA lookup"),
        tile("health", "🩺", "Health check", "Score and baseline"),
        tile("tests", "🧪", "Sensor tests", "The computer's own results"),
        tile("ecu", "💾", "Computer info", "Software IDs"),
        tile("sensors", "🔩", "My sensors", "Custom readings"),
        tile("can", "📡", "CAN monitor", "Listen to the network"),
        tile("raw", "⌨️", "Raw request", "Read-only console"),
        tile("ford", "🛠️", "Ford tools", "Probe, cal ID, self-tests"));
      const records = grid(
        tile("jobs", "🗂️", "Jobs", "Customers and reports"),
        tile("vehicle", "🚘", "This vehicle", "Details from the VIN"),
        tile("resets", "🔧", "Service resets", "Oil and tire lights"),
        tile("fuel", "⛽", "Fuel", "Fill-ups and MPG"),
        tile("maint", "🔧", "Maintenance", "Log and reminders"),
        tile("adapter", "🔌", "Adapter", "Pair, startup, GPS"),
        tile("credits", "ℹ️", "Credits", "Data and software used"));
      // The standalone screen has its own graphs and OBD switch.
      if (local) for (const name of ["graphs"]) [drive, records].forEach((g) => g.querySelector(`[data-view="${name}"]`)?.remove());

      const auto = el("input");
      auto.type = "checkbox";
      auto.checked = localStorage.getItem(AUTOSTART) === "1";
      auto.onchange = () => {
        localStorage.setItem(AUTOSTART, auto.checked ? "1" : "0");
        autostart();
      };
      const save = tile("export", "💾", "Export", "Save records to the vault as CSV");
      save.onclick = async () => {
        save.disabled = true;
        status.textContent = "Saving…";
        try {
          const data = await tripData();
          const r = await server("export-records", { trips: data.trips, vin: window.mvObdVin || "" });
          status.textContent = r.files.length ? `Saved to ${r.folder}: ${r.files.join(", ")}` : "There are no records to save yet.";
        } catch {
          status.textContent = "Can't reach the server, so nothing was saved.";
        }
        save.disabled = false;
      };
      records.append(save);
      body.append(status, section("Drive"), drive, section("Diagnose"), diagnose, section("Shop, records and setup"), records,
        local ? "" : card("Settings", el("label", "car-switch", auto, el("span", "", "Start OBD when the app opens, so trips record on their own"))));

      window.mvCar.onHome?.([drive, diagnose, records]);
      window.mvCar.dueBadge?.();
      // Fill in the tile summaries without holding up the screen.
      server("fillups?vin=" + encodeURIComponent(window.mvObdVin || "")).then((s) => {
        if (alive() && s.last_mpg !== null) tiles.fuel.textContent = `Last tank ${s.last_mpg} MPG`;
      }).catch(() => {});
      server("maintenance?vin=" + encodeURIComponent(window.mvObdVin || "")).then((m) => {
        const late = m.due.filter((d) => d.status !== "ok").length;
        if (alive() && late) {
          tiles.maint.textContent = `${late} due or coming up`;
          tiles.maint.className = "warn";
        }
      }).catch(() => {});
      bridge("/snapshot").then((s) => {
        const n = s?.pids?.dtc_count;
        if (alive() && s.connected && n > 0) {
          tiles.codes.textContent = `${n} stored code${n === 1 ? "" : "s"}`;
          tiles.codes.className = "warn";
        }
      }).catch(() => {});
      const trips = shownTrips(await tripData());
      if (alive() && trips.length) tiles.trips.textContent = `Last: ${trips[0].miles.toFixed(1)} mi, ${day(trips[0].start)}`;
    },
  };

  // ---------- trouble codes ----------
  const offCar = "Not connected to the car. Tap OBD, wait for Live, then open this again. This works only on the phone.";

  async function describe(code) {
    try {
      const r = await server("dtc-library?q=" + encodeURIComponent(code));
      return meaningFor(r.items, code);
    } catch { return null; }
  }
  // Maker-specific codes mean different things by brand: take this car's, else the generic one.
  function meaningFor(items, code) {
    const car = (stored("mv_car_names", {})[window.mvObdVin || ""] || "").toUpperCase().replace("CHEVROLET", "CHEVY");
    const same = (items || []).filter((i) => i.code === code);
    return same.find((i) => i.make && car.includes(String(i.make).toUpperCase())) || same.find((i) => !i.make) || null;
  }

  const DRIVE_TIPS = {
    EVAP: "park overnight with the tank between a quarter and three quarters, then drive 20 minutes with some steady highway speed.",
    CATALYST: "with the engine warm, hold 40 to 60 mph steadily for 10 minutes, then coast down without braking.",
    "O2": "warm up fully, then cruise at a steady speed for several minutes with a few gentle stops and idles.",
    EGR: "a warm drive with several gradual slow-downs from highway speed without braking.",
    MISFIRE: "normal mixed driving for 15 minutes from a cold start.",
    FUEL: "normal mixed driving for 15 minutes from a cold start.",
  };

  const VERDICTS = { waiting: "Cleared, waiting for a re-test", live: "Came back after clearing", ghost: "Has not come back since clearing" };
  function showHistory(box, h) {
    const clears = (h?.events || []).filter((e) => e.kind === "cleared");
    const items = Object.entries(h?.codes || {}).sort((a, b) => b[1].last - a[1].last);
    if (!items.length) { box.lastChild.textContent = "No codes recorded for this car yet."; return; }
    box.lastChild.replaceWith(el("div", "car-list", ...items.map(([code, e]) => {
      const verdict = clears.find((c) => c.verdicts?.[code])?.verdicts[code];
      const seen = `Last seen ${day(e.last)} · first ${day(e.first)} · on ${e.times || 1} day${e.times > 1 ? "s" : ""}`;
      return row(code, verdict ? `${VERDICTS[verdict]}. ${seen}` : seen);
    })));
  }

  views.codes = {
    title: "🧹 Trouble codes",
    async render({ alive }) {
      body.append(message("Reading codes from the car…"));
      let d;
      try { d = await bridge("/dtcs", null, 15000); } catch { d = null; }
      if (!alive()) return;
      if (!d || !d.connected) {
        body.replaceChildren(message(d?.error || offCar), button("Try again", "car-btn", () => go("codes")));
        return;
      }
      const found = [];
      for (const [kind, key] of [["Stored", "active"], ["Pending", "pending"], ["Permanent", "permanent"]]) {
        for (const code of d[key] || []) found.push({ code, kind });
      }
      const list = card("Codes");
      const lines = {};
      for (const { code, kind } of found) {
        const line = row(`${code} · ${kind}`, "Looking up…", el("span", "val", "›"), "tap");
        line.onclick = () => go("code", code);
        (lines[code] ||= []).push(line.querySelector("small"));
        list.append(line);
      }
      if (!found.length) list.append(el("p", "", "✅ No trouble codes."));
      const ready = card("Emissions readiness", el("p", "", "Reading…"));
      const freeze = card("Freeze frame", el("p", "", "Reading…"));
      const out = message();
      const clear = button("Clear codes", "car-btn danger", async () => {
        if (localStorage.getItem("mv_advanced") !== "1") { out.textContent = "Clearing codes is an advanced command and is off. Turn it on in Setup → Privacy & security → Advanced car commands."; return; }
        if (!confirm("Clear the trouble codes?\n\nThis turns the check-engine light off, erases the freeze frame and resets the emissions readiness checks. Don't do it just before an inspection.\n\nIf the fault is still there, the code will come back.")) return;
        clear.disabled = true;
        out.textContent = "Clearing…";
        try {
          const r = await bridge("/clear-dtcs", { confirm: window.mvClearWord || "CLEAR", token: window.mvClearToken || undefined }, 30000);
          if (!r.ok) {
            out.textContent = "Not cleared. " + (r.error || "");
            clear.disabled = false;
            return;
          }
          const left = [...(r.after?.active || []), ...(r.after?.pending || [])];
          const light = r.readiness?.mil_on === false ? " The check-engine light reads off." : r.readiness?.mil_on ? " The check-engine light still reads on." : "";
          out.textContent = (left.length ? `The car accepted the clear, but still reports ${left.join(", ")}.` : "Codes cleared.") + light + " The old codes are saved on the phone.";
          window.dispatchEvent(new Event("mv-codes-cleared"));
          server("code-history", { vin: window.mvObdVin || "", codes: found.map((f) => f.code), cleared: true }).catch(() => {});
          logEvent("codes-cleared", "Trouble codes cleared", [
            `Stored before: ${(r.before?.active || []).join(", ") || "none"}`,
            `Pending before: ${(r.before?.pending || []).join(", ") || "none"}`,
            `Still reported after: ${left.join(", ") || "none"}`,
            `Freeze frame before: ${JSON.stringify(r.before?.freeze_frame?.frame || {})}`,
          ]);
        } catch {
          out.textContent = "No answer. Read the codes again before trying a second time.";
          clear.disabled = false;
        }
      });
      const past = card("Code history", el("p", "", "Reading…"));
      body.replaceChildren(list, ready, freeze, found.length ? clear : "", out, past);
      const vin = window.mvObdVin || "", codes = found.map((f) => f.code);
      // A clean read is sent too: it is what settles a re-test after a clear.
      Promise.resolve(server("code-history", { vin, codes, kind: "read" })).catch(() => {})
        .then(() => server("code-history?vin=" + encodeURIComponent(vin)))
        .then((h) => { if (alive()) showHistory(past, h); })
        .catch(() => { past.lastChild.textContent = "History isn't available right now."; });
      if (found.length) logEvent("codes-read", "Trouble codes read", found.map((f) => `${f.kind}: ${f.code}`),
        { id: `read-${stamp(Date.now())}-${found.map((f) => f.code).join("-")}`.slice(0, 60) });

      for (const [code, targets] of Object.entries(lines)) {
        describe(code).then((info) => {
          const text = info ? [info.description, info.possible_causes && "Likely: " + info.possible_causes].filter(Boolean).join(". ") : "No description found.";
          targets.forEach((t) => { t.textContent = text; });
        });
      }
      try {
        const r = await bridge("/readiness", null, 8000);
        if (!alive()) return;
        if (!r.supported) ready.lastChild.textContent = "The car didn't report it.";
        else {
          const pills = el("div", "car-pills",
            ...(r.ready || []).map((m) => el("span", "car-badge", "✓ " + m)),
            ...(r.incomplete || []).map((m) => el("span", "car-badge soon", "Not ready: " + m)));
          ready.lastChild.replaceWith(pills);
          for (const m of r.incomplete || []) {
            const tip = DRIVE_TIPS[Object.keys(DRIVE_TIPS).find((k) => m.toUpperCase().includes(k))];
            if (tip) ready.append(el("p", "", `${m}: ${tip}`));
          }
          if ((r.incomplete || []).length) ready.append(el("p", "", "General guidance only; each maker has its own exact drive cycle."));
        }
        const f = await bridge("/freezeframe", null, 30000);
        if (codes.length) Promise.resolve(server("code-history", { vin, codes, kind: "capture", freeze_frame: f, readiness: r })).catch(() => {});
        if (!alive()) return;
        const v = f.frame || {};
        const bits = [["RPM", v.rpm, ""], ["Speed", v.speed_mph, " mph"], ["Coolant", v.coolant_f, " °F"], ["Load", v.load_pct, "%"],
          ["Short trim", v.stft_b1_pct, "%"], ["Long trim", v.ltft_b1_pct, "%"], ["MAP", v.map_kpa, " kPa"], ["Intake air", v.iat_f, " °F"]]
          .filter(([, x]) => typeof x === "number");
        if (!f.has_data || !bits.length) freeze.lastChild.textContent = "No freeze frame stored.";
        else freeze.lastChild.replaceWith(el("div", "car-list",
          f.freeze_dtc ? row("Set by", "", el("span", "val", f.freeze_dtc)) : "",
          ...bits.map(([l, x, u]) => row(l, "", el("span", "val", Math.round(x) + u)))));
      } catch {
        for (const c of [ready, freeze]) if (c.lastChild.textContent === "Reading…") c.lastChild.textContent = "No answer from the car.";
      }
    },
  };

  // ---------- live data ----------
  const READINGS = [
    ["Engine", [["rpm", "RPM", "", 0], ["speed_mph", "Speed", "mph", 0], ["load_pct", "Engine load", "%", 0], ["throttle_pct", "Throttle", "%", 0], ["map_kpa", "Intake pressure", "kPa", 0], ["maf_gps", "Air flow", "g/s", 1]]],
    ["Temperatures", [["coolant_f", "Coolant", "°F", 0], ["iat_f", "Intake air", "°F", 0], ["oil_temp_f", "Oil", "°F", 0]]],
    ["Fuel", [["stft_b1_pct", "Short-term trim 1", "%", 1], ["ltft_b1_pct", "Long-term trim 1", "%", 1], ["stft_b2_pct", "Short-term trim 2", "%", 1], ["ltft_b2_pct", "Long-term trim 2", "%", 1], ["fuel_level_pct", "Fuel level", "%", 0], ["fuel_rail_psi", "Fuel rail", "psi", 0]]],
    ["O2 sensors", [["o2_b1s1_v", "O2 bank 1 sensor 1", "V", 2], ["o2_b2s1_v", "O2 bank 2 sensor 1", "V", 2], ["o2_b1s2_v", "O2 bank 1 sensor 2", "V", 2], ["o2_b2s2_v", "O2 bank 2 sensor 2", "V", 2]]],
    ["Electrical and status", [["voltage_v", "Battery", "V", 1], ["baro_kpa", "Barometer", "kPa", 0], ["dtc_count", "Stored codes", "", 0], ["dist_since_clear_mi", "Miles since codes cleared", "mi", 0]]],
  ];

  views.live = {
    title: "📟 Live data",
    async render({ alive, onLeave }) {
      const note = message("Connecting…");
      const cells = {};
      body.append(note);
      for (const [group, items] of READINGS) {
        const list = el("div", "car-list");
        for (const [key, label] of items) {
          const value = el("span", "val", "—");
          cells[key] = { value, line: row(label, "", value) };
          list.append(cells[key].line);
        }
        body.append(card(group, list));
      }
      let timer = null;
      onLeave(() => clearTimeout(timer));
      const tick = async () => {
        let s = null;
        try { s = await bridge("/snapshot", null, 2000); } catch {}
        if (!alive()) return;
        note.textContent = s?.connected ? "" : offCar;
        for (const [, items] of READINGS) {
          for (const [key, , unit, digits] of items) {
            const v = s?.connected ? s.pids?.[key] : undefined;
            cells[key].value.textContent = typeof v === "number" ? `${v.toFixed(digits)}${unit ? " " + unit : ""}` : "—";
            cells[key].line.style.opacity = typeof v === "number" ? "1" : "0.45";
            cells[key].value.classList.toggle("car-off", offRange(key, v, s?.pids?.rpm));
          }
        }
        timer = setTimeout(tick, 1000);
      };
      await tick();
    },
  };

  // ---------- trips ----------
  function score(t) {
    if (t.hard_accel === undefined || t.miles < 1) return null;
    const perTen = ((t.hard_accel + t.hard_brake) / t.miles) * 10;
    const seconds = Math.max(1, (t.end - t.start) / 1000);
    return Math.round(100 - Math.min(50, perTen * 6) - Math.min(20, (t.idle_s / seconds) * 40));
  }
  function totals(list, days) {
    const from = days ? Date.now() - days * 86400000 : 0;
    const mine = list.filter((t) => t.start >= from);
    const sum = (k) => mine.reduce((a, t) => a + (t[k] || 0), 0);
    return { count: mine.length, miles: sum("miles"), mpg: sum("gallons") > 0.02 ? sum("fuel_miles") / sum("gallons") : null };
  }

  views.trips = {
    title: "🧭 Trips",
    async render({ alive }) {
      body.append(message("Loading trips…"));
      const data = await tripData();
      if (!alive()) return;
      const list = shownTrips(data);
      const span = (label, days) => {
        const t = totals(list, days);
        return card(label, stats([miles(t.miles), "miles"], [fmt(t.mpg, 1), "mpg"], [String(t.count), "trips"]));
      };
      const rows = el("div", "car-list");
      const line = (t, live) => {
        const bits = [`${t.miles.toFixed(1)} mi`, `${fmt(tripMpg(t), 1)} MPG`, `${Math.round((t.end - t.start) / 60000) || "—"} min`, t.source];
        const r = row(`${live ? "● Now · " : ""}${day(t.start)}, ${clock(t.start)}`, bits.filter(Boolean).join(" · "), el("span", "val", "›"), "tap");
        r.onclick = () => go("trip", t);
        return r;
      };
      if (data.current) rows.append(line(data.current, true));
      list.forEach((t) => rows.append(line(t, false)));
      if (!rows.children.length) rows.append(message("No trips yet. They record on their own while OBD is on."));
      body.replaceChildren(
        data.live ? "" : message("OBD is off, so this is the last saved list."),
        span("Last 7 days", 7), span("Last 30 days", 30), span("All trips", 0), card("History", rows));
    },
  };

  function chart(track, label = "Speed", unit = "mph") {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    const width = Math.max(1, track[track.length - 1][0]);
    const values = track.map((p) => p[1]);
    const low = Math.min(0, ...values), top = Math.max(low + 1, ...values);
    svg.setAttribute("class", "car-chart");
    svg.setAttribute("viewBox", "0 0 300 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const line = document.createElementNS(NS, "polyline");
    line.setAttribute("points", track.map(([s, v]) => `${((s / width) * 300).toFixed(1)},${(98 - ((v - low) / (top - low)) * 96).toFixed(1)}`).join(" "));
    svg.append(line);
    return el("div", "", svg, message(`${label}: ${Math.round(Math.min(...values) * 10) / 10} to ${Math.round(top * 10) / 10} ${unit}`));
  }

  const SERIES = [["speed_mph", "Speed", "mph"], ["rpm", "RPM", ""], ["coolant_f", "Coolant", "°F"], ["load_pct", "Load", "%"],
    ["map_kpa", "Intake", "kPa"], ["throttle_pct", "Throttle", "%"], ["maf_gps", "Air flow", "g/s"],
    ["stft_b1_pct", "Short trim 1", "%"], ["ltft_b1_pct", "Long trim 1", "%"], ["stft_b2_pct", "Short trim 2", "%"], ["ltft_b2_pct", "Long trim 2", "%"],
    ["o2_b1s1_v", "O2 B1S1", "V"], ["o2_b2s1_v", "O2 B2S1", "V"], ["o2_b1s2_v", "O2 B1S2", "V"], ["o2_b2s2_v", "O2 B2S2", "V"],
    ["voltage_v", "Battery", "V"]];
  function parseLog(csv) {
    const [head, ...lines] = csv.trim().split("\n");
    const names = head.split(",");
    return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [names[i], v === "" ? null : Number(v)])));
  }
  function route(rows) {
    const points = rows.filter((r) => typeof r.lat === "number" && typeof r.lon === "number");
    if (points.length < 2) return null;
    const NS = "http://www.w3.org/2000/svg";
    const squeeze = Math.cos((points[0].lat * Math.PI) / 180);
    const xs = points.map((p) => p.lon * squeeze), ys = points.map((p) => p.lat);
    const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const span = Math.max(right - left, (high - low) * 2, 1e-5);
    const at = (p) => [150 + ((p.lon * squeeze - (left + right) / 2) / span) * 280, 75 - ((p.lat - (low + high) / 2) / span) * 280];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "car-route");
    svg.setAttribute("viewBox", "0 0 300 150");
    const line = document.createElementNS(NS, "polyline");
    line.setAttribute("points", points.map((p) => at(p).map((v) => v.toFixed(1)).join(",")).join(" "));
    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("r", "4");
    svg.append(line, dot);
    const move = (seconds) => {
      const here = points.reduce((a, b) => (Math.abs(b.seconds - seconds) < Math.abs(a.seconds - seconds) ? b : a));
      const [x, y] = at(here);
      dot.setAttribute("cx", x.toFixed(1));
      dot.setAttribute("cy", y.toFixed(1));
    };
    return { svg, move };
  }
  function playback(t, alive, fallback) {
    const box = el("div", "car-play", fallback || message("Loading the log…"));
    (async () => {
      let csv = "";
      try { csv = (await bridge("/trips/log?id=" + encodeURIComponent(t.id), null, 8000)).csv || ""; } catch {}
      if (!csv) { try { csv = (await server("drive-logs/csv?id=" + encodeURIComponent(t.id))).csv || ""; } catch {} }
      if (!alive()) return;
      const rows = csv ? parseLog(csv) : [];
      if (rows.length < 3) { if (!fallback) box.replaceChildren(message("No second-by-second log was recorded for this trip.")); return; }
      const pick = el("select", "car-input", ...SERIES.map(([key, label]) => { const o = el("option", "", label); o.value = key; return o; }));
      const slider = el("input", "car-slider");
      slider.type = "range";
      slider.min = "0";
      slider.max = String(rows.length - 1);
      slider.value = "0";
      slider.setAttribute("aria-label", "Position in the trip");
      const graph = el("div");
      const readout = el("div", "car-list");
      const draw = () => {
        const [key, label, unit] = SERIES.find(([k]) => k === pick.value);
        const points = rows.filter((r) => typeof r[key] === "number").map((r) => [r.seconds, r[key]]);
        graph.replaceChildren(points.length > 1 ? chart(points, label, unit) : message(`No ${label.toLowerCase()} readings in this trip.`));
      };
      const map = route(rows);
      const show = () => {
        const r = rows[Number(slider.value)];
        map?.move(r.seconds);
        const at = `${Math.floor(r.seconds / 60)}:${String(Math.floor(r.seconds % 60)).padStart(2, "0")}`;
        readout.replaceChildren(row("Time into trip", "", el("span", "val", at)),
          ...SERIES.map(([k, label, unit]) => row(label, "", el("span", "val", r[k] === null || r[k] === undefined ? "—" : `${Math.round(r[k] * 10) / 10} ${unit}`))));
      };
      pick.onchange = draw;
      slider.oninput = show;
      box.replaceChildren(...[map?.svg, pick, graph, slider, readout].filter(Boolean));
      draw();
      show();
    })();
    return box;
  }

  views.trip = {
    title: "Trip",
    parent: "trips",
    async render({ arg, alive }) {
      let t = arg;
      try {
        const full = await bridge("/trips?id=" + encodeURIComponent(arg.id));
        if (full.trip) t = full.trip;
      } catch {}
      if (!alive()) return;
      let live = false;
      try { live = (await bridge("/trips?current=1")).current?.id === t.id; } catch {}
      let price = null;
      try { price = (await server("fillups?vin=" + encodeURIComponent(t.vin || ""))).last_price; } catch {}
      if (!alive()) return;
      const s = score(t);
      const details = el("div", "car-list");
      const add = (label, value) => details.append(row(label, "", el("span", "val", value)));
      add("Fuel used", t.gallons > 0.02 ? t.gallons.toFixed(2) + " gal" : "—");
      add("Fuel cost", price && t.gallons > 0.02 ? "$" + (t.gallons * price).toFixed(2) : "Add a price on a fill-up");
      add("Time idling", Math.round((t.idle_s || 0) / 60) + " min");
      add("Top speed", t.max_mph ? Math.round(t.max_mph) + " mph" : "—");
      add("Top RPM", t.max_rpm ? miles(t.max_rpm) : "—");
      if (t.max_coolant_f) add("Top coolant", Math.round(t.max_coolant_f) + " °F");
      if (t.hard_accel !== undefined) add("Hard starts / hard stops", `${t.hard_accel} / ${t.hard_brake}`);
      const gone = deleteButton("Delete this trip?", async () => {
        await bridge("/trips/delete", { id: t.id });
        go("trips");
      });
      gone.textContent = "Delete this trip";
      gone.className = "car-btn";
      body.append(
        card(`${day(t.start)}, ${clock(t.start)}`,
          stats([t.miles.toFixed(1), "miles"], [fmt(tripMpg(t), 1), "mpg"], [s === null ? "—" : String(s), "score"])),
        card("Playback", playback(t, alive, t.track?.length > 2 ? chart(t.track) : null)),
        card("Details", details),
        live ? message("This trip is still recording.") : gone);
    },
  };

  // ---------- fuel ----------
  // Fill-ups typed with no signal wait on the phone until the server answers.
  async function flushFillups(ask = false) {
    for (const entry of stored(PENDING, [])) {
      const r = await server("fillups", entry);
      const rest = () => stored(PENDING, []).filter((x) => x.id !== entry.id);
      let declined = null;
      if (r.confirm && !ask) continue;
      if (r.confirm) {
        if (confirm(`${r.error}\n\n${miles(entry.odometer)} miles, ${entry.gallons} gallons. Save it anyway?`)) {
          await server("fillups", { ...entry, force: true });
        } else declined = entry;
      }
      keep(PENDING, rest());
      if (declined) return declined;
      if (!r.ok && !r.confirm) throw new Error(r.error);
    }
  }

  views.fuel = {
    title: "⛽ Fuel",
    async render({ alive }) {
      const summary = card("Fuel economy", el("p", "", "Loading…"));
      const list = el("div", "car-list");
      const note = message();
      const odometer = input("Odometer"), gallons = input("Gallons"), price = input("Price per gallon (optional)");
      price.classList.add("wide");
      const save = button("Save fill-up", "car-btn primary wide", null);
      save.type = "submit";
      const form = el("form", "car-form", odometer, gallons, price, save);
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const o = num(odometer.value), g = num(gallons.value), p = price.value.trim() ? num(price.value) : null;
        if (!(o > 0 && o < 2000000 && g > 0 && g <= 100 && (p === null || (p > 0 && p < 20)))) {
          note.textContent = "Check the numbers: odometer in miles, gallons up to 100, price per gallon under $20.";
          return;
        }
        keep(PENDING, [...stored(PENDING, []), { id: newId(), vin: window.mvObdVin || "", ts: Date.now(), odometer: o, gallons: g, price: p }]);
        form.reset();
        await load();
      });
      body.append(summary, card("Add a fill-up", form, note), card("History", list));

      async function load() {
        let problem = "";
        try {
          const declined = await flushFillups(true);
          if (declined) {
            odometer.value = declined.odometer;
            gallons.value = declined.gallons;
            price.value = declined.price ?? "";
            problem = "Not saved. Fix the numbers and save again.";
          }
        } catch (e) { problem = String(e.message || e); }
        let s = null;
        try { s = await server("fillups?vin=" + encodeURIComponent(window.mvObdVin || "")); } catch {}
        if (!alive()) return;
        const waiting = stored(PENDING, []).length;
        note.textContent = [s ? problem : "Can't reach the server.", waiting ? `${waiting} fill-up(s) saved on the phone, waiting to upload.` : ""].filter(Boolean).join(" ");
        if (!s) { summary.lastChild.textContent = "History shows when the server is back."; return; }
        const cost = s.cost_per_mile ? `${(s.cost_per_mile * 100).toFixed(1)}¢ per mile in fuel` : "Add prices to see your cost per mile.";
        const fresh = card("Fuel economy",
          stats([fmt(s.last_mpg, 1), "last tank"], [fmt(s.avg10_mpg, 1), "last 10"], [fmt(s.avg_all_mpg, 1), "all time"]),
          el("p", "", cost));
        summary.replaceChildren(...fresh.childNodes);
        list.replaceChildren(...s.rows.map((r) => row(
          `${miles(r.odometer)} mi · ${r.gallons.toFixed(2)} gal`,
          [day(r.ts), r.price ? `$${r.price.toFixed(2)}/gal` : "", r.suspect ? "Left out of averages: missed fill-up or typo?" : ""].filter(Boolean).join(" · "),
          el("span", "car-row-end", el("span", "val", r.mpg === null ? "—" : r.mpg.toFixed(1)),
            deleteButton(`Delete the fill-up at ${miles(r.odometer)} miles?`, async () => {
              await server("fillups/" + encodeURIComponent(r.id), null, "DELETE");
              load();
            })))));
      }
      await load();
    },
  };

  // ---------- maintenance ----------
  const JOBS = [["Oil change", 5000, 6], ["Tire rotation", 6000, ""], ["Engine air filter", 15000, 12], ["Cabin air filter", 15000, 12],
    ["Brake fluid", "", 36], ["Coolant", 60000, 60], ["Transmission fluid", 30000, ""], ["Spark plugs", 100000, ""]];

  views.maint = {
    title: "🔧 Maintenance",
    async render({ alive }) {
      const due = el("div", "car-list"), history = el("div", "car-list");
      const note = message();
      const job = input("What was done", false), odo = input("Odometer"), cost = input("Cost $");
      const everyMiles = input("Again in (miles)"), everyMonths = input("Again in (months)");
      const notes = input("Notes (optional)", false);
      job.classList.add("wide");
      notes.classList.add("wide");
      const picks = el("datalist", "", ...JOBS.map(([name]) => { const o = el("option"); o.value = name; return o; }));
      picks.id = "carJobs";
      job.setAttribute("list", "carJobs");
      // Picking a common job suggests its usual interval.
      job.addEventListener("change", () => {
        const match = JOBS.find(([name]) => name.toLowerCase() === job.value.trim().toLowerCase());
        if (!match) return;
        if (!everyMiles.value) everyMiles.value = match[1];
        if (!everyMonths.value) everyMonths.value = match[2];
      });
      const save = button("Add to log", "car-btn primary wide", null);
      save.type = "submit";
      const form = el("form", "car-form", job, picks, odo, cost, everyMiles, everyMonths, notes, save);
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        if (!job.value.trim()) { note.textContent = "Say what was done."; return; }
        const clean = (i) => (i.value.trim() ? num(i.value) : null);
        const entry = { id: newId(), vin: window.mvObdVin || "", item: job.value.trim(), odometer: clean(odo), cost: clean(cost),
          every_miles: clean(everyMiles), every_months: clean(everyMonths), notes: notes.value.trim() };
        if (Object.values(entry).some((v) => typeof v === "number" && !(v >= 0))) { note.textContent = "Miles, months and cost must be plain numbers."; return; }
        try {
          const r = await server("maintenance", entry);
          if (!r.ok) { note.textContent = r.error; return; }
          form.reset();
          note.textContent = "Saved.";
          await load();
        } catch {
          note.textContent = "Can't reach the server, so this wasn't saved. Your typing is still here.";
        }
      });
      body.append(card("Due", due), card("Add a job", form, note), card("Log", history));

      async function load() {
        let m = null;
        try { m = await server("maintenance?vin=" + encodeURIComponent(window.mvObdVin || "")); } catch {}
        if (!alive()) return;
        if (!m) { note.textContent = "Can't reach the server."; return; }
        if (!odo.value && m.odometer) odo.value = String(Math.round(m.odometer));
        due.replaceChildren(...m.due.map((d) => {
          const left = [];
          if (d.miles_left !== null) left.push(d.miles_left <= 0 ? `${miles(-d.miles_left)} mi overdue` : `${miles(d.miles_left)} mi left`);
          if (d.days_left !== null) left.push(d.days_left <= 0 ? `${-d.days_left} days overdue` : `${d.days_left} days left`);
          const badge = el("span", "car-badge" + (d.status === "overdue" ? " bad" : d.status === "soon" ? " soon" : ""),
            d.status === "overdue" ? "DUE" : d.status === "soon" ? "SOON" : "OK");
          return row(d.item, left.join(" · "), badge);
        }));
        if (!m.due.length) due.append(message("Nothing scheduled. Add a job with a repeat interval."));
        history.replaceChildren(...m.rows.map((r) => row(r.item,
          [day(r.ts), r.odometer !== null ? miles(r.odometer) + " mi" : "", r.cost !== null ? "$" + r.cost.toFixed(2) : "", r.notes].filter(Boolean).join(" · "),
          deleteButton(`Delete "${r.item}" from the log?`, async () => {
            await server("maintenance/" + encodeURIComponent(r.id), null, "DELETE");
            load();
          }))));
        if (!m.rows.length) history.append(message("Nothing logged yet."));
      }
      await load();
    },
  };

  // ---------- 0-60 ----------
  views.zero = {
    title: "⏱️ 0–60",
    async render({ alive, onLeave }) {
      const big = el("div", "car-timer", "0.0");
      const note = message("Only where it's safe and legal. Stop completely, tap Ready, then go when you choose.");
      const bestKey = "mv_zero_best_" + (window.mvObdVin || "car");
      const best = () => stored(bestKey, null);
      let release = null;
      const bestLine = el("p", "", best() ? `Best: ${best().toFixed(1)} s` : "No runs yet.");
      let timer = null, running = false;
      const stop = (text) => {
        clearTimeout(timer);
        if (running) {
          running = false;
          release?.();
        }
        start.disabled = false;
        if (text) note.textContent = text;
      };
      const start = button("Ready", "car-btn primary", async () => {
        let s = null;
        try { s = await bridge("/snapshot"); } catch {}
        if (!alive()) return;
        if (!s?.connected || typeof s.pids?.speed_mph !== "number") { note.textContent = offCar; return; }
        if (s.pids.speed_mph > 0.5) { note.textContent = "Come to a full stop first."; return; }
        start.disabled = true;
        running = true;
        big.textContent = "0.0";
        note.textContent = "Waiting for you to move…";
        release = await focus(["speed_mph"]);
        let last = null, began = null, deadline = Date.now() + 90000;
        const tick = async () => {
          let d = null;
          try { d = await bridge("/snapshot", null, 1500); } catch {}
          if (!alive() || !running) return;
          const v = d?.pids?.speed_mph;
          if (typeof v === "number" && d.speed_age_ms >= 0) {
            const at = Date.now() - d.speed_age_ms;
            if (began === null) {
              // The car began moving somewhere between the last zero and this reading.
              if (v > 0.5 && last) began = (last.at + at) / 2;
            } else if (v >= 60 && last && v > last.v) {
              const hit = last.at + ((60 - last.v) / (v - last.v)) * (at - last.at);
              const seconds = (hit - began) / 1000;
              big.textContent = seconds.toFixed(1);
              if (!best() || seconds < best()) keep(bestKey, seconds);
              logEvent("zero-to-sixty", `0-60 in ${seconds.toFixed(1)} s`, [`Time: ${seconds.toFixed(2)} s (about ±0.5 s)`]);
              bestLine.textContent = `Best: ${best().toFixed(1)} s`;
              stop(`0–60 in ${seconds.toFixed(1)} s. This car reports speed only a few times a second, so treat it as about ±0.5 s.`);
              return;
            } else if (v <= 0.5) {
              began = null;
              big.textContent = "0.0";
            }
            if (!last || at - last.at > 50) last = { v, at };
            if (began !== null) big.textContent = ((Date.now() - began) / 1000).toFixed(1);
          }
          if (Date.now() > deadline) { stop("Timed out. Tap Ready to try again."); return; }
          timer = setTimeout(tick, 100);
        };
        tick();
      });
      onLeave(() => stop());
      body.append(card("", big, start, note), card("Record", bestLine));
    },
  };

  // ---------- start OBD with the app ----------
  async function autostart() {
    if (localStorage.getItem(AUTOSTART) !== "1" || !window.PinoutNative?.startObdBridge) return;
    let status = null;
    try { status = await bridge("/status", null, 800); } catch {}
    if (!status?.running) window.PinoutNative.startObdBridge();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) autostart(); });
  autostart();

  window.addEventListener("online", () => { flushFillups().catch(() => {}); });
  if (stored(PENDING, []).length) flushFillups().catch(() => {});
  window.addEventListener("online", () => { syncLogs(); });
  setTimeout(syncLogs, 4000);
  setInterval(syncLogs, 5 * 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) syncLogs(); });

  // Before OBD goes off: close the trip in progress and file it.
  window.mvBeforeObdOff = async () => {
    if (!window.PinoutNative) return;
    try { await bridge("/trips/finish", {}, 3000); } catch { return; }
    await Promise.race([syncLogs(), new Promise((done) => setTimeout(done, 8000))]);
  };
  window.mvCar = { offRange, meaningFor, focus, views, shut: () => shut(), go: (name, arg) => go(name, arg), el, button, card, stats, row, message, input,
    bridge, server, request, stored, keep, newId, num, miles, day, stamp, offCar, logEvent, syncLogs };

  document.getElementById("carBtn")?.addEventListener("click", () => open("home"));
  window.mvOpenCar = open;
})();
