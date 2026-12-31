if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
// Shop-tool screens: all-module code scan, every standard reading, graphing with
// triggers, guided tests, recalls, and customer jobs with printable reports.
(() => {
  const C = window.mvCar, D = window.mvDecode;
  if (!C || !D) return;
  const { el, button, card, stats, row, message, input, bridge, server, stored, keep, newId, views, go } = C;
  const enc = encodeURIComponent;
  const body = () => document.querySelector(".car-body");
  const query = (cmd, hdr = "", rax = "", ms = 9000) => bridge(`/query?cmd=${cmd}&hdr=${hdr}&rax=${rax}`, null, ms);
  const hex2 = (n) => n.toString(16).padStart(2, "0").toUpperCase();
  const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
  const option = (value, label) => { const o = el("option", "", label); o.value = value; return o; };
  async function carStatus() {
    try { const s = await bridge("/status"); return s.connected ? s : null; } catch { return null; }
  }
  const offline = (name) => body().replaceChildren(message(C.offCar), button("Try again", "car-btn", () => go(name)));
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  // While a screen needs a few readings fast, stop the bridge polling everything else.
  const focus = C.focus;

  // ---------- every standard reading (SAE J1979 Mode 01, ported from PinOut OBD) ----------
  const word = (d) => d[0] * 256 + d[1];
  const signed16 = (v) => (v >= 0x8000 ? v - 0x10000 : v);
  const F = {
    pct: (d) => (d[0] * 100) / 255, temp: (d) => d[0] - 40, trim: (d) => ((d[0] - 128) * 100) / 128, byte: (d) => d[0],
    word, o2v: (d) => d[0] / 200, lambda: (d) => (word(d) * 2) / 65536, km: (d) => word(d) * 0.621371,
    cat: (d) => word(d) / 10 - 40, psi: (d) => d[0] * 0.145038, psi10: (d) => word(d) * 10 * 0.145038,
  };
  // [pid, name, unit, decode, decimals]. Temperatures are decoded in °C and shown in °F.
  const PIDS = [
    ["04", "Engine load", "%", F.pct], ["05", "Coolant temperature", "°C", F.temp], ["06", "Short fuel trim bank 1", "%", F.trim, 1],
    ["07", "Long fuel trim bank 1", "%", F.trim, 1], ["08", "Short fuel trim bank 2", "%", F.trim, 1], ["09", "Long fuel trim bank 2", "%", F.trim, 1],
    ["0A", "Fuel pressure", "psi", (d) => d[0] * 3 * 0.145038], ["0B", "Intake manifold pressure", "kPa", F.byte],
    ["0C", "Engine speed", "rpm", (d) => word(d) / 4], ["0D", "Vehicle speed", "mph", (d) => d[0] * 0.621371],
    ["0E", "Timing advance", "°", (d) => d[0] / 2 - 64, 1], ["0F", "Intake air temperature", "°C", F.temp],
    ["10", "Mass air flow", "g/s", (d) => word(d) / 100, 2], ["11", "Throttle position", "%", F.pct, 1],
    ...["1 sensor 1", "1 sensor 2", "1 sensor 3", "1 sensor 4", "2 sensor 1", "2 sensor 2", "2 sensor 3", "2 sensor 4"]
      .map((n, i) => [hex2(0x14 + i), `O2 voltage bank ${n}`, "V", F.o2v, 3]),
    ["1F", "Run time since start", "s", F.word], ["21", "Distance with check-engine light on", "mi", F.km],
    ["22", "Fuel rail pressure (vacuum ref.)", "psi", (d) => word(d) * 0.079 * 0.145038], ["23", "Fuel rail pressure (direct)", "psi", F.psi10],
    ...[0x24, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x2b].map((p, i) => [hex2(p), `Wideband O2 ratio ${i < 4 ? "bank 1" : "bank 2"} sensor ${(i % 4) + 1}`, "λ", F.lambda, 3]),
    ["2C", "Commanded EGR", "%", F.pct], ["2D", "EGR error", "%", F.trim, 1], ["2E", "Commanded EVAP purge", "%", F.pct],
    ["2F", "Fuel level", "%", F.pct], ["30", "Warm-ups since codes cleared", "", F.byte], ["31", "Distance since codes cleared", "mi", F.km],
    ["32", "EVAP vapor pressure", "Pa", (d) => signed16(word(d)) / 4], ["33", "Barometric pressure", "kPa", F.byte],
    ...[0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x3b].map((p, i) => [hex2(p), `Wideband O2 ratio (current) ${i < 4 ? "bank 1" : "bank 2"} sensor ${(i % 4) + 1}`, "λ", F.lambda, 3]),
    ["3C", "Catalyst temp bank 1 sensor 1", "°C", F.cat], ["3D", "Catalyst temp bank 2 sensor 1", "°C", F.cat],
    ["3E", "Catalyst temp bank 1 sensor 2", "°C", F.cat], ["3F", "Catalyst temp bank 2 sensor 2", "°C", F.cat],
    ["42", "Control module voltage", "V", (d) => word(d) / 1000, 2], ["43", "Absolute load", "%", (d) => (word(d) * 100) / 255],
    ["44", "Commanded air-fuel ratio", "λ", F.lambda, 3], ["45", "Relative throttle", "%", F.pct], ["46", "Outside air temperature", "°C", F.temp],
    ["47", "Throttle position B", "%", F.pct], ["49", "Accelerator pedal D", "%", F.pct], ["4A", "Accelerator pedal E", "%", F.pct],
    ["4B", "Accelerator pedal F", "%", F.pct], ["4C", "Commanded throttle", "%", F.pct], ["4D", "Time run with light on", "min", F.word],
    ["4E", "Time since codes cleared", "min", F.word], ["52", "Ethanol content", "%", F.pct],
    ["53", "EVAP absolute pressure", "kPa", (d) => word(d) / 200, 2], ["54", "EVAP vapor pressure (alt.)", "Pa", (d) => signed16(word(d))],
    ["55", "Short secondary O2 trim bank 1", "%", F.trim, 1], ["56", "Long secondary O2 trim bank 1", "%", F.trim, 1],
    ["57", "Short secondary O2 trim bank 2", "%", F.trim, 1], ["58", "Long secondary O2 trim bank 2", "%", F.trim, 1],
    ["59", "Fuel rail pressure (absolute)", "psi", F.psi10], ["5A", "Relative accelerator pedal", "%", F.pct],
    ["5B", "Hybrid battery life left", "%", F.pct], ["5C", "Oil temperature", "°C", F.temp], ["5D", "Injection timing", "°", (d) => (word(d) - 26880) / 128, 1],
    ["5E", "Fuel rate", "gal/h", (d) => (word(d) * 0.05) / 3.78541, 2],
  ];
  // Decoded value in the units shown on screen, or null.
  function pidValue(def, data) {
    const [, , unit, decode] = def;
    if (!data || !data.length) return null;
    const v = decode(data);
    if (!Number.isFinite(v)) return null;
    return unit === "°C" ? v * 9 / 5 + 32 : v;
  }
  const pidUnit = (def) => (def[2] === "°C" ? "°F" : def[2]);
  async function readPid(def) {
    const r = await query("01" + def[0], "", "", 5000);
    return r.ok ? pidValue(def, D.replyData("01" + def[0], r.lines)) : null;
  }
  async function supportedPids() {
    const found = new Set();
    for (let base = 0; base <= 0x60; base += 0x20) {
      const r = await query("01" + hex2(base));
      const data = r.ok ? D.replyData("01" + hex2(base), r.lines) : null;
      if (!data || data.length < 4) break;
      for (let i = 0; i < 32; i++) if (data[i >> 3] & (0x80 >> (i % 8))) found.add(hex2(base + i + 1));
      if (!found.has(hex2(base + 0x20))) break;
    }
    return PIDS.filter((p) => found.has(p[0]));
  }
  C.pids = { PIDS, pidValue, pidUnit };

  views.alldata = {
    title: "📋 All data",
    async render({ alive, onLeave }) {
      if (!(await carStatus())) return offline("alldata");
      const note = message("Asking the computer what it can report…");
      body().append(note);
      const supported = await supportedPids();
      if (!alive()) return;
      if (!supported.length) { note.textContent = "The computer didn't list any readings. Turn the key on and try again."; return; }
      onLeave(await focus(["rpm"]));
      const search = input("Search readings", false);
      const list = el("div", "car-list");
      const stars = new Set(stored("mv_pid_stars", []));
      const cells = new Map();
      for (const def of supported) {
        const value = el("span", "val", "—");
        const range = el("small", "", "");
        const star = button(stars.has(def[0]) ? "★" : "☆", "car-del", () => {
          stars.has(def[0]) ? stars.delete(def[0]) : stars.add(def[0]);
          star.textContent = stars.has(def[0]) ? "★" : "☆";
          keep("mv_pid_stars", [...stars]);
          arrange();
        });
        star.setAttribute("aria-label", "Keep at the top");
        const line = el("div", "car-row", star, el("div", "grow", el("b", "", def[1]), range), value);
        cells.set(def, { line, value, range, low: null, high: null });
      }
      function arrange() {
        const wanted = search.value.trim().toLowerCase();
        const ordered = [...cells.keys()].sort((a, b) => stars.has(b[0]) - stars.has(a[0]));
        for (const def of ordered) cells.get(def).line.style.display = def[1].toLowerCase().includes(wanted) ? "" : "none";
        list.replaceChildren(...ordered.map((d) => cells.get(d).line));
      }
      search.oninput = arrange;
      note.textContent = `${supported.length} readings. Starred and visible ones are read in turn.`;
      body().append(search, list);
      arrange();
      while (alive()) {
        const connected = !!(await carStatus());
        if (!alive()) return;
        list.style.opacity = connected ? "1" : "0.4";
        note.textContent = connected ? `${supported.length} readings. Starred and visible ones are read in turn.` : "The car stopped answering. These are the last values.";
        if (!connected) { await pause(1500); continue; }
        let read = 0;
        for (const [def, cell] of cells) {
          if (!alive()) return;
          if (cell.line.style.display === "none") continue;
          let v = null;
          try { v = await readPid(def); } catch {}
          read++;
          if (v === null) continue;
          const digits = def[4] || 0;
          cell.low = cell.low === null ? v : Math.min(cell.low, v);
          cell.high = cell.high === null ? v : Math.max(cell.high, v);
          cell.value.textContent = `${v.toFixed(digits)} ${pidUnit(def)}`;
          const key = { "05": "coolant_f", "06": "stft_b1_pct", "07": "ltft_b1_pct", "08": "stft_b2_pct", "09": "ltft_b2_pct" }[def[0]];
          cell.value.classList.toggle("car-off", !!key && C.offRange(key, v));
          cell.range.textContent = `min ${cell.low.toFixed(digits)} · max ${cell.high.toFixed(digits)}`;
          await pause(20);
        }
        await pause(read ? 100 : 700);
      }
    },
  };

  // ---------- graphing with triggers ----------
  const FAST = [["rpm", "RPM", ""], ["speed_mph", "Speed", "mph"], ["throttle_pct", "Throttle", "%"], ["load_pct", "Load", "%"],
    ["map_kpa", "Intake pressure", "kPa"], ["maf_gps", "Air flow", "g/s"], ["coolant_f", "Coolant", "°F"], ["iat_f", "Intake air", "°F"],
    ["stft_b1_pct", "Short trim", "%"], ["ltft_b1_pct", "Long trim", "%"], ["voltage_v", "Battery", "V"]];
  const COLORS = ["#38bdf8", "#f59e0b", "#22c55e", "#f472b6"];
  const sourceFor = (key) => {
    const fast = FAST.find(([k]) => k === key);
    if (fast) return { key, label: fast[1], unit: fast[2], fast: true };
    const def = PIDS.find((p) => "pid" + p[0] === key);
    return def ? { key, label: def[1], unit: pidUnit(def), def } : null;
  };

  views.scope = {
    title: "📉 Graphing",
    async render({ alive, onLeave }) {
      const status = await carStatus();
      if (!status) return offline("scope");
      let extra = [];
      try { extra = await supportedPids(); } catch {}
      if (!alive()) return;
      let chosen = stored("mv_scope", ["rpm", "throttle_pct", "stft_b1_pct"]).filter(sourceFor).slice(0, 4);
      let samples = [], running = true, cursor = null, trigger = null, stopAt = 0, width = 30, back = 0;
      let reference = stored("mv_scope_ref", null);
      const note = message();
      const graphs = el("div", "car-scope");
      const picks = el("div", "car-form");
      const selects = [0, 1, 2, 3].map((i) => {
        const s = el("select", "car-input", option("", "—"), ...FAST.map(([k, l]) => option(k, l)), ...extra.map((p) => option("pid" + p[0], p[1])));
        s.value = chosen[i] || "";
        s.setAttribute("aria-label", `Graph ${i + 1}`);
        s.onchange = () => { chosen = [...new Set(selects.map((x) => x.value).filter(Boolean))]; keep("mv_scope", chosen); samples = []; apply(); draw(); };
        return s;
      });
      picks.append(...selects);
      const span = el("select", "car-input", ...[10, 30, 60, 120].map((n) => option(n, `${n} s across`)));
      span.value = "30";
      span.setAttribute("aria-label", "Time shown");
      span.onchange = () => { width = Number(span.value); draw(); };

      let release = null;
      const apply = async () => { release?.(); release = await focus(chosen.filter((k) => sourceFor(k).fast)); };
      await apply();
      onLeave(() => { running = false; release?.(); });

      function draw() {
        const newest = samples[samples.length - 1]?.t || 0;
        const end = running ? newest : Math.max(Math.min(newest, width * 1000), newest - back);
        const start = Math.max(0, end - width * 1000);
        const seen = samples.filter((s) => s.t >= start && s.t <= end);
        const at = !running && cursor !== null && seen.length
          ? seen.reduce((a, b) => (Math.abs(b.t - cursor) < Math.abs(a.t - cursor) ? b : a)) : seen[seen.length - 1];
        graphs.replaceChildren(...chosen.map((key, n) => {
          const src = sourceFor(key);
          const points = seen.filter((s) => typeof s.v[key] === "number");
          const values = points.map((s) => s.v[key]);
          const good = (reference?.samples || []).filter((s) => typeof s.v[key] === "number" && s.t <= width * 1000);
          values.push(...good.map((s) => s.v[key]));
          const low = values.length ? Math.min(...values) : 0, high = values.length ? Math.max(...values) : 1;
          const canvas = el("canvas", "car-scope-canvas");
          canvas.width = 640;
          canvas.height = 150;
          const g = canvas.getContext("2d");
          const x = (t) => ((t - start) / Math.max(1, width * 1000)) * 640;
          const y = (v) => 140 - ((v - low) / Math.max(1e-6, high - low)) * 130;
          if (good.length) {
            g.strokeStyle = "#94a3b8";
            g.setLineDash([6, 6]);
            g.lineWidth = 1.5;
            g.beginPath();
            good.forEach((s, i) => (i ? g.lineTo((s.t / (width * 1000)) * 640, y(s.v[key])) : g.moveTo((s.t / (width * 1000)) * 640, y(s.v[key]))));
            g.stroke();
            g.setLineDash([]);
          }
          g.strokeStyle = COLORS[n];
          g.lineWidth = 2.5;
          g.beginPath();
          points.forEach((s, i) => (i ? g.lineTo(x(s.t), y(s.v[key])) : g.moveTo(x(s.t), y(s.v[key]))));
          g.stroke();
          const mark = (t, color) => { g.strokeStyle = color; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(t), 0); g.lineTo(x(t), 150); g.stroke(); };
          if (trigger?.hit) mark(trigger.hit, "#ef4444");
          if (!running && at) mark(at.t, "#e2e8f0");
          canvas.onpointerdown = canvas.onpointermove = (ev) => {
            if (running || (ev.type === "pointermove" && !ev.buttons)) return;
            const box = canvas.getBoundingClientRect();
            cursor = start + ((ev.clientX - box.left) / box.width) * width * 1000;
            draw();
          };
          const now = at && typeof at.v[key] === "number" ? `${round(at.v[key], 2)} ${src.unit}` : "—";
          return el("div", "car-scope-item", el("div", "car-scope-head", el("b", "", src.label), el("span", "", now)), canvas,
            el("small", "", values.length ? `min ${round(low, 2)} · max ${round(high, 2)}` : "no data yet"));
        }));
      }

      const pan = el("input", "car-slider");
      pan.type = "range";
      pan.hidden = true;
      pan.setAttribute("aria-label", "Look back through the recording");
      pan.oninput = () => { back = Number(pan.max) - Number(pan.value); cursor = null; draw(); };
      const known = button(reference ? "Remove known-good trace" : "Keep this as known good", "car-btn", () => {
        if (reference) { reference = null; localStorage.removeItem("mv_scope_ref"); }
        else {
          const from = Math.max(0, (samples[samples.length - 1]?.t || 0) - width * 1000);
          const slice = samples.filter((s) => s.t >= from).map((s) => ({ t: s.t - from, v: s.v }));
          if (slice.length < 2) { note.textContent = "Record a few seconds first."; return; }
          reference = { at: Date.now(), samples: slice };
          keep("mv_scope_ref", reference);
          note.textContent = "Saved. It shows as a dashed line to compare against.";
        }
        known.textContent = reference ? "Remove known-good trace" : "Keep this as known good";
        draw();
      });
      const hold = button("Pause", "car-btn primary", () => {
        running = !running;
        cursor = null;
        back = 0;
        const span0 = Math.max(0, (samples[samples.length - 1]?.t || 0) - width * 1000);
        pan.max = pan.value = String(span0);
        pan.hidden = running || !span0;
        if (running) { trigger = trigger && { ...trigger, hit: 0 }; stopAt = 0; loop(); }
        hold.textContent = running ? "Pause" : "Run";
        note.textContent = running ? "" : "Paused. Touch a graph to read a moment.";
        draw();
      });
      const trigKey = el("select", "car-input"), trigWay = el("select", "car-input", option("above", "rises above"), option("below", "falls below"));
      const trigLevel = input("Trigger level");
      trigKey.setAttribute("aria-label", "Trigger reading");
      trigWay.setAttribute("aria-label", "Trigger direction");
      const fillTrigger = () => trigKey.replaceChildren(...chosen.map((k) => option(k, sourceFor(k).label)));
      fillTrigger();
      picks.addEventListener("change", fillTrigger);
      const arm = button("Arm trigger", "car-btn", () => {
        const level = Number(trigLevel.value);
        if (!trigLevel.value.trim() || !Number.isFinite(level)) { note.textContent = "Type the level first."; return; }
        trigger = { key: trigKey.value, above: trigWay.value === "above", level, hit: 0 };
        stopAt = 0;
        note.textContent = "Armed. It pauses a few seconds after the event.";
        if (!running) hold.onclick();
      });
      const save = button("Save recording", "car-btn", () => {
        if (samples.length < 2) { note.textContent = "Nothing recorded yet."; return; }
        const csv = [["ms", ...chosen.map((k) => sourceFor(k).label)].join(","),
          ...samples.map((s) => [s.t, ...chosen.map((k) => (typeof s.v[k] === "number" ? round(s.v[k], 3) : ""))].join(","))].join("\n");
        C.logEvent("graph-recording", "Graph recording", [`${samples.length} points: ${chosen.map((k) => sourceFor(k).label).join(", ")}`], { vin: status.vin, id: `graph-${Date.now()}`, csv: csv.replace(/[^A-Za-z0-9_.,\-\n ]/g, "") });
        note.textContent = "Saved to Car Drives.";
      });
      body().append(el("div", "car-scope-bar", hold, span), graphs, pan, known, note, card("Graphs", picks), card("Trigger", el("div", "car-form", trigKey, trigWay, trigLevel, arm)), save);

      const began = Date.now();
      let looping = false;
      async function loop() {
        if (looping) return;
        looping = true;
        while (running && alive()) {
          const v = {};
          try {
            const s = await bridge("/snapshot", null, 2000);
            if (s.connected) Object.assign(v, s.pids);
            else note.textContent = "The car stopped answering.";
            for (const key of chosen) {
              const src = sourceFor(key);
              if (src.fast) continue;
              const value = await readPid(src.def);
              if (value !== null) v[key] = value;
            }
          } catch {}
          if (!alive() || !running) break;
          const t = Date.now() - began;
          samples.push({ t, v });
          if (samples.length > 3000) samples.shift();
          if (trigger && !trigger.hit && typeof v[trigger.key] === "number" && (trigger.above ? v[trigger.key] > trigger.level : v[trigger.key] < trigger.level)) {
            trigger.hit = t;
            stopAt = t + 5000;
            note.textContent = `Triggered: ${sourceFor(trigger.key).label} ${round(v[trigger.key], 2)}.`;
          }
          draw();
          if (stopAt && t >= stopAt) { running = false; stopAt = 0; hold.textContent = "Run"; break; }
          await pause(150);
        }
        looping = false;
      }
      loop();
    },
  };

  // ---------- guided tests ----------
  // Ranges are typical for petrol cars; a maker's own specification wins.
  const within = (v, low, high) => v !== null && v >= low && v <= high;
  async function collect(seconds, read, onTick, alive, done) {
    const out = [];
    const until = Date.now() + seconds * 1000;
    while (Date.now() < until && alive()) {
      let v = null;
      try { v = await read(); } catch {}
      if (v !== null) out.push(v);
      onTick(v, Math.ceil((until - Date.now()) / 1000));
      if (done && done(out)) break;
      await pause(250);
    }
    return out;
  }
  const average = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const snap = async (key) => { const s = await bridge("/snapshot", null, 2000); return s.connected && typeof s.pids?.[key] === "number" ? s.pids[key] : null; };
  const trimNow = async () => {
    const s = await bridge("/snapshot", null, 2000);
    return s.connected && typeof s.pids?.ltft_b1_pct === "number" ? (s.pids.stft_b1_pct || 0) + s.pids.ltft_b1_pct : null;
  };
  const result = (ok, text) => ({ ok, text });

  const TESTS = [
    {
      id: "charging", name: "Battery and charging", about: "Resting voltage, the dip while cranking, and what the alternator puts out.",
      keys: ["voltage_v"],
      steps: [
        { say: "Key ON, engine OFF. Lights and fan off.", seconds: 6, read: () => snap("voltage_v"),
          judge: (a) => { const v = average(a); return result(within(v, 12.3, 13.2), v === null ? "No voltage reading" : `Resting ${v.toFixed(2)} V (healthy 12.4 to 12.8)`); } },
        { say: "Start the engine within the next 12 seconds.", seconds: 12, read: () => snap("voltage_v"),
          judge: (a) => { const v = a.length ? Math.min(...a) : null; return result(v !== null && v >= 9.6, v === null ? "No voltage reading" : `Lowest while cranking ${v.toFixed(2)} V (should stay above 9.6; very short dips can be missed)`); } },
        { say: "Engine idling, everything off.", seconds: 8, read: () => snap("voltage_v"),
          judge: (a) => { const v = average(a); return result(within(v, 13.4, 14.8), v === null ? "No voltage reading" : `Charging ${v.toFixed(2)} V (13.5 to 14.7)`); } },
        { say: "Turn on headlights, fan on high and rear defroster. Hold about 2000 rpm.", seconds: 10, read: () => snap("voltage_v"),
          judge: (a) => { const v = average(a); return result(v !== null && v >= 13.2, v === null ? "No voltage reading" : `Under load ${v.toFixed(2)} V (should stay above 13.2)`); } },
      ],
    },
    {
      id: "cooling", name: "Thermostat and cooling", about: "Watches the engine warm up and hold temperature.",
      keys: ["coolant_f"],
      steps: [
        { say: "Start with a cold or cool engine and let it idle or drive gently. This step watches for up to 10 minutes; it ends early once warm.", seconds: 600, read: () => snap("coolant_f"),
          done: (a) => a.length > 40 && average(a.slice(-40)) >= 180,
          judge: (a) => {
            const top = a.length ? Math.max(...a) : null;
            if (top === null) return result(false, "No coolant reading");
            if (top > 230) return result(false, `Peaked at ${Math.round(top)} °F: overheating. Check coolant, fan and radiator.`);
            if (top < 165) return result(false, `Only reached ${Math.round(top)} °F: thermostat may be stuck open.`);
            return result(true, `Reached ${Math.round(top)} °F (normal is about 180 to 220)`);
          } },
      ],
    },
    {
      id: "trims", name: "Fuel trim and vacuum leak", about: "Compares fuel correction at idle and at 2500 rpm. Engine fully warm.",
      keys: ["stft_b1_pct", "ltft_b1_pct", "rpm"],
      steps: [
        { say: "Engine warm, idling, in Park or Neutral.", seconds: 20, read: trimNow,
          judge: (a) => { const v = average(a); return result(v !== null && Math.abs(v) <= 10, v === null ? "No fuel trim reading" : `Idle total trim ${v.toFixed(1)}% (within ±10)`); } },
        { say: "Hold the engine steady at about 2500 rpm.", seconds: 20, read: trimNow,
          judge: (a, before) => {
            const v = average(a), idle = before[0]?.value;
            if (v === null) return result(false, "No fuel trim reading");
            let why = "";
            if (idle > 10 && v < idle - 5) why = " Lean at idle but better at speed points to a vacuum leak.";
            else if (idle > 10 && v > 10) why = " Lean at both speeds points to low fuel pressure or a dirty air-flow or pressure sensor.";
            else if (idle < -10 || v < -10) why = " Running rich: look at injectors, purge valve, fuel pressure.";
            return result(Math.abs(v) <= 10, `At 2500 rpm ${v.toFixed(1)}%.${why}`);
          } },
      ],
    },
    {
      id: "vacuum", name: "Engine vacuum at idle", about: "Manifold pressure shows how well the engine pulls.",
      keys: ["map_kpa", "rpm"],
      steps: [
        { say: "Engine warm and idling, accessories off.", seconds: 12, read: () => snap("map_kpa"),
          judge: (a) => {
            const v = average(a);
            if (v === null) return result(false, "No manifold pressure reading");
            const spread = Math.max(...a) - Math.min(...a);
            return result(within(v, 22, 42) && spread <= 8, `Idle pressure ${v.toFixed(0)} kPa, moving ${spread.toFixed(0)} (typical 25 to 40, steady). ${v > 42 ? "High: vacuum leak, late timing or low compression." : spread > 8 ? "Unsteady: misfire or valve problem." : ""}`);
          } },
      ],
    },
    {
      id: "o2", name: "Oxygen sensor switching", about: "A warm front sensor should swing between rich and lean.",
      keys: ["rpm"],
      steps: [
        { say: "Engine warm, hold about 2000 rpm.", seconds: 25, read: () => readPid(PIDS.find((p) => p[0] === "14")),
          judge: (a) => {
            if (a.length < 8) return result(false, "This car didn't report front sensor voltage (it may use a wideband sensor: see Sensor tests).");
            let swings = 0, side = null;
            for (const v of a) { const now = v > 0.55 ? 1 : v < 0.35 ? 0 : side; if (side !== null && now !== side) swings++; side = now; }
            const low = Math.min(...a), high = Math.max(...a);
            return result(swings >= 4 && low < 0.3 && high > 0.6, `${swings} swings, ${low.toFixed(2)} to ${high.toFixed(2)} V (healthy sensors swing often between about 0.1 and 0.9)`);
          } },
      ],
    },
  ];

  views.guided = {
    title: "🧭 Guided tests",
    async render() {
      const list = el("div", "car-list");
      for (const t of TESTS) {
        const line = row(t.name, t.about, el("span", "val", "›"), "tap");
        line.onclick = () => go("run", t.id);
        list.append(line);
      }
      body().append(card("Choose a test", list), el("div", "car-msg", "Do these parked, in a ventilated place, with the parking brake on."));
    },
  };

  views.run = {
    title: "Test",
    parent: "guided",
    async render({ arg, alive, onLeave }) {
      const test = TESTS.find((t) => t.id === arg);
      const status = await carStatus();
      if (!status) return offline("guided");
      const say = el("p", "", test.about);
      const live = el("div", "car-timer", "—");
      const left = message();
      const results = el("div", "car-list");
      const done = [];
      let index = 0;
      onLeave(await focus(test.keys));
      const next = button("Start step 1", "car-btn primary", async () => {
        const step = test.steps[index];
        next.disabled = true;
        say.textContent = step.say;
        const values = await collect(step.seconds, step.read, (v, secs) => {
          live.textContent = v === null ? "—" : String(round(v, 2));
          left.textContent = `${secs} s left`;
        }, alive, step.done);
        if (!alive()) return;
        const verdict = step.judge(values, done);
        done.push({ ...verdict, value: average(values) });
        results.append(row(`Step ${index + 1}: ${verdict.ok ? "Pass" : "Check this"}`, verdict.text, el("span", "car-badge" + (verdict.ok ? "" : " bad"), verdict.ok ? "PASS" : "FAIL")));
        index++;
        left.textContent = "";
        if (index < test.steps.length) {
          next.textContent = `Start step ${index + 1}`;
          next.disabled = false;
          say.textContent = "Next: " + test.steps[index].say;
        } else {
          next.remove();
          const passed = done.every((d) => d.ok);
          say.textContent = passed ? "All steps passed." : "Finished. See the steps marked FAIL.";
          const record = { name: test.name, passed, ts: Date.now(), vin: status.vin, lines: done.map((d) => `${d.ok ? "PASS" : "FAIL"}: ${d.text}`) };
          keep("mv_test_results", [record, ...stored("mv_test_results", [])].slice(0, 20));
          C.logEvent("guided-test", `${test.name}: ${passed ? "passed" : "check"}`, record.lines, { vin: status.vin, id: `test-${record.ts}` });
        }
      });
      body().append(card(test.name, say, live, left, next), card("Results", results));
    },
  };

  // ---------- code scan of every module ----------
  const statusWords = (s) => [s & 0x08 && "confirmed", s & 0x04 && "pending", s & 0x01 && "failing now", s & 0x80 && "warning lamp"].filter(Boolean).join(", ") || "stored";
  const udsCode = (b0, b1) => "PCBU"[b0 >> 6] + ((b0 >> 4) & 3) + (b0 & 15).toString(16).toUpperCase() + hex2(b1);
  // null = no answer from that address.
  function moduleReply(text) {
    const messages = D.assemble(text);
    const uds = messages.find((m) => m[0] === 0x59 && m[1] === 0x02);
    if (uds) {
      const codes = [];
      for (let i = 3; i + 4 <= uds.length; i += 4) {
        if (uds[i] || uds[i + 1] || uds[i + 2]) codes.push({ code: udsCode(uds[i], uds[i + 1]), note: statusWords(uds[i + 3]) });
      }
      return { codes };
    }
    const kwp = messages.find((m) => m[0] === 0x58);
    if (kwp) {
      const codes = [];
      for (let i = 2; i + 3 <= kwp.length && codes.length < kwp[1]; i += 3) codes.push({ code: udsCode(kwp[i], kwp[i + 1]), note: "stored" });
      return { codes };
    }
    return messages.some((m) => m[0] === 0x7f) ? { refused: true } : null;
  }
  C.moduleReply = moduleReply;

  async function meaning(code) {
    try { return C.meaningFor((await server("dtc-library?q=" + enc(code))).items, code)?.description || ""; }
    catch { return ""; }
  }

  async function scanCar(progress, alive) {
    const status = await carStatus();
    if (!status) return null;
    const out = { ts: Date.now(), vin: status.vin || "", protocol: status.protocol, modules: [] };
    const engine = await bridge("/dtcs", null, 15000);
    if (!engine.connected) return null;
    out.modules.push({ name: "Engine (emissions codes)", codes: [...engine.active.map((c) => ({ code: c, note: "stored" })),
      ...engine.pending.map((c) => ({ code: c, note: "pending" })), ...(engine.permanent || []).map((c) => ({ code: c, note: "permanent" }))] });
    const protocol = status.protocol_code || "";
    if (protocol === "6" || protocol === "8") {
      let modules = [];
      try { modules = (await server("modules?vin=" + enc(out.vin))).modules; } catch {}
      if (!modules.length) modules = [...Array(8)].map((_, i) => ({ hdr: hex2(0xe0 + i).replace(/^/, "7"), rax: "7" + hex2(0xe8 + i), name: "Module 7E" + i }));
      for (const [n, m] of modules.entries()) {
        if (!alive()) return null;
        progress(`Asking ${m.name} (${n + 1} of ${modules.length})…`);
        let found = null;
        try {
          const first = await query("1902FF", m.hdr, m.rax, 12000);
          found = first.ok ? moduleReply(first.lines) : null;
          if (found?.refused) {
            const second = await query("1800FF00", m.hdr, m.rax, 12000);
            found = (second.ok && moduleReply(second.lines)) || found;
          }
        } catch {}
        if (found && m.hdr === "7E0") {
          const main = out.modules[0];
          Object.assign(main, { name: "Engine", address: m.hdr, rax: m.rax });
          main.codes.push(...(found.codes || []).filter((c) => !main.codes.some((x) => x.code === c.code)));
        } else if (found) out.modules.push({ name: m.name, address: m.hdr, rax: m.rax, codes: found.codes || [], refused: !!found.refused && !found.codes });
      }
    }
    progress("Reading readiness…");
    try { out.readiness = await bridge("/readiness", null, 8000); } catch {}
    try { out.pids = (await bridge("/snapshot")).pids; } catch {}
    for (const m of out.modules) for (const c of m.codes) c.text = await meaning(c.code);
    out.total = out.modules.reduce((a, m) => a + m.codes.length, 0);
    return out;
  }
  C.scanCar = scanCar;

  const scanLines = (scan) => scan.modules.flatMap((m) => [`${m.name}: ${m.refused ? "answered but would not list codes" : m.codes.length ? "" : "no codes"}`,
    ...m.codes.map((c) => `   ${c.code} (${c.note}) ${c.text || ""}`)]);
  function scanList(scan, status) {
    return scan.modules.map((m) => card(m.name, ...(m.codes.length
      ? m.codes.map((c) => {
        const line = row(c.code, [c.text, c.note].filter(Boolean).join(" · "), el("span", "val", "›"), "tap");
        line.onclick = () => go("code", c.code);
        return line;
      })
      : [el("p", "", m.refused ? "Answered, but would not list its codes." : "✅ No codes.")]),
      m.codes.length && m.rax && C.clearModule ? button("Clear this module", "car-btn", async (ev) => {
        ev.target.disabled = true;
        if (!(await C.clearModule(m, status))) ev.target.disabled = false;
      }) : ""));
  }

  views.scan = {
    title: "🔎 Code scan",
    async render({ alive }) {
      const note = message("Reads stored codes from every module that answers. It clears nothing.");
      const out = el("div", "car-stack");
      const run = button("Scan the whole car", "car-btn primary", async () => {
        run.disabled = true;
        const scan = await scanCar((t) => { note.textContent = t; }, alive);
        if (!alive()) return;
        run.disabled = false;
        if (!scan) { note.textContent = C.offCar; return; }
        const can = scan.modules.length > 1;
        note.textContent = `${scan.total} code${scan.total === 1 ? "" : "s"} in ${scan.modules.length} module${can ? "s" : ""}.` +
          (can ? "" : " On this car only the engine computer can be read this way; ABS and airbag need the maker's own tool.");
        out.replaceChildren(...scanList(scan, note));
        keep("mv_last_scan", scan);
        const all = scan.modules.flatMap((m) => m.codes.map((c) => c.code));
        Promise.resolve(server("code-history", { vin: scan.vin, codes: all, kind: "scan" })).catch(() => {});
        C.logEvent("code-scan", `Code scan: ${scan.total} codes`, scanLines(scan), { vin: scan.vin, id: `scan-${scan.ts}` });
        if (scan.total && window.mvAsk) {
          out.append(button("💬 Ask what to check first", "car-btn", () => {
            C.shut();
            window.mvAsk(`I just scanned my car. ${scanLines(scan).join("; ")}. Live data: ${JSON.stringify(scan.pids || {})}. What is most likely wrong and what should I check first, in order?`, "💬 Ask about my code scan");
          }));
        }
      });
      body().append(run, note, out);
    },
  };

  // ---------- recalls and owner complaints ----------
  views.recalls = {
    title: "📣 Recalls",
    async render({ alive }) {
      body().append(message("Looking up this year, make and model at NHTSA…"));
      let vin = window.mvObdVin || "";
      try { vin = vin || (await server("fillups")).vin; } catch {}
      let r = null;
      try { r = await server("recalls?vin=" + enc(vin)); } catch {}
      if (!alive()) return;
      if (!r?.ok) { body().replaceChildren(message(r?.error || "Needs the home server.")); return; }
      const recalls = r.recalls.map((x) => card(x.part, el("p", "", x.summary || ""),
        x.remedy ? el("p", "", "Fix: " + x.remedy) : "", el("p", "", `Campaign ${x.campaign} · ${x.date || ""}`)));
      const list = el("div", "car-list", ...r.complaints.map((c) => {
        const line = row(c.part, "Tap for one owner's account", el("span", "val", String(c.count)), "tap");
        line.onclick = () => { const small = line.querySelector("small"); small.textContent = small.textContent === c.example ? "Tap for one owner's account" : c.example; };
        return line;
      }));
      body().replaceChildren(
        card(r.car, stats([String(r.recalls.length), "recalls"], [String(r.complaint_total), "complaints"], [vin.slice(-6) || "—", "vin ends"]),
          el("p", "", "These are for the model, not proof yours is open. Enter your VIN at nhtsa.gov/recalls to see which still need doing.")),
        ...recalls, card("Most reported problems", list));
    },
  };

  // ---------- shop jobs ----------
  const escape = (v) => String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  function reportHtml(job, photos = []) {
    const block = (title, scan) => !scan ? "" : `<h2>${title} — ${escape(new Date(scan.ts).toLocaleString())}</h2>
      ${scan.modules.map((m) => `<h3>${escape(m.name)}</h3>${m.codes.length ? "<table>" + m.codes.map((c) => `<tr><td><b>${escape(c.code)}</b></td><td>${escape(c.text)}</td><td>${escape(c.note)}</td></tr>`).join("") + "</table>" : "<p>No codes.</p>"}`).join("")}
      ${scan.readiness?.supported ? `<p><b>Ready:</b> ${escape((scan.readiness.ready || []).join(", ") || "none")}<br><b>Not ready:</b> ${escape((scan.readiness.incomplete || []).join(", ") || "none")}<br><b>Check-engine light:</b> ${scan.readiness.mil_on ? "ON" : "off"}</p>` : ""}`;
    const facts = [["Customer", job.customer], ["Contact", job.contact], ["Vehicle", job.vehicle], ["VIN", job.vin], ["Plate", job.plate], ["Odometer", job.odometer], ["Concern", job.complaint], ["Work done / notes", job.notes], ["Status", job.status]];
    return `<!doctype html><meta charset="utf-8"><title>Vehicle report</title><style>body{font:14px sans-serif;margin:24px;color:#111}h1{font-size:20px}h2{font-size:16px;border-bottom:2px solid #111;margin-top:22px}h3{font-size:14px;margin-bottom:4px}table{border-collapse:collapse;width:100%}td{border:1px solid #bbb;padding:4px 6px;vertical-align:top;white-space:pre-wrap}</style>
      <h1>Vehicle diagnostic report</h1><p>${escape(new Date().toLocaleString())}</p>
      <table>${facts.filter(([, v]) => v).map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escape(v)}</td></tr>`).join("")}</table>
      ${block("Scan before repair", job.pre)}${block("Scan after repair", job.post)}
      ${job.items?.length ? "<h2>Parts and labor</h2><table>" + job.items.map((l) => `<tr><td>${escape(l.d)}</td><td>${escape(l.q)} × $${Number(l.p).toFixed(2)}</td><td>$${(l.q * l.p).toFixed(2)}</td></tr>`).join("") + `<tr><td colspan="2"><b>Total</b></td><td><b>$${job.items.reduce((a, l) => a + l.q * l.p, 0).toFixed(2)}</b></td></tr></table>` : ""}
      ${photos.length ? "<h2>Photos</h2>" + photos.filter((p) => /^data:image\//.test(p)).map((p) => `<img src="${p}" style="max-width:48%;margin:4px">`).join("") : ""}
      ${job.tests?.length ? "<h2>Tests</h2>" + job.tests.map((t) => `<h3>${escape(t.name)}: ${t.passed ? "passed" : "needs attention"}</h3><p>${t.lines.map(escape).join("<br>")}</p>`).join("") : ""}
      <p style="margin-top:28px">Readings come from the vehicle's on-board diagnostics through an OBD adapter.</p>`;
  }
  C.reportHtml = reportHtml;

  views.jobs = {
    title: "🗂️ Jobs",
    async render({ alive }) {
      body().append(button("New job", "car-btn primary", () => go("job", { id: newId(), isNew: true })));
      const list = el("div", "car-list", message("Loading…"));
      body().append(card("Jobs", list));
      let jobs = null;
      try { jobs = (await server("jobs")).jobs; } catch {}
      if (!alive()) return;
      if (!jobs) { list.replaceChildren(message("Can't reach the server.")); return; }
      const find = input("Search customer, car, VIN, plate", false);
      const which = el("select", "car-input", ...["All", "Open", "Waiting on parts", "Done"].map((s) => option(s, s)));
      which.setAttribute("aria-label", "Show jobs with status");
      list.parentElement.before(el("div", "car-form", find, which));
      const show = () => {
        const wanted = find.value.trim().toLowerCase();
        const mine = jobs.filter((j) => (which.value === "All" || (j.status || "Open") === which.value)
          && [j.customer, j.vehicle, j.vin, j.plate, j.complaint].join(" ").toLowerCase().includes(wanted));
        list.replaceChildren(...mine.map((j) => {
          const line = row([j.customer, j.vehicle].filter(Boolean).join(" · "), [C.day(j.created), j.complaint].filter(Boolean).join(" · "), el("span", "val", j.status || "Open"), "tap");
          line.onclick = () => go("job", j);
          return line;
        }));
        if (!mine.length) list.append(message(jobs.length ? "No jobs match." : "No jobs yet."));
      };
      find.oninput = which.onchange = show;
      show();
    },
  };

  views.job = {
    title: "Job",
    parent: "jobs",
    async render({ arg, alive }) {
      let job = { tests: [], ...arg };
      const note = message();
      const fields = [["customer", "Customer name"], ["contact", "Phone or email"], ["vehicle", "Year, make, model"], ["vin", "VIN"],
        ["plate", "Plate"], ["odometer", "Odometer"], ["complaint", "Customer's concern"], ["notes", "Work done / notes"]];
      const boxes = Object.fromEntries(fields.map(([k, label]) => {
        const area = k === "complaint" || k === "notes";
        const i = area ? el("textarea", "car-input wide") : input(label, k === "odometer");
        if (area) { i.placeholder = label; i.setAttribute("aria-label", label); i.rows = 3; }
        i.value = job[k] || "";
        return [k, i];
      }));
      for (const k of ["customer", "vehicle", "vin"]) boxes[k].classList.add("wide");
      if (job.isNew) {
        boxes.vin.value = window.mvObdVin || "";
        try { boxes.vehicle.value = JSON.parse(localStorage.getItem("mv_car_names") || "{}")[boxes.vin.value] || ""; } catch {}
      }
      const statusPick = el("select", "car-input wide", ...["Open", "Waiting on parts", "Done"].map((s) => option(s, s)));
      statusPick.value = job.status || "Open";
      statusPick.setAttribute("aria-label", "Status");
      const gather = () => ({ id: job.id, status: statusPick.value, ...Object.fromEntries(Object.entries(boxes).map(([k, i]) => [k, i.value.trim()])) });
      async function save(extra = {}) {
        try {
          const r = await server("jobs", { ...gather(), ...extra });
          if (!r.ok) { note.textContent = r.error; return false; }
          job = r.job;
          note.textContent = "Saved.";
          remove.hidden = false;
          drawScans();
          return true;
        } catch { note.textContent = "Can't reach the server. Nothing was saved; your typing is still here."; return false; }
      }
      const form = el("form", "car-form", ...fields.map(([k]) => boxes[k]), statusPick, Object.assign(button("Save job", "car-btn primary wide", null), { type: "submit" }));
      form.addEventListener("submit", (ev) => { ev.preventDefault(); save(); });

      const scans = el("div", "car-list");
      function drawScans() {
        scans.replaceChildren(
          ...[["pre", "Before repair"], ["post", "After repair"]].map(([key, label]) => {
            const s = job[key];
            return row(label, s ? `${C.day(s.ts)} · ${s.total} code${s.total === 1 ? "" : "s"} in ${s.modules.length} module(s)` : "Not scanned", button(s ? "Rescan" : "Scan", "car-btn car-mini", async (ev) => {
              if (s && !confirm(`Replace the "${label.toLowerCase()}" scan?`)) return;
              ev.target.disabled = true;
              const scan = await scanCar((t) => { note.textContent = t; }, alive);
              if (!alive()) return;
              ev.target.disabled = false;
              if (!scan) { note.textContent = C.offCar; return; }
              if (await save({ [key]: scan })) C.logEvent("code-scan", `Job scan (${label})`, scanLines(scan), { vin: scan.vin, id: `scan-${scan.ts}` });
            }));
          }),
          row("Test results", job.tests.length ? job.tests.map((t) => `${t.name}: ${t.passed ? "passed" : "check"}`).join(" · ") : "None attached", button("Attach latest", "car-btn car-mini", () => {
            const recent = stored("mv_test_results", []).filter((t) => Date.now() - t.ts < 86400000 && (!boxes.vin.value || !t.vin || t.vin === boxes.vin.value));
            if (!recent.length) { note.textContent = "No guided tests run for this car in the last day."; return; }
            save({ tests: [...recent, ...job.tests.filter((t) => !recent.some((r) => r.ts === t.ts))].slice(0, 60) });
          })));
      }

      const money = (n) => "$" + n.toFixed(2);
      const itemList = el("div", "car-list");
      const what = input("Part or labor", false), qty = input("Qty"), each = input("Price each $");
      what.classList.add("wide");
      const addItem = button("Add line", "car-btn wide", async () => {
        const line = { d: what.value.trim(), q: C.num(qty.value || "1"), p: C.num(each.value) };
        if (!line.d || !(line.q > 0) || !(line.p >= 0) || !each.value.trim()) { note.textContent = "A line needs a description, quantity and price."; return; }
        if (await save({ items: [...(job.items || []), line] })) { what.value = qty.value = each.value = ""; drawItems(); }
      });
      function drawItems() {
        const items = job.items || [];
        itemList.replaceChildren(...items.map((l, i) => row(l.d, `${l.q} × ${money(l.p)}`, el("span", "car-row-end", el("span", "val", money(l.q * l.p)),
          button("✕", "car-del", async () => { if (await save({ items: items.filter((_, n) => n !== i) })) drawItems(); })))));
        if (items.length) itemList.append(row("Total", "", el("span", "val", money(items.reduce((a, l) => a + l.q * l.p, 0)))));
      }

      const apiBase = location.pathname.endsWith("/") ? location.pathname : location.pathname + "/";
      const photoList = el("div", "car-photos");
      const camera = el("input", "car-input");
      camera.type = "file";
      camera.accept = "image/*";
      camera.setAttribute("aria-label", "Add a photo");
      camera.onchange = async () => {
        const file = camera.files[0];
        if (!file) return;
        note.textContent = "Adding the photo…";
        try {
          const form2 = new FormData();
          form2.append("file", file);
          const res = await (await fetch(apiBase + "api/upload-image", { method: "POST", body: form2 })).json();
          if (!res.url) throw new Error(res.error || "upload failed");
          if (await save({ photos: [...(job.photos || []), res.url.replace(/^\//, "")].slice(-12) })) drawPhotos();
        } catch { note.textContent = "That photo couldn't be added. It needs the home server."; }
        camera.value = "";
      };
      const photoSrc = (u) => apiBase + u.replace(/^.*?(api\/)/, "$1");
      function drawPhotos() {
        photoList.replaceChildren(...(job.photos || []).map((u) => { const img = el("img"); img.src = photoSrc(u); img.alt = "Job photo"; return img; }));
      }
      // A printed report has no server to fetch from, so photos go inside it.
      async function embedded() {
        const out = [];
        for (const u of job.photos || []) {
          try {
            const blob = await (await fetch(photoSrc(u))).blob();
            out.push(await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); }));
          } catch {}
        }
        return out;
      }

      async function report(how) {
        if (!(await save())) return;
        const html = reportHtml(job, await embedded());
        const name = `Report ${job.customer || job.vehicle}`.slice(0, 60);
        server("report", { name, html }).catch(() => {});
        const M = window.PinoutNative;
        if (how === "print" && M?.printReport?.(name, html)) return;
        if (how === "share" && M?.saveFile?.(name + ".html", btoa(unescape(encodeURIComponent(html))), "text/html")) return;
        note.textContent = "Saved a copy to Car Drives/Shop Reports. Printing and sharing work in the phone app.";
      }
      const remove = button("Delete this job", "car-btn", async () => {
        if (!confirm("Delete this job and its scans?")) return;
        try { await server("jobs/" + enc(job.id), null, "DELETE"); go("jobs"); } catch { note.textContent = "Can't reach the server."; }
      });
      remove.hidden = !!job.isNew;
      body().append(card("Details", form, note), card("Scans and tests", scans),
        button("Print or save as PDF", "car-btn", () => report("print")),
        button("Share the report", "car-btn", () => report("share")));
      scans.parentElement.after(card("Parts and labor", itemList, el("div", "car-form", what, qty, each, addItem)),
        window.mvLocalServer ? "" : card("Photos", photoList, camera));
      body().append(remove);
      drawScans();
      drawItems();
      drawPhotos();
    },
  };
})();
