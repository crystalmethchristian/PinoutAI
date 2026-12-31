if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
// The rest of PinOut OBD's screens: health check and baseline, sensor tests, computer
// info, custom sensors, CAN monitor, raw requests, adapter choice and power estimate.
(() => {
  const C = window.mvCar, D = window.mvDecode;
  if (!C || !D) return;
  const { el, button, card, stats, row, message, input, bridge, server, request, stored, keep, newId, miles, views, go } = C;
  const enc = encodeURIComponent;

  const query = (cmd, hdr = "", rax = "") => bridge(`/query?cmd=${enc(cmd)}&hdr=${enc(hdr)}&rax=${enc(rax)}`, null, 9000);
  async function carStatus() {
    try { const s = await bridge("/status"); return s.connected ? s : null; } catch { return null; }
  }
  const notConnected = (name) => body().replaceChildren(message(C.offCar), button("Try again", "car-btn", () => go(name)));
  const body = () => document.querySelector(".car-body");
  const badge = (passed) => el("span", "car-badge" + (passed === false ? " bad" : passed === null ? " soon" : ""), passed === false ? "FAIL" : passed === null ? "—" : "PASS");

  // ---------- health check and baseline ----------
  const BASE_KEYS = [["coolant_f", "Coolant", "°F"], ["stft_b1_pct", "Short-term trim", "%"], ["ltft_b1_pct", "Long-term trim", "%"],
    ["voltage_v", "Battery", "V"], ["map_kpa", "Intake pressure", "kPa"], ["rpm", "Idle / current RPM", ""], ["load_pct", "Engine load", "%"]];

  views.health = {
    title: "🩺 Health check",
    async render({ alive }) {
      body().append(message("Checking…"));
      let snap = null, codes = null;
      try { snap = await bridge("/snapshot"); codes = await bridge("/dtcs", null, 15000); } catch {}
      if (!alive()) return;
      if (!snap?.connected) return notConnected("health");
      const p = snap.pids || {};
      const findings = [];
      let score = 100;
      const flag = (points, text) => { score -= points; findings.push(text); };
      const count = (codes?.active?.length || 0), waiting = (codes?.pending?.length || 0);
      const unread = !codes || !codes.connected;
      if (unread) flag(25, "Trouble codes could not be read, so the score is incomplete.");
      if (count) flag(Math.min(40, 20 * count), `${count} stored code${count > 1 ? "s" : ""}: ${codes.active.join(", ")}`);
      if (waiting && !count) flag(10, `Pending: ${codes.pending.join(", ")}`);
      const running = p.rpm >= 300;
      if (p.coolant_f > 230) flag(30, `Coolant very hot (${Math.round(p.coolant_f)} °F)`);
      else if (running && p.coolant_f < 160) flag(5, `Engine not up to temperature yet (${Math.round(p.coolant_f)} °F)`);
      const trim = (p.stft_b1_pct || 0) + (p.ltft_b1_pct || 0);
      if (running && Math.abs(trim) > 20) flag(20, `Fuel trim far off (${trim.toFixed(1)}%)`);
      else if (running && Math.abs(trim) > 10) flag(8, `Fuel trim drifting (${trim.toFixed(1)}%)`);
      if (running && p.voltage_v < 13.2) flag(15, `Charging low (${p.voltage_v.toFixed(1)} V running)`);
      else if (!running && p.voltage_v < 12.0) flag(10, `Battery low (${p.voltage_v.toFixed(1)} V, engine off)`);
      score = Math.max(0, score);

      const vinKey = "mv_baseline_" + (snap.vin || "car");
      const base = stored(vinKey, null);
      const compare = el("div", "car-list");
      if (base) {
        for (const [key, label, unit] of BASE_KEYS) {
          const then = base.pids[key], now = p[key];
          if (typeof then !== "number" || typeof now !== "number") continue;
          const diff = now - then;
          compare.append(row(label, `Saved ${then.toFixed(1)} ${unit}`, el("span", "val", `${now.toFixed(1)} (${diff >= 0 ? "+" : ""}${diff.toFixed(1)})`)));
        }
      }
      const save = button(base ? "Replace baseline with these readings" : "Save these readings as the baseline", "car-btn", () => {
        keep(vinKey, { ts: Date.now(), pids: p });
        go("health");
      });
      body().replaceChildren(
        card("Score", stats([unread ? "—" : String(score), "out of 100"], [running ? "Running" : "Engine off", "engine"], [unread ? "?" : String(count), "codes"]),
          ...(findings.length ? findings.map((f) => el("p", "", "• " + f)) : [el("p", "", "Nothing stands out.")])),
        card(base ? `Compared with ${C.day(base.ts)}` : "Baseline", base ? compare : el("p", "", "Save readings from a day the car runs well, then compare later."), save));
      C.logEvent("health-check", `Health check: ${unread ? "incomplete" : score + "/100"}`, [...findings, "", ...Object.entries(p).map(([k, v]) => `${k}: ${v}`)],
        { vin: snap.vin, id: `health-${Date.now()}` });
    },
  };

  // ---------- sensor tests (Mode 06) ----------
  views.tests = {
    title: "🧪 Sensor tests",
    async render({ alive }) {
      const status = await carStatus();
      if (!status) return notConnected("tests");
      const can = "6789".includes(status.protocol_code || "x");
      const note = message("Asking the engine computer which tests it has…");
      const results = el("div");
      results.style.cssText = "display:flex;flex-direction:column;gap:12px;";
      body().append(note, results);
      const ids = [];
      for (let q = 0; q <= 0xa0; q += 0x20) {
        const r = await query("06" + q.toString(16).padStart(2, "0").toUpperCase());
        if (!alive()) return;
        if (!r.ok) { note.textContent = r.error || "The bridge refused the request. Update the OBD bridge."; return; }
        const found = D.supportedMids(D.assemble(r.lines), q, can);
        ids.push(...found);
        if (!found.includes(q + 0x20)) break;
      }
      const tests = ids.filter((i) => i % 0x20);
      if (!tests.length) { note.textContent = "This car didn't list any on-board tests."; return; }
      const log = [];
      let failed = 0;
      for (const [n, id] of tests.entries()) {
        note.textContent = `Reading ${n + 1} of ${tests.length}…`;
        const r = await query("06" + id.toString(16).padStart(2, "0").toUpperCase());
        if (!alive()) return;
        const messages = D.assemble(r.lines);
        const found = can ? D.canResults(messages, id) : D.legacyResults(messages, id);
        if (!found.length) continue;
        const name = can ? D.monitorName(id) : `Test $${id.toString(16).padStart(2, "0").toUpperCase()}`;
        const list = el("div", "car-list");
        for (const t of found) {
          if (t.passed === false) failed++;
          list.append(row(t.name, `${t.value} · limit ${t.limits}`, badge(t.passed)));
          log.push(`${name} | ${t.name}: ${t.value} (limit ${t.limits}) ${t.passed === false ? "FAIL" : "pass"}`);
        }
        results.append(card(name, list));
      }
      note.textContent = log.length ? `${log.length} results, ${failed} outside limits.` + (can ? "" : " This car reports raw counts, not units.") : "No test results yet. Some need a full drive first.";
      if (log.length) C.logEvent("sensor-tests", `Sensor tests: ${failed} failed of ${log.length}`, log, { vin: status.vin, id: `tests-${Date.now()}` });
    },
  };

  // ---------- computer info (Mode 09) ----------
  views.ecu = {
    title: "💾 Computer info",
    async render({ alive }) {
      const status = await carStatus();
      if (!status) return notConnected("ecu");
      body().append(message("Reading…"));
      const lines = [];
      for (const cmd of ["0904", "0906", "090A"]) {
        const r = await query(cmd);
        if (!alive()) return;
        lines.push(r.ok ? r.lines : "");
      }
      const info = D.ecuInfo(...lines);
      const list = el("div", "car-list");
      const add = (label, value) => list.append(row(label, value || "Not reported"));
      add("VIN", status.vin);
      add("Computer name", info.name);
      add("Calibration ID", info.calibrationIds.join(", "));
      add("Software checksum (CVN)", info.checksums.join(", "));
      add("Protocol", status.protocol);
      add("Adapter", status.adapter);
      body().replaceChildren(card("Engine computer", list));
      C.logEvent("ecu-info", "Computer info", [...list.children].map((r) => r.innerText.replace(/\n/g, ": ")), { vin: status.vin, id: `ecu-${Date.now()}` });
    },
  };

  // ---------- Ford tools: probe matrix, calibration ID, on-demand self-tests ----------
  // FORScan-style Ford layer. Every probe logs what each address actually answered —
  // NO DATA at one header proves nothing (the 720/726 SCP addresses matter on J1850).
  views.ford = {
    title: "🛠️ Ford tools",
    async render({ alive }) {
      const status = await carStatus();
      if (!status) return notConnected("ford");
      const legacy = !"6789".includes(status.protocol_code || "x");
      const hdrHint = legacy ? "7DF, 7E0, 720, 726" : "7DF, 18DA10F1";

      // ---- probe matrix ----
      const probeNote = message();
      const probeOut = el("div", "car-list");
      const hdrIn = input("Header (blank = try " + hdrHint + ")");
      const cmdsIn = input("Requests, comma separated");
      cmdsIn.value = "03,0600,0620,06A0,0902,0904,1000,22F40B,220345,220382";
      [hdrIn, cmdsIn].forEach((i) => i.classList.add("wide"));
      const probe = button("Probe the car", "car-btn primary wide", async () => {
        probe.disabled = true;
        probeNote.textContent = "Working through every address… a full sweep can take a minute on older cars.";
        probeOut.replaceChildren();
        const q = "/ford?action=probe" + (hdrIn.value.trim() ? "&hdr=" + enc(hdrIn.value.trim()) : "") + "&cmds=" + enc(cmdsIn.value);
        let r = null;
        try { r = await bridge(q, null, 150000); } catch {}
        if (!alive()) return;
        probe.disabled = false;
        if (!r || !r.ok) { probeNote.textContent = r?.error || "The bridge didn't answer."; return; }
        probeNote.textContent = `${r.answered_count} of ${r.results.length} address/request combos answered (${r.protocol_name || "protocol " + r.protocol}).`;
        for (const t of r.results) {
          probeOut.append(row(`${t.hdr} → ${t.cmd}`, (t.raw || "(silence)").slice(0, 90), el("span", "val", t.answered ? "✓" : "—")));
        }
        C.logEvent("ford-probe", `Ford probe: ${r.answered_count}/${r.results.length} answered`,
          r.results.map((t) => `${t.hdr} ${t.cmd}: ${t.answered ? "answered" : "—"} ${t.raw || ""}`), { vin: status.vin, id: `ford-${Date.now()}` });
      });

      // ---- calibration ID ----
      const calNote = message();
      const calOut = el("div", "car-list");
      const cal = button("Read calibration ID", "car-btn wide", async () => {
        cal.disabled = true;
        calNote.textContent = "Reading…";
        calOut.replaceChildren();
        let r = null;
        try { r = await bridge("/ford?action=calid", null, 150000); } catch {}
        if (!alive()) return;
        cal.disabled = false;
        if (!r || !r.ok) { calNote.textContent = r?.error || "The bridge didn't answer."; return; }
        calNote.textContent = "";
        const names = { "0904": "Calibration ID", "0906": "CVN checksum", "090A": "ECU name", "222211": "Ford DID 2211", "222212": "Ford DID 2212", "222213": "Ford DID 2213" };
        for (const t of r.rows) {
          const value = t.ascii || t.hex || t.raw || "";
          calOut.append(row(names[t.cmd] || t.cmd, t.answered ? `via ${t.hdr || "default"} — ${value.slice(0, 60)}` : "No answer at any address",
            el("span", "val", t.answered ? "✓" : "—")));
        }
      });

      // ---- on-demand self-tests ----
      const stNote = message();
      const stOut = el("div", "car-list");
      const runSelftest = async (test, howto) => {
        stNote.textContent = howto + " Running…";
        stOut.replaceChildren();
        let r = null;
        try { r = await bridge("/selftest?test=" + test, null, 150000); } catch {}
        if (!alive()) return;
        stNote.textContent = r?.ok ? `${r.answered_count} of ${r.step_count} steps answered.` : (r?.error || "The bridge didn't answer.");
        for (const s of r?.steps || []) {
          const sub = [s.codes?.length ? s.codes.join(", ") : "", s.notes?.length ? s.notes.join(" · ") : "", (s.raw || "").slice(0, 70)].filter(Boolean).join(" — ");
          stOut.append(row(s.step, sub || "(silence)", el("span", "val", s.answered ? "✓" : "—")));
        }
        if (r?.ok) C.logEvent("ford-selftest", `Ford ${test} self-test: ${r.answered_count}/${r.step_count}`,
          r.steps.map((s) => `${s.step}: ${s.answered ? "answered" : "—"} ${s.raw || ""}`), { vin: status.vin, id: `ford-${test}-${Date.now()}` });
      };
      const koeo = button("KOEO — key on, engine off", "car-btn wide", () => runSelftest("koeo",
        "Engine off, key ON. The computer runs its output checks now; a fault must be present to be caught. Cycling the key after matters."));
      const koer = button("KOER — engine idling", "car-btn wide", () => runSelftest("koer",
        "Engine at normal temperature, idling in Park/Neutral. When it asks: press and release the brake, cycle traction control, turn the steering a quarter turn."));
      const cont = button("Continuous memory", "car-btn wide", () => runSelftest("continuous",
        "Any condition — stored, pending and the computer's own ongoing test results."));

      // ---- write side (phase 2, 2026-12-25): service functions, triple-gated ----
      // Whitelist + confirm + evidence log live in the bridge. Here it's dry run first,
      // tick-to-confirm second, and before/after codes on screen. The ledger is the receipt.
      const wNote = message();
      const wOut = el("div", "car-list");
      const presetIn = el("select", "car-input");
      presetIn.setAttribute("aria-label", "Service preset");
      const wOpt = (value, label) => { const o = el("option", "", label); o.value = value; return o; };
      presetIn.append(wOpt("", "Raw hex below"),
        wOpt("sess", "sess — extended diagnostic session (1002)"),
        wOpt("sessdef", "sessdef — back to default session (1003)"),
        wOpt("clrinfo", "clrinfo — clear-info every module (14FF)"),
        wOpt("pump", "pump — fuel pump key-on-early (seed, verify)"),
        wOpt("pumpstop", "pumpstop — stop pump routine"),
        wOpt("purge", "purge — canister purge routine (seed, verify)"),
        wOpt("purgestop", "purgestop — stop purge routine"));
      const hexIn = input("Raw hex cmd (overrides the preset), e.g. 2701");
      hexIn.classList.add("wide");
      const wHdr = input("Header (blank = auto)"), wRax = input("Reply address (optional)");
      const confirmBox = el("label", "car-confirm");
      const confirmTick = el("input", "", null);
      confirmTick.type = "checkbox";
      confirmBox.append(confirmTick, el("span", "", " I dry-ran this and want to send it"));
      const wQuery = () => {
        const q = new URLSearchParams();
        const h = hexIn.value.replace(/\s/g, "").toUpperCase();
        if (h) q.set("cmd", h); else if (presetIn.value) q.set("preset", presetIn.value);
        if (wHdr.value.trim()) q.set("hdr", wHdr.value.trim());
        if (wRax.value.trim()) q.set("rax", wRax.value.trim());
        return q;
      };
      const showWrite = (r) => {
        wOut.replaceChildren();
        if (!r || !r.ok) { wNote.textContent = r?.error || "The bridge didn't answer."; return; }
        if (r.mode === "dry") {
          wNote.textContent = `Dry run — nothing was sent. ${r.would_send || r.cmd}`;
          wOut.append(row("Preset", r.preset || "(raw hex)"), row("Confidence", r.confidence || "—"),
            row("Note", r.note || "—"), row("Receipt", r.log_preview || ""));
          return;
        }
        wNote.textContent = r.answered
          ? `Sent ${r.cmd} — the car answered. Before/after below; the ledger has the full record.`
          : `Sent ${r.cmd} — no answer. That's evidence too, and it's logged.`;
        wOut.append(
          row("Raw reply", (r.raw || "(silence)").slice(0, 120), el("span", "val", r.answered ? "✓" : "—")),
          row("Codes before", (r.before?.dtcs?.active || []).join(", ") || "—"),
          row("Codes after", (r.after?.dtcs?.active || []).join(", ") || "—"));
      };
      const sendWrite = async (execute) => {
        if (!wQuery().toString()) { wNote.textContent = "Pick a preset or type the hex first."; return; }
        if (execute && !confirmTick.checked) { wNote.textContent = "Tick the confirm box first — dry run, look at the bytes, then tick."; return; }
        dryBtn.disabled = sendBtn.disabled = true;
        const q = wQuery();
        if (execute) q.set("confirm", "yes");
        wNote.textContent = execute ? "Sending — a routine can run up to twenty seconds…" : "Checking the bytes…";
        wOut.replaceChildren();
        let r = null;
        try { r = await bridge("/write?" + q.toString(), null, execute ? 90000 : 15000); } catch {}
        if (!alive()) return;
        dryBtn.disabled = sendBtn.disabled = false;
        showWrite(r);
        if (r?.ok && execute) C.logEvent("ford-write", `Write ${r.preset || r.cmd}: ${r.answered ? "answered" : "no answer"}`,
          [`${r.cmd} (service ${r.service}${r.confidence ? ", " + r.confidence + " confidence" : ""})`,
           "raw: " + (r.raw || "(silence)"),
           "codes before: " + ((r.before?.dtcs?.active) || []).join(", "),
           "codes after: " + ((r.after?.dtcs?.active) || []).join(", ")],
          { vin: status.vin, id: `write-${Date.now()}` });
      };
      const dryBtn = button("Dry run — show the bytes", "car-btn wide", () => sendWrite(false));
      const sendBtn = button("Send it", "car-btn primary wide", () => sendWrite(true));

      // ---- write ledger ----
      const ledgerNote = message();
      const ledgerOut = el("div", "car-list");
      const ledger = button("Show the last writes", "car-btn wide", async () => {
        ledgerOut.replaceChildren();
        let r = null;
        try { r = await bridge("/write-log?lines=10", null, 10000); } catch {}
        if (!alive()) return;
        if (!r?.ok) { ledgerNote.textContent = r?.error || "The bridge didn't answer."; return; }
        if (!r.count) { ledgerNote.textContent = "No writes logged yet."; return; }
        ledgerNote.textContent = `${r.count} logged write${r.count > 1 ? "s" : ""}, newest last.`;
        for (const w of r.writes) {
          ledgerOut.append(row(`${w.cmd}${w.preset ? ` (${w.preset})` : ""}`,
            `${w.ts_ms ? C.day(w.ts_ms) + " · " : ""}raw: ${(w.raw || "(silence)").slice(0, 60)} · ${w.answered ? "answered" : "no answer"} · ${(w.before?.dtcs?.active || []).length}→${(w.after?.dtcs?.active || []).length} codes`,
            el("span", "val", w.service || "")));
        }
      });

      body().append(
        card("Probe matrix",
          el("p", "", "Sends each request to each address and logs what actually answers. Ford's enhanced PIDs ride 720 and 726 (replies from 728), not just 7E0 — blank header tries them all."),
          hdrIn, cmdsIn, probe, probeNote, probeOut),
        card("Calibration ID",
          el("p", "", "Mode 09 identity first, then Ford's 2211-family DIDs. This is the anchor for every calibration lookup."),
          cal, calNote, calOut),
        card("On-demand self-tests",
          el("p", "", legacy
            ? "EEC-V Quick Test order: KOEO first, then KOER, then continuous. Cycle the key between tests. Every step's raw reply is kept."
            : "Every step's raw reply is kept. Cycle the key between tests."),
          koeo, koer, cont, stNote, stOut),
        card("✍️ Write / service",
          el("p", "", "Service commands only — session, clear-info, routine control. Not a tune writer. Dry run shows the exact bytes; sending needs the tick, and every send is logged with the codes before and after."),
          presetIn, hexIn, wHdr, wRax, confirmBox, dryBtn, sendBtn, wNote, wOut),
        card("Write ledger",
          el("p", "", "The receipt file. Every executed write, with its raw reply and before/after code counts."),
          ledger, ledgerNote, ledgerOut));
    },
  };

  // ---------- custom sensors ----------
  async function sensorList() {
    try {
      const sensors = (await server("sensors")).sensors;
      keep("mv_sensors", sensors);
      return sensors;
    } catch { return stored("mv_sensors", []); }
  }

  async function readSensor(s) {
    const r = await query(s.cmd, s.hdr, s.rax);
    const data = r.ok ? D.replyData(s.cmd, r.lines) : null;
    if (!data) return null;
    return D.evaluate(s.formula, data);
  }

  views.sensors = {
    title: "🔩 My sensors",
    async render({ alive, onLeave }) {
      const list = el("div", "car-list");
      const note = message();
      const cells = [];
      let timer = null, stopped = false;
      onLeave(() => { stopped = true; clearTimeout(timer); });
      body().append(card("Live", list, note),
        button("Find a sensor in PinOut's library", "car-btn", () => go("library")),
        button("Write your own", "car-btn", () => go("sensor", {})));
      const sensors = await sensorList();
      if (!alive()) return;
      for (const s of sensors) {
        const value = el("span", "val", "—");
        const line = row(s.name, `${s.cmd}${s.hdr ? " @ " + s.hdr : ""} · ${s.formula}`, value, "tap");
        line.onclick = () => go("sensor", s);
        list.append(line);
        cells.push([s, value]);
      }
      if (!sensors.length) { list.append(message("No sensors yet. Add one below.")); return; }
      const tick = async () => {
        if (!(await carStatus())) note.textContent = C.offCar;
        else {
          note.textContent = "";
          for (const [s, value] of cells) {
            let v = null;
            try { v = await readSensor(s); } catch {}
            if (stopped || !alive()) return;
            value.textContent = v === null ? "—" : `${Math.round(v * 100) / 100} ${s.unit}`;
          }
        }
        if (!stopped) timer = setTimeout(tick, 2000);
      };
      tick();
    },
  };

  views.sensor = {
    title: "Sensor",
    parent: "sensors",
    async render({ arg: given }) {
      const arg = given || {};
      const name = input("Name", false), cmd = input("Request, e.g. 222201", false), formula = input("Formula, e.g. (A*256+B)/4", false);
      const hdr = input("Header (optional)", false), rax = input("Reply address (optional)", false), unit = input("Unit", false);
      [name, cmd, formula].forEach((i) => i.classList.add("wide"));
      [[name, arg.name], [cmd, arg.cmd], [formula, arg.formula], [hdr, arg.hdr], [rax, arg.rax], [unit, arg.unit]].forEach(([i, v]) => { i.value = v || ""; });
      const note = message();
      const entry = () => ({ id: arg.id || newId(), name: name.value.trim(), cmd: cmd.value.replace(/\s/g, "").toUpperCase(),
        hdr: hdr.value.trim(), rax: rax.value.trim(), formula: formula.value.trim(), unit: unit.value.trim() });
      const save = button("Save", "car-btn primary", null);
      save.type = "submit";
      const test = button("Try it on the car", "car-btn", async () => {
        const s = entry();
        if (!/^(01|21|22)[0-9A-F]{2,8}$/.test(s.cmd)) { note.textContent = "The request must start with 01, 21 or 22."; return; }
        note.textContent = "Asking…";
        try {
          const r = await query(s.cmd, s.hdr, s.rax);
          const data = r.ok ? D.replyData(s.cmd, r.lines) : null;
          if (!data) { note.textContent = r.error || `No usable answer: ${r.raw || "silence"}`; return; }
          const v = D.evaluate(s.formula, data);
          note.textContent = v === null ? `Bytes ${D.hex(data)}: the formula can't use them.` : `Bytes ${D.hex(data)} → ${v} ${s.unit}`;
        } catch { note.textContent = C.offCar; }
      });
      const form = el("form", "car-form", name, cmd, formula, hdr, rax, unit, test, save);
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        try {
          const r = await server("sensors", entry());
          if (!r.ok) { note.textContent = r.error; return; }
          go("sensors");
        } catch { note.textContent = "Can't reach the server, so this wasn't saved."; }
      });
      body().append(card("Definition", form, note,
        el("p", "", "A, B, C, D are the reply's data bytes. bits(start,length) picks bits out of long replies. Only read requests are allowed.")));
      if (arg.id) body().append(button("Delete this sensor", "car-btn", async () => {
        if (!confirm(`Delete "${arg.name}"?`)) return;
        try { await server("sensors/" + enc(arg.id), null, "DELETE"); go("sensors"); } catch { note.textContent = "Can't reach the server."; }
      }));
    },
  };

  views.library = {
    title: "Sensor library",
    parent: "sensors",
    async render({ alive }) {
      const make = input("Car make, e.g. Honda", false), what = input("What to find, e.g. transmission", false);
      make.value = localStorage.getItem("mv_library_make") || "Honda";
      [make, what].forEach((i) => i.classList.add("wide"));
      const find = button("Search", "car-btn primary wide", null);
      find.type = "submit";
      const list = el("div", "car-list");
      const form = el("form", "car-form", make, what, find);
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        localStorage.setItem("mv_library_make", make.value.trim());
        list.replaceChildren(message("Searching…"));
        try {
          const r = await server(`brand-signals?vehicle=${enc(make.value.trim())}&q=${enc(what.value.trim())}`);
          if (!alive()) return;
          list.replaceChildren(...(r.signals || []).map((s) => {
            const line = row(s.name, `${s.vehicle} · ${s.cmd} · ${s.unit || "no unit"}`, el("span", "val", "＋"), "tap");
            line.onclick = () => go("sensor", { name: s.name, cmd: s.cmd, hdr: s.hdr, rax: s.rax, formula: s.formula, unit: s.unit });
            return line;
          }));
          if (!list.children.length) list.append(message("Nothing found. Try another word or make."));
        } catch { list.replaceChildren(message("Can't reach the server.")); }
      });
      body().append(card("PinOut's sensor definitions", form), card("Matches", list));
    },
  };

  // ---------- CAN monitor ----------
  let canFiles = null;
  const canDefs = {};
  async function canIndex() {
    if (!canFiles) { try { const r = await server("can/dbcs"); if (r.ok) canFiles = r.files; } catch {} }
    return canFiles || [];
  }
  async function canDefinitions(name) {
    if (!name) return null;
    if (!canDefs[name]) {
      try {
        const r = await server("can/dbc?name=" + enc(name));
        if (r.ok) canDefs[name] = new Map(r.messages.map((m) => [m.id, m]));
      } catch {}
    }
    return canDefs[name] || null;
  }

  views.can = {
    title: "📡 CAN monitor",
    async render({ alive, onLeave }) {
      const note = message("Listens to the car's network without sending anything to it. Newer CAN cars only, not the Civic.");
      const out = el("div", "car-list");
      const choose = el("select", "car-input");
      choose.setAttribute("aria-label", "Which car's definitions to use");
      let frames = new Map(), watching = false, vin = "";
      onLeave(() => { watching = false; });
      const key = () => "mv_can_dbc_" + (vin || "car");

      async function draw() {
        const defs = await canDefinitions(choose.value);
        if (!alive()) return;
        out.replaceChildren(...[...frames].sort((a, b) => a[0] - b[0]).map(([id, f]) => {
          const m = defs?.get(id);
          const bytes = el("small", "car-hex", ...f.data.map((b, i) => el("span", f.changed.has(i) ? "car-changed" : "", b.toString(16).padStart(2, "0").toUpperCase() + " ")));
          const decoded = m ? D.decodeFrame(m, f.data).map((r) => el("small", "car-signal", el("span", "", r.name.replace(/_/g, " ")), el("b", "", r.text))) : [];
          return el("div", "car-row", el("div", "grow", el("b", "", m ? `${f.text} · ${m.name.replace(/_/g, " ")}` : f.text), bytes, ...decoded), el("span", "val", "×" + f.count));
        }));
      }
      async function fill(files) {
        const ranked = D.rankDbcs(files, new Map([...frames].map(([id, f]) => [id, f.data.length])));
        const option = (value, label) => { const o = el("option", "", label); o.value = value; return o; };
        const rest = files.filter((f) => !ranked.some((r) => r.name === f.name));
        choose.replaceChildren(option("", "No definitions (raw bytes)"),
          ...ranked.map((r) => option(r.name, `${r.label} · knows ${Math.round(r.share * 100)}% of these`)),
          ...rest.map((f) => option(f.name, f.label)));
        const saved = localStorage.getItem(key());
        // Only pick for the driver when a file explains a good part of the traffic.
        choose.value = saved !== null && files.some((f) => f.name === saved) ? saved : ranked[0]?.share >= 0.4 ? ranked[0].name : "";
      }
      choose.onchange = () => { localStorage.setItem(key(), choose.value); draw(); };

      async function listen(ms) {
        const status = await carStatus();
        if (!status) { note.textContent = C.offCar; return false; }
        vin = status.vin || "";
        let r = null;
        try { r = await bridge("/monitor?ms=" + ms, null, ms + 16000); } catch {}
        if (!alive()) return false;
        if (!r?.ok) { note.textContent = r?.error || "No answer from the bridge."; return false; }
        for (const fr of D.parseFrames(r.lines)) {
          const f = frames.get(fr.id) || { count: 0, data: [], text: fr.text, changed: new Set() };
          fr.data.forEach((b, i) => { if (f.count && f.data[i] !== b) f.changed.add(i); });
          f.count++;
          f.data = fr.data;
          frames.set(fr.id, f);
        }
        return true;
      }
      const total = () => [...frames.values()].reduce((a, f) => a + f.count, 0);
      const describe = () => (frames.size ? `${total()} frames from ${frames.size} addresses. Bytes that changed are highlighted.` : "Heard nothing. Turn the key on and try again.");

      const once = button("Listen for 4 seconds", "car-btn primary", async () => {
        once.disabled = live.disabled = true;
        note.textContent = "Listening…";
        frames = new Map();
        if (await listen(4000)) {
          const files = await canIndex();
          if (!alive()) return;
          await fill(files);
          note.textContent = describe() + (files.length ? "" : " Definitions need the server.");
          await draw();
          await record();
        }
        once.disabled = live.disabled = false;
      });
      const live = button("Watch live", "car-btn", async () => {
        if (watching) { watching = false; return; }
        watching = true;
        once.disabled = true;
        live.textContent = "Stop watching";
        frames = new Map();
        let filled = false;
        while (watching && alive() && (await listen(700))) {
          if (!filled && frames.size) { await fill(await canIndex()); filled = true; }
          note.textContent = describe();
          await draw();
        }
        if (!alive()) return;
        watching = false;
        once.disabled = false;
        live.textContent = "Watch live";
        await record();
      });
      async function record() {
        if (!frames.size) return;
        const defs = await canDefinitions(choose.value);
        const csv = ["id,bytes,count"], lines = [describe(), "Definitions: " + (choose.value || "none"), ""];
        for (const [id, f] of frames) {
          csv.push(`${f.text},${D.hex(f.data)},${f.count}`);
          const m = defs?.get(id);
          if (m) lines.push(`${f.text} ${m.name}: ` + D.decodeFrame(m, f.data).map((r) => `${r.name}=${r.text}`).join(", "));
        }
        C.logEvent("can-capture", "CAN capture", lines, { vin, id: `can-${Date.now()}`, csv: csv.join("\n") });
      }
      body().append(card("", once, live, note), card("Car definitions", choose,
        el("p", "", "From comma.ai's opendbc. The diagnostic port on many cars only passes part of the network, so expect gaps.")), card("Frames", out));
      canIndex().then((files) => { if (alive() && !frames.size) fill(files); });
    },
  };

  // ---------- raw read-only requests ----------
  views.raw = {
    title: "⌨️ Raw request",
    async render() {
      const cmd = input("Request, e.g. 010C or 22F190", false), hdr = input("Header (optional)", false), rax = input("Reply address (optional)", false);
      cmd.classList.add("wide");
      const send = button("Send", "car-btn primary wide", null);
      send.type = "submit";
      const out = el("pre", "car-console");
      const form = el("form", "car-form", cmd, hdr, rax, send);
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const c = cmd.value.replace(/\s/g, "").toUpperCase();
        let reply;
        try {
          const r = await query(c, hdr.value.trim(), rax.value.trim());
          reply = r.ok ? (r.lines.replace(/\r/g, "\n").trim() || "(silence)") : r.error;
        } catch { reply = C.offCar; }
        out.textContent = `> ${c}\n${reply}\n\n${out.textContent}`.slice(0, 6000);
      });
      body().append(card("Read-only", form, el("p", "", "Reads only: modes 01, 02, 03, 06, 07, 09, 0A, 21 and 22. Nothing that changes the car is sent.")), card("Replies", out));
    },
  };

  // ---------- credits ----------
  const CREDITS = [
    ["OBDb", "Sensor definitions for particular makes and models. Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0). We filtered them to the signals this app can decode and converted them to its own format; that adapted data stays available under CC BY-SA 4.0.", "github.com/OBDb · creativecommons.org/licenses/by-sa/4.0"],
    ["opendbc by comma.ai", "CAN network signal definitions, converted to this app's format. MIT License. Copyright (c) 2020, Comma.ai, Inc.", "github.com/commaai/opendbc"],
    ["dtc-database by Wal33D", "Trouble code descriptions, including maker-specific ones. MIT License. Copyright (c) 2024 Wal33D (Waleed Judah).", "github.com/Wal33D/dtc-database"],
    ["usb-serial-for-android", "USB adapter support. MIT License. Copyright (c) 2011-2013 Google Inc., Copyright (c) 2013 Mike Wakerly.", "github.com/mik3y/usb-serial-for-android"],
    ["AndroidX, Guava and Kotlin", "Android building blocks. Apache License 2.0.", "apache.org/licenses/LICENSE-2.0"],
    ["Google code scanner", "QR code scanning, part of Google Play services, under Google's terms.", "developers.google.com/terms"],
    ["NHTSA", "Recall and VIN information, from the US National Highway Traffic Safety Administration.", "nhtsa.gov"],
  ];
  views.credits = {
    title: "ℹ️ Credits",
    async render() {
      const full = el("p", "", `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`);
      full.style.whiteSpace = "pre-wrap";
      body().append(card("PinoutAI is built on other people's work",
          el("div", "car-list", ...CREDITS.map(([name, what, where]) => row(name, `${what} ${where}`)))),
        card("MIT License (applies to the MIT entries above)", full));
    },
  };

  // ---------- adapter ----------
  views.adapter = {
    title: "🔌 Adapter and startup",
    async render({ alive }) {
      const list = el("div", "car-list");
      const note = message();
      const native = window.PinoutNative;
      // Phones are paired with speakers and headsets too; show likely OBD adapters unless asked.
      const LIKELY = /obd|elm|v-?link|veepeak|konnwei|carista|icar|scan|vgate|usb/i;
      let everything = false, last = null, extras = () => {};
      const pause = (ms) => new Promise((done) => setTimeout(done, ms));
      const find = button("Find adapters", "car-btn primary", () => load(true));
      const allow = button("Allow Bluetooth", "car-btn", async () => {
        native?.setupAction?.("bluetooth");
        for (let i = 0; i < 20 && alive() && last?.needsPermission; i++) { await pause(2000); await load(false); }
      });
      const all = button("Show every Bluetooth device", "car-btn", () => { everything = !everything; all.textContent = everything ? "Show only OBD adapters" : "Show every Bluetooth device"; draw(); });
      allow.style.display = "none";
      // The list comes from the phone's OBD engine: start it if it is off.
      const fetchList = async (scan) => {
        for (let attempt = 0; attempt < 4 && alive(); attempt++) {
          try {
            const r = await bridge("/adapters" + (scan ? "?scan=1" : ""), null, scan ? 25000 : 8000);
            if (r?.ok) return r;
          } catch {}
          if (attempt === 0 && !native?.startObdBridge?.()) break;
          await pause(1200);
        }
        return null;
      };
      const usePaired = async (a) => {
        try {
          let res = await bridge("/adapter", { id: a.id }, 10000);
          for (let i = 0; res.ok && res.pairing && i < 30 && alive(); i++) {
            note.textContent = `Pairing with ${a.name}… answer the phone's question (the code is usually 1234 or 0000).`;
            await pause(2000);
            res = await bridge("/adapter", { id: a.id, wait: true }, 10000);
          }
          if (!res.ok) { note.textContent = res.error; return; }
          if (res.pairing) { note.textContent = "Pairing is taking too long. Check the adapter is powered and try again."; return; }
          note.textContent = `Using ${a.name}. Connecting…`;
          document.dispatchEvent(new CustomEvent("pai-adapter"));
          await pause(1500);
          if (alive()) await load(false);
        } catch { note.textContent = "No answer from the phone's OBD engine."; }
      };
      const draw = () => {
        if (!last) return;
        const options = [{ id: "", name: "Automatic", kind: "Picks your paired OBD adapter" },
          ...last.adapters.filter((a) => everything || a.id === last.selected || LIKELY.test(a.name))];
        list.replaceChildren(...options.map((a) => {
          const line = row(a.name, a.kind, el("span", "val", a.id === last.selected ? "✓" : a.paired === false ? "＋" : ""), "tap");
          line.onclick = () => usePaired(a);
          return line;
        }));
      };
      const load = async (scan) => {
        find.disabled = scan;
        note.textContent = scan ? "Looking for adapters… about 10 seconds." : "Loading…";
        // Without the permission Android won't start the engine at all, so ask the app first.
        let status = {};
        try { status = JSON.parse(native?.getSetupStatus?.() || "{}"); } catch {}
        const r = status.bluetooth === false ? { ok: true, needsPermission: true, adapters: [] } : await fetchList(scan);
        find.disabled = false;
        if (!alive()) return;
        if (!r) { note.textContent = "The phone's OBD engine didn't answer. Open this screen again."; return; }
        last = r;
        allow.style.display = r.needsPermission ? "" : "none";
        const found = r.adapters.some((a) => a.paired === false && LIKELY.test(a.name));
        note.textContent = r.needsPermission ? "PinoutAI needs the Bluetooth permission to find your adapter."
          : r.bluetooth === false ? "Bluetooth is off. Turn it on, then tap Find adapters."
          : !scan ? ""
          : found ? "Tap your adapter to pair and use it."
          : "No new adapter found. Check it is plugged in and the key is on. It may be listed above already.";
        draw();
        extras(r);
      };
      const auto = el("div", "car-list"), gps = el("div", "car-list"), autoNote = message();
      // Start with the car: pick what the phone connects to when you get in, usually the stereo.
      extras = (r) => {
        const pick = async (id) => {
          try {
            const res = await bridge("/trigger", { id });
            autoNote.textContent = res.ok ? "Saved." : res.error;
            load(false);
          } catch { autoNote.textContent = "No answer from the bridge."; }
        };
        const paired = [{ id: "", name: "Off" }, ...r.adapters.filter((a) => a.id.startsWith("bt:") && !LIKELY.test(a.name))];
        auto.replaceChildren(...paired.map((a) => {
          const line = row(a.name, "", el("span", "val", a.id === (r.trigger || "") ? "✓" : ""), "tap");
          line.onclick = () => pick(a.id);
          return line;
        }));
        const state = row("GPS in trip logs", r.gps ? "On" : "Off. Tap to turn on, then choose Allow all the time.", el("span", "val", r.gps ? "✓" : "›"), "tap");
        state.onclick = () => {
          if (r.gps) return;
          if (window.PinoutNative?.setupAction) window.PinoutNative.setupAction("locationAll"); else autoNote.textContent = "Open PinoutAI on the phone to turn GPS on.";
        };
        gps.replaceChildren(state);
      };
      body().append(card("Your adapter",
          el("p", "", "Plug the adapter into the car and turn the key to ON. Tap Find adapters, then tap yours."),
          find, allow, list, note), all,
        card("Start OBD when the phone connects to", auto, autoNote,
          el("p", "", "Pick your car stereo. OBD then starts and stops with the car, even with the app closed.")),
        card("Location", gps));
      await load(false);
    },
  };

  // ---------- power estimate ----------
  // Force = rolling resistance + air drag + mass × acceleration, with PinOut's constants.
  function powerFrom(samples, weightLb) {
    const kg = weightLb * 0.453592;
    let best = null;
    for (let i = 0; i < samples.length; i++) {
      // Speed over at least 1.5 s: single readings are whole km/h and too jumpy to differentiate.
      let j = i + 1;
      while (j < samples.length && samples[j].at - samples[i].at < 1500) j++;
      if (j >= samples.length) break;
      const a = samples[i], b = samples[j];
      const dt = (b.at - a.at) / 1000;
      const v = ((a.v + b.v) / 2) * 0.44704;
      const accel = ((b.v - a.v) * 0.44704) / dt;
      if (accel <= 0.2 || dt > 4) continue;
      const force = 0.015 * kg * 9.81 + 0.5 * 0.3 * 2.2 * 1.225 * v * v + kg * accel;
      const hp = (force * v) / 0.85 / 745.7;
      const rpm = (a.rpm + b.rpm) / 2;
      if (!best || hp > best.hp) best = { hp, rpm, torque: rpm ? (hp * 5252) / rpm : 0, mph: (a.v + b.v) / 2 };
    }
    return best;
  }
  C.powerFrom = powerFrom;

  views.power = {
    title: "🐎 Power estimate",
    async render({ alive, onLeave }) {
      const weight = input("Car weight with you in it (lb)");
      const weightKey = "mv_weight_lb_" + (window.mvObdVin || "car");
      weight.value = localStorage.getItem(weightKey) || "2700";
      const big = el("div", "car-timer", "—");
      const note = message("Only where it's safe and legal. Tap Start, do one full-throttle pull, then tap Stop.");
      let timer = null, samples = null, release = null;
      const restore = () => {
        clearTimeout(timer);
        if (samples) { samples = null; release?.(); }
      };
      onLeave(restore);
      const start = button("Start", "car-btn primary", async () => {
        if (samples) {
          const run = samples, result = powerFrom(run, C.num(weight.value));
          restore();
          start.textContent = "Start";
          if (!result) { note.textContent = "No hard acceleration seen. Try again."; return; }
          big.textContent = Math.round(result.hp) + " hp";
          note.textContent = `About ${Math.round(result.torque)} lb-ft at ${Math.round(result.rpm)} RPM, near ${Math.round(result.mph)} mph. A rough estimate: hills, wind and gear changes all move it.`;
          C.logEvent("power-run", `Power estimate: ${Math.round(result.hp)} hp`, [note.textContent, `Weight used: ${weight.value} lb`],
            { vin: window.mvObdVin, id: `power-${Date.now()}`, csv: ["ms,mph,rpm", ...run.map((s) => `${s.at - run[0].at},${s.v.toFixed(1)},${Math.round(s.rpm)}`)].join("\n") });
          return;
        }
        if (!(C.num(weight.value) > 500)) { note.textContent = "Enter the car's weight in pounds."; return; }
        if (!(await carStatus())) { note.textContent = C.offCar; return; }
        keep(weightKey, C.num(weight.value));
        samples = [];
        start.textContent = "Stop";
        note.textContent = "Recording…";
        release = await C.focus(["speed_mph", "rpm"]);
        const tick = async () => {
          let d = null;
          try { d = await bridge("/snapshot", null, 1500); } catch {}
          if (!alive() || !samples) return;
          const v = d?.pids?.speed_mph;
          if (typeof v === "number" && d.speed_age_ms >= 0) {
            const at = Date.now() - d.speed_age_ms;
            if (!samples.length || at - samples[samples.length - 1].at > 100) samples.push({ at, v, rpm: d.pids.rpm || 0 });
            big.textContent = Math.round(v) + " mph";
          }
          timer = setTimeout(tick, 150);
        };
        tick();
      });
      body().append(card("", big, weight, start, note));
    },
  };
})();
