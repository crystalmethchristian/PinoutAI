/* The agent that runs on the phone: the car tools and the chat loop, for people with an AI key and no
   home server. Made from the earlier on-phone page. */
(() => {
  window.PaiAgent = (config) => {
    const obdBase = () => "http://127.0.0.1:8766";
    const carUrl = async () => (window.mvPickBridge ? await window.mvPickBridge() : obdBase());
    const demoOn = false, driveLog = [], makeDemoSnapshot = () => ({});
    let lastObd = null;
    const baseUrlEl = { get value() { return config().url; } };
    const apiKeyEl = { get value() { return config().key; } };
    const SYSTEM_PROMPT = [
      "You are PinoutAI, an expert automotive OBD-II, diagnostic, and engineering assistant running locally on the driver's phone.",
      "You have direct tool access to the car's live OBD-II telemetry, DTC trouble codes, 18,677-code offline library, readiness monitors, freeze frame, and 28,000+ PinOut brand-specific UDS/Mode-22 definitions.",
      "Always call the appropriate tool before guessing car values or trouble codes. Never invent sensor numbers.",
      "Use inspect_vehicle for a full check, get_trend to see how readings change over time, decode_vin to identify the car, search_car_notes to recall earlier findings, web_search for service bulletins, known issues and specs, scan_modules for a read-only all-module fault scan (engine, transmission, ABS, body, cluster) and read_module_pids for live brand-specific values from one module. Only the tools can read the car; never claim a module was scanned unless scan_modules returned it. After you finish a diagnosis, call save_car_note with the findings so they can be recalled later.",
      "Keep replies clear, concise, practical, and easy to listen to while driving."
    ].join(" ");

    // Trouble codes with their meanings, whichever engine read them.
    async function readCodes(base) {
      const d = await fetch(base + "/dtcs").then(r => r.json());
      if (!d.details) {
        d.details = {};
        for (const code of [...(d.active || []), ...(d.pending || []), ...(d.permanent || [])].slice(0, 12)) {
          try {
            const found = await fetch(base + "/dtc-lookup?code=" + encodeURIComponent(code)).then(r => r.json());
            if (found.entries && found.entries[0]) d.details[code] = found.entries[0].description;
          } catch (_) {}
        }
      }
      return d;
    }

    const LOCAL_TOOLS = [
      {
        type: "function",
        function: {
          name: "get_live_obd",
          description: "Read live OBD-II telemetry snapshot, VIN, vehicle info, protocol, and current sensor metrics.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "read_dtcs",
          description: "Scan active and pending OBD-II diagnostic trouble codes with offline definitions.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "lookup_dtc_library",
          description: "Search the built-in offline 18,677-code OBD-II DTC library by code (e.g. P0128) or symptom keyword.",
          parameters: {
            type: "object",
            properties: { query: { type: "string" } },
            required: ["query"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "read_readiness",
          description: "Check Mode 01 PID 01 emissions readiness monitors and MIL status.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "read_freeze_frame",
          description: "Read Mode 02 freeze-frame telemetry captured when a DTC triggered.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "search_brand_signals",
          description: "Search the bundled 28,000+ PinOut manufacturer-specific UDS/Mode-22 PID library by make/brand and signal keyword (e.g. 'AC pressure', 'trans temp', 'misfire').",
          parameters: {
            type: "object",
            properties: {
              vehicle: { type: "string", description: "Vehicle make or model, e.g. Ford, Lincoln, BMW, Toyota" },
              query: { type: "string", description: "Signal keyword" },
              kind: { type: "string", enum: ["obd", "can"], description: "obd (default) = readable UDS/Mode-22 PIDs; can = passive CAN broadcast frame definitions (frame id + bit layout, reference only)" }
            },
            required: ["query"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "query_uds_pid",
          description: "Send a read-only OBD/UDS command (e.g. 221E1C) with optional CAN header and formula evaluation via the local OBD bridge.",
          parameters: {
            type: "object",
            properties: {
              cmd: { type: "string", description: "Hex OBD/UDS command, e.g. 221E1C" },
              header: { type: "string", description: "Optional CAN header, e.g. 7E0" },
              formula: { type: "string", description: "Optional PinOut formula expression" },
              unit: { type: "string" }
            },
            required: ["cmd"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "decode_vin",
          description: "Decode a 17-character VIN into year/make/model/engine (NHTSA, offline fallback) and list which PinOut vehicle signal sets match it. Omit vin to use the connected car's VIN.",
          parameters: { type: "object", properties: { vin: { type: "string" } } }
        }
      },
      {
        type: "function",
        function: {
          name: "get_trend",
          description: "Trend of the live readings over the last N minutes from the phone's recorded history: first/last/min/max/average and slope per sensor, plus downsampled points for chosen sensors. Use it to spot drift, intermittent faults, and warm-up behaviour.",
          parameters: {
            type: "object",
            properties: {
              minutes: { type: "number", description: "Look-back window, default 5, max 120" },
              pids: { type: "array", items: { type: "string" }, description: "Optional sensor names to include points for, e.g. rpm, coolant_f, stft_b1_pct" }
            }
          }
        }
      },
      {
        type: "function",
        function: {
          name: "inspect_vehicle",
          description: "Full health inspection in one call: live data, active and pending codes with definitions, readiness monitors, freeze frame, VIN decode, 5-minute trend and any saved notes for this car. Use for 'check my car' / pre-purchase style requests.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "web_search",
          description: "Search the web (technical service bulletins, forums, known issues, part numbers, torque specs). Returns title, url and snippet for the top results.",
          parameters: { type: "object", properties: { query: { type: "string" }, count: { type: "number", description: "1-8, default 5" } }, required: ["query"] }
        }
      },
      {
        type: "function",
        function: {
          name: "scan_modules",
          description: "Deep scan: read-only probe of the car's control modules (engine, transmission, ABS, body, cluster, etc.) for stored fault codes and identification, like a dealer-style all-module scan. Uses the car's VIN to pick the right module addresses. Takes up to a minute. Never clears or changes anything.",
          parameters: { type: "object", properties: { vehicle: { type: "string", description: "Optional signal-set name such as Ford-F-150; default is auto from the VIN" } } }
        }
      },
      {
        type: "function",
        function: {
          name: "read_module_pids",
          description: "Read live brand-specific values from ONE module (e.g. hdr 7E0 rax 7E8 for the engine computer, 760/768 ABS, 726/72E body) using the bundled PinOut definitions. Use after scan_modules or when asked about a specific system (tire pressures, transmission temp, fuel trims, etc.). Read-only.",
          parameters: {
            type: "object",
            properties: {
              hdr: { type: "string", description: "Request CAN id, e.g. 7E0, or 18DA10F1 on 29-bit cars" },
              rax: { type: "string", description: "Response CAN id, e.g. 7E8" },
              vehicle: { type: "string", description: "Signal-set name, e.g. Ford-F-150" },
              query: { type: "string", description: "Optional keyword filter, e.g. 'temp' or 'tire'" },
              limit: { type: "number", description: "Max signals to read, default 15, max 30" }
            },
            required: ["hdr", "rax"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "save_car_note",
          description: "Save a durable note about this car on the phone (findings, repairs, readings, what was ruled out). Do this after finishing a diagnosis so it can be recalled later.",
          parameters: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
              category: { type: "string", description: "diagnostic, repair, maintenance, or general" }
            },
            required: ["title", "content"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "search_car_notes",
          description: "Search the notes previously saved on this phone (all cars, or filter by vehicle text).",
          parameters: {
            type: "object",
            properties: { query: { type: "string" }, vehicle: { type: "string" } },
            required: ["query"]
          }
        }
      }
    ];

    LOCAL_TOOLS.push(...PinoutAgent.openaiTools());

    // ---------- On-phone helpers for the extended tools ----------
    const MAKE_ALIASES = {
      chevrolet: ["chevrolet","chevy","gm"], gmc: ["gmc","chevrolet","gm"], cadillac: ["cadillac","gm"], buick: ["buick","gm"],
      ford: ["ford","lincoln"], lincoln: ["lincoln","ford"], ram: ["ram","dodge","chrysler","jeep"], dodge: ["dodge","chrysler","ram","jeep"],
      chrysler: ["chrysler","dodge","jeep"], jeep: ["jeep","dodge","chrysler"], lexus: ["lexus","toyota"], acura: ["acura","honda"],
      infiniti: ["infiniti","nissan"], genesis: ["genesis","hyundai","kia"], kia: ["kia","hyundai"], hyundai: ["hyundai","kia"],
      volkswagen: ["volkswagen","vw","audi"], audi: ["audi","volkswagen"], mini: ["mini","bmw"]
    };
    function matchSignalsets(vehicles, make, model) {
      const mk = (make || "").trim().toLowerCase(), md = (model || "").trim().toLowerCase();
      if (!mk) return [];
      const mdTokens = (md.match(/[a-z0-9]+/g) || []).filter(t => t.length > 1);
      if (mk === "bmw") {
        const m = md.replace(/ /g, "").match(/^([1-8])\d{2}[a-z]*$/);
        if (m) mdTokens.push(m[1] + "-series"); else if (md.startsWith("m") && /\d/.test(md[1] || "")) mdTokens.push(md[1] + "-series");
      }
      if (mk === "ford" && /\bf[- ]?(250|350|450|550)\b/.test(md)) mdTokens.push("f-150");
      if ((mk === "chevrolet" || mk === "gmc") && /\b(2500|3500)\b/.test(md)) mdTokens.push("1500");
      const aliases = MAKE_ALIASES[mk] || [mk];
      const exact = [], base = [], makeOnly = [], family = [];
      for (const v of vehicles) {
        const vl = v.toLowerCase();
        if (vl === mk) base.push(v);
        else if (vl.includes(mk)) { (mdTokens.length && mdTokens.some(t => vl.includes(t)) ? exact : makeOnly).push(v); }
        else if (aliases.some(a => a !== mk && vl.includes(a))) family.push(v);
      }
      return [...exact, ...base, ...makeOnly, ...family].slice(0, 30);
    }
    async function toolDecodeVin(args) {
      const b = obdBase();
      let vin = ((args && args.vin) || (lastObd && lastObd.vin) || "").trim();
      if (!vin) { try { vin = ((await fetch((await carUrl()) + "/snapshot").then(r => r.json())).vin || "").trim(); } catch (_) {} }
      if (!vin) return { error: "No VIN given and the car has not reported one yet. Connect the adapter first or pass a VIN." };
      const info = await fetch(`${b}/vin-decode?vin=${encodeURIComponent(vin)}`).then(r => r.json());
      if (info.make) {
        try {
          const v = await fetch(`${b}/vehicles`).then(r => r.json());
          info.matched_signalsets = matchSignalsets(v.vehicles || [], info.make, info.model || "");
        } catch (_) {}
      }
      return info;
    }
    async function toolGetTrend(args) {
      const mins = Math.max(1, Math.min(120, Number(args && args.minutes) || 5));
      let pts = [];
      if (demoOn) {
        pts = driveLog.map(r => ({ ts: Date.parse(r.ts), rpm: r.rpm, speed_mph: r.mph, coolant_f: r.coolant_f, voltage_v: r.battery_v, load_pct: r.load_pct, throttle_pct: r.throttle_pct }));
      } else {
        const d = await fetch((await carUrl()) + "/series").then(r => r.json());
        pts = d.points || [];
      }
      const cutoff = Date.now() - mins * 60000;
      pts = pts.filter(p => (p.ts || 0) >= cutoff);
      if (!pts.length) return { ok: false, error: "No recorded readings in that window. Connect the adapter (or Demo) and let it run." };
      const keys = new Set();
      pts.forEach(p => Object.keys(p).forEach(k => { if (k !== "ts" && typeof p[k] === "number") keys.add(k); }));
      const stats = {};
      for (const k of keys) {
        const v = pts.filter(p => typeof p[k] === "number").map(p => ({ t: p.ts, x: p[k] }));
        if (!v.length) continue;
        const xs = v.map(o => o.x), n = xs.length;
        const sum = xs.reduce((a, c) => a + c, 0);
        const dtMin = Math.max((v[n - 1].t - v[0].t) / 60000, 1e-6);
        stats[k] = { first: v[0].x, last: v[n - 1].x, min: Math.min(...xs), max: Math.max(...xs), avg: +(sum / n).toFixed(2), change_per_min: +((v[n - 1].x - v[0].x) / dtMin).toFixed(3), samples: n };
      }
      const out = { ok: true, window_min: mins, samples: pts.length, span_s: Math.round((pts[pts.length - 1].ts - pts[0].ts) / 1000), stats };
      const want = (args && Array.isArray(args.pids)) ? args.pids : [];
      if (want.length) {
        const step = Math.max(1, Math.floor(pts.length / 30));
        out.points = pts.filter((_, i) => i % step === 0).map(p => { const o = { t: new Date(p.ts).toISOString() }; want.forEach(k => { if (k in p) o[k] = p[k]; }); return o; });
      }
      return out;
    }
    async function toolWebSearch(args) {
      const base = baseUrlEl.value.trim().replace(/\/+$/, "");
      if (!/\/v1$/.test(base) || /openai\.com|openrouter|googleapis|groq\.com|127\.0\.0\.1|localhost/.test(base)) return await PinoutAgent.phoneWebSearch(String((args && args.query) || "").trim());
      const q = String((args && args.query) || "").trim();
      if (!q) return { ok: false, error: "query is required" };
      const n = Math.max(1, Math.min(8, Number(args && args.count) || 5));
      try {
        const r = await fetch(`${base.replace(/\/v1$/, "")}/extras/search?q=${encodeURIComponent(q)}&n=${n}`, { headers: { Authorization: "Bearer " + apiKeyEl.value.trim() } });
        const d = await r.json();
        if (!r.ok) return { ok: false, error: (d.error && d.error.message) || ("HTTP " + r.status) };
        return { ok: true, query: q, results: d.results || [] };
      } catch (e) { return { ok: false, error: "Search request failed: " + e.message }; }
    }
    const MODULE_LABELS = { "7E0": "Engine control (PCM)", "7E1": "Transmission control (TCM)", "720": "Instrument cluster", "726": "Body control (BCM)", "760": "ABS / brakes", "7E2": "Module 7E2", "7E4": "Module 7E4" };
    const DEFAULT_MODULES = [["7E0","7E8"],["7E1","7E9"],["7E2","7EA"],["7E4","7EC"],["720","728"],["726","72E"],["760","768"]];
    const LONG_MODULES = ["10", "18", "28", "60"].map((a) => ["18DA" + a + "F1", "18DAF1" + a]);
    async function toolScanModules(args) {
      if (demoOn) return { ok: false, error: "Deep scan needs the real car and adapter; it is not simulated in Demo mode." };
      const b = obdBase();
      const mods = new Map();
      let sets = [];
      if (args && args.vehicle) sets = [args.vehicle];
      else { try { const v = await toolDecodeVin({}); sets = (v.matched_signalsets || []).slice(0, 3); } catch (_) {} }
      for (const set of sets) {
        try {
          const d = await fetch(`${b}/modules?vehicle=${encodeURIComponent(set)}`).then(r => r.json());
          for (const m of d.modules || []) if (/^([0-9A-F]{3}|18DA[0-9A-F]{4})$/i.test(m.hdr) && !mods.has(m.hdr)) mods.set(m.hdr, { hdr: m.hdr, rax: m.rax, categories: m.categories || [] });
        } catch (_) {}
      }
      // A car talks either 11-bit or 29-bit addresses; ask only the kind this one speaks.
      let protocol = "";
      try { protocol = (await fetch((await carUrl()) + "/status").then(r => r.json())).protocol || ""; } catch (_) {}
      const long = /29/.test(protocol);
      for (const h of [...mods.keys()]) if ((h.length > 3) !== long) mods.delete(h);
      for (const [h, r] of long ? LONG_MODULES : DEFAULT_MODULES) if (!mods.has(h)) mods.set(h, { hdr: h, rax: r, categories: [] });
      const list = [...mods.values()].slice(0, 16);
      const found = [], silent = [];
      for (const m of list) {
        try {
          const r = await fetch(`${await carUrl()}/module-scan?hdr=${m.hdr}&rax=${m.rax}`).then(x => x.json());
          if (r.ok === false) { silent.push(`${m.hdr}: ${r.error || "error"}`); if (/not connected/i.test(r.error || "")) break; continue; }
          if (!r.responded) { silent.push(m.hdr); continue; }
          found.push({ module: MODULE_LABELS[m.hdr] || ("Module " + m.hdr), hdr: m.hdr, rax: m.rax, covers: (m.categories || []).slice(0, 4), dtcs: r.dtcs || [], dtc_note: r.dtc_note, ident: r.ident });
        } catch (e) { silent.push(`${m.hdr}: ${e.message}`); }
      }
      const faults = found.reduce((a, m) => a + (m.dtcs ? m.dtcs.length : 0), 0);
      return { ok: true, modules_responded: found.length, modules_silent: silent, total_stored_faults: faults, modules: found,
               note: "Module addresses come from the PinOut library for this vehicle; silent modules are absent on this car or do not answer standard requests." };
    }
    async function toolReadModulePids(args) {
      if (demoOn) return { ok: false, error: "Module reads need the real car and adapter; not simulated in Demo mode." };
      const b = obdBase();
      const hdr = String(args.hdr || "").toUpperCase(), rax = String(args.rax || "").toUpperCase();
      const id = /^([0-9A-F]{3}|18DA[0-9A-F]{4})$/;
      if (!id.test(hdr) || !id.test(rax)) return { ok: false, error: "hdr and rax must be CAN ids: 3 hex digits, or 8 starting 18DA" };
      const lim = Math.max(1, Math.min(30, Number(args.limit) || 15));
      let veh = args.vehicle || "";
      if (!veh) { try { const v = await toolDecodeVin({}); veh = (v.matched_signalsets || [])[0] || ""; } catch (_) {} }
      const q = `${b}/brand-signals?hdr=${hdr}&vehicle=${encodeURIComponent(veh)}&q=${encodeURIComponent(args.query || "")}&kind=obd`;
      const sigs = ((await fetch(q).then(r => r.json())).signals || []).filter(s => s.cmd).slice(0, lim);
      if (!sigs.length) return { ok: false, error: `No PinOut signals found for ${veh || "this vehicle"} on module ${hdr}.` };
      const rows = [];
      for (const sg of sigs) {
        const qp = new URLSearchParams({ cmd: sg.cmd, hdr, rax: sg.rax || rax });
        if (sg.eax) qp.set("cea", sg.eax);
        if (sg.formula) qp.set("formula", sg.formula);
        if (sg.unit) qp.set("unit", sg.unit);
        try {
          const r = await fetch(`${await carUrl()}/query?${qp}`).then(x => x.json());
          rows.push(r.value !== undefined ? { name: sg.name, value: r.value, unit: sg.unit || "" } : { name: sg.name, no_value: true, bytes: r.bytes });
        } catch (e) { rows.push({ name: sg.name, error: e.message }); }
      }
      return { ok: true, vehicle: veh, module: MODULE_LABELS[hdr] || hdr, hdr, rax, read: rows.length, values: rows };
    }
    const NOTES_KEY = "car_notes_v1";
    function loadNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]"); } catch (_) { return []; } }
    function toolSaveNote(args) {
      const notes = loadNotes();
      const veh = (lastObd && (lastObd.vehicle_label || lastObd.vehicle)) || "Unknown vehicle";
      const note = {
        id: Date.now(), ts: new Date().toISOString(), vehicle: veh, vin: (lastObd && lastObd.vin) || "",
        category: String(args.category || "general").slice(0, 24), title: String(args.title || "").slice(0, 160), content: String(args.content || "").slice(0, 4000)
      };
      if (!note.title || !note.content) return { ok: false, error: "title and content are required" };
      notes.push(note);
      while (notes.length > 200) notes.shift();
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      return { ok: true, saved: note.title, vehicle: veh, total_notes: notes.length };
    }
    function toolSearchNotes(args) {
      const terms = String((args && args.query) || "").toLowerCase().match(/[a-z0-9]+/g) || [];
      const vf = String((args && args.vehicle) || "").toLowerCase();
      const scored = loadNotes().filter(n => !vf || (n.vehicle + " " + n.vin).toLowerCase().includes(vf)).map(n => {
        const hay = (n.title + " " + n.content + " " + n.vehicle + " " + n.category).toLowerCase();
        return { n, score: terms.reduce((a, t) => a + (hay.includes(t) ? 1 : 0), 0) };
      }).filter(o => o.score > 0 || !terms.length).sort((a, b) => b.score - a.score || b.n.id - a.n.id).slice(0, 5);
      return { ok: true, count: scored.length, notes: scored.map(o => ({ vehicle: o.n.vehicle, category: o.n.category, title: o.n.title, saved: o.n.ts, content: o.n.content.slice(0, 600) })) };
    }
    async function toolInspect() {
      const safe = (p) => p.catch(e => ({ error: String(e && e.message || e) }));
      const [live, dtcs, ready, freeze, vin, trend] = await Promise.all([
        safe(executeLocalTool("get_live_obd", {})), safe(executeLocalTool("read_dtcs", {})), safe(executeLocalTool("read_readiness", {})),
        safe(executeLocalTool("read_freeze_frame", {})), safe(toolDecodeVin({})), safe(toolGetTrend({ minutes: 5 }))
      ]);
      const veh = (live && (live.vehicle_label || live.vehicle)) || "";
      return { live, dtcs, readiness: ready, freeze_frame: freeze, vin_decode: vin, trend_5min: trend, saved_notes: toolSearchNotes({ query: veh || "", vehicle: veh }) };
    }


    async function executeLocalTool(name, args) {
      if (name === "scan_modules") return await toolScanModules(args || {});
      if (name === "read_module_pids") return await toolReadModulePids(args || {});
      if (name === "web_search") return await toolWebSearch(args || {});
      if (name === "decode_vin") return await toolDecodeVin(args || {});
      if (name === "get_trend") return await toolGetTrend(args || {});
      if (name === "save_car_note") return toolSaveNote(args || {});
      if (name === "search_car_notes") return toolSearchNotes(args || {});
      if (name === "inspect_vehicle") return await toolInspect();
      if (demoOn) {
        if (name === "get_live_obd") return makeDemoSnapshot();
        if (name === "read_dtcs") return { active: ["P0128"], pending: [], details: { P0128: "Coolant Thermostat (Coolant Temperature Below Thermostat Regulating Temperature)" } };
        if (name === "read_readiness") return { supported: true, mil_on: true, ready: ["Misfire", "Fuel", "Components", "Catalyst", "O2 Sensor"], incomplete: [] };
        if (name === "read_freeze_frame") return { supported: true, dtc: "P0128", coolant_f: 158.0, rpm: 1920, speed_mph: 54 };
      }
      const b = obdBase();
      const car = await carUrl();
      if (name === "get_live_obd") return await fetch(car + "/snapshot").then(r => r.json());
      if (name === "read_dtcs") return await readCodes(car);
      if (name === "lookup_dtc_library") return await fetch(b + "/dtc-search?q=" + encodeURIComponent(args.query || "")).then(r => r.json());
      if (name === "read_readiness") return await fetch(car + "/readiness").then(r => r.json());
      if (name === "read_freeze_frame") return await fetch(car + "/freezeframe").then(r => r.json());
      if (name === "search_brand_signals") {
        const u = `${b}/brand-signals?vehicle=${encodeURIComponent(args.vehicle || "")}&q=${encodeURIComponent(args.query || "")}&kind=${encodeURIComponent(args.kind || "obd")}`;
        return await fetch(u).then(r => r.json());
      }
      if (name === "query_uds_pid") {
        const qp = new URLSearchParams();
        if (args.cmd) qp.set("cmd", args.cmd);
        if (args.header || args.hdr) qp.set("hdr", args.header || args.hdr);
        if (args.rax) qp.set("rax", args.rax);
        if (args.formula) qp.set("formula", args.formula);
        if (args.unit) qp.set("unit", args.unit);
        return await fetch(`${car}/query?${qp.toString()}`).then(r => r.json());
      }
      return await PinoutAgent.execute(name, args);
    }

    // Reads a chat reply as it arrives. Services that do not stream answer in one piece; both work.
    async function chatOnce(url, headers, payload, onText, signal) {
      const r = await fetch(url, { method: "POST", headers, signal, body: JSON.stringify({ ...payload, stream: true }) });
      if (!(r.headers.get("content-type") || "").includes("event-stream")) {
        const j = await r.json();
        if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
        const c = j.choices && j.choices[0];
        return { message: c && c.message, finish: c && c.finish_reason, usage: j.usage };
      }
      const message = { content: "", tool_calls: [] };
      let finish = "", usage = null, buf = "";
      const take = (line) => {
        if (!line.startsWith("data:")) return;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") return;
        let j; try { j = JSON.parse(data); } catch (_) { return; }
        if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
        if (j.usage) usage = j.usage;
        const c = j.choices && j.choices[0];
        if (!c) return;
        if (c.finish_reason) finish = c.finish_reason;
        const delta = c.delta || {};
        if (delta.content) { message.content += delta.content; onText(message.content); }
        for (const [n, t] of (delta.tool_calls || []).entries()) {
          const at = t.index ?? (t.id ? message.tool_calls.length : n);
          const call = (message.tool_calls[at] ||= { id: "", type: "function", function: { name: "", arguments: "" } });
          if (t.id) call.id = t.id;
          if (t.function?.name && !call.function.name) call.function.name = t.function.name;
          if (t.function?.arguments) call.function.arguments += t.function.arguments;
        }
      };
      const reader = r.body.getReader(), decode = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decode.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop();
        lines.forEach(take);
      }
      take(buf);
      message.tool_calls = message.tool_calls.filter(Boolean).map((c, i) => ({ ...c, id: c.id || "call_" + i }));
      return { message, finish, usage };
    }


    // One question. history holds the earlier turns and gains this one only if it succeeds.
    async function ask(history, text, { onText, onTool, signal }) {
      try { lastObd = await fetch((await carUrl()) + "/snapshot", { signal: AbortSignal.timeout(2500) }).then((r) => r.json()); } catch (_) { lastObd = null; }
      const ctx = lastObd && lastObd.connected
        ? `\n[Live OBD context: vehicle=${lastObd.vehicle_label || lastObd.vehicle || "unknown"}, metrics=${JSON.stringify(lastObd.pids || lastObd.metrics || {})}]` : "";
      const turn = [{ role: "user", content: text + ctx }];
      const recent = () => {
        const all = [...history, ...turn];
        const asked = all.map((m, i) => (m.role === "user" ? i : -1)).filter((i) => i >= 0);
        const from = asked.find((i) => all.length - i <= 18) ?? asked[asked.length - 1];
        return [{ role: "system", content: SYSTEM_PROMPT }, ...all.slice(from)];
      };
      const url = config().url.replace(/\/+$/, "") + "/chat/completions";
      const headers = { "Content-Type": "application/json" };
      if (config().key) headers.Authorization = "Bearer " + config().key;
      let used = 0, reply = "";
      for (let round = 0; round < 8; round++) {
        const payload = { model: config().model, messages: recent(), max_tokens: 2000 };
        if (round < 7) { payload.tools = LOCAL_TOOLS; payload.tool_choice = "auto"; }
        const got = await chatOnce(url, headers, payload, onText, signal);
        const message = got.message;
        if (!message) throw new Error("Empty model response");
        const calls = message.tool_calls || [];
        if (!calls.length) {
          reply = (message.content || "").trim() || "(no reply)";
          if (got.finish === "length") reply += "\n… (cut off: ask me to continue)";
          turn.push({ role: "assistant", content: reply });
          break;
        }
        turn.push({ role: "assistant", content: message.content || "", tool_calls: calls });
        for (const call of calls) {
          if (signal?.aborted) throw new DOMException("Stopped", "AbortError");
          const name = call.function?.name || "";
          let args = {};
          try { args = JSON.parse(call.function?.arguments || "{}"); } catch (_) {}
          used++;
          onTool(name, args);
          let result;
          try { result = await executeLocalTool(name, args); } catch (e) { result = { error: e.message }; }
          turn.push({ role: "tool", tool_call_id: call.id, name, content: JSON.stringify(result).slice(0, 4500) });
        }
      }
      history.push(...turn);
      return { reply, used };
    }
    return { ask };
  };
})();
