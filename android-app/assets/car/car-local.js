if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
// Standalone mode has no home server: the Car menu keeps its records on the phone and
// talks to whichever OBD engine is running (the app's own, or the OBD bridge).
// Loaded only by the bundled standalone page, before car.js.
(() => {
  // Only where there is no home server: the old on-phone page, or this screen at the app's own address.
  if (location.protocol !== "file:" && location.host !== "app.pinoutai.invalid") return;
  const CORE = "http://127.0.0.1:8766", BRIDGE = "http://127.0.0.1:8765";
  const get = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
  const put = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const native = () => window.PinoutNative;
  const json = async (url, ms = 2000) => (await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(ms) })).json();
  const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

  // One engine reads the car; CORE passes requests to it and carries the clear-codes token.
  window.mvPickBridge = async () => {
    window.mvClearWord = "YES";
    window.mvClearToken = native()?.obdClearToken?.() || "";
    return CORE;
  };

  // ---------- fuel ----------
  function fuel(vin) {
    const rows = get("mv_local_fuel");
    vin = vin || rows.reduce((a, r) => (!a || r.ts > a.ts ? r : a), null)?.vin || "";
    const mine = rows.filter((r) => r.vin === vin).sort((a, b) => a.ts - b.ts);
    const good = [], priced = [];
    const out = mine.map((r, i) => {
      const row = { ...r, mpg: null, suspect: false };
      if (i) {
        const miles = r.odometer - mine[i - 1].odometer;
        row.mpg = round(miles / r.gallons, 1);
        row.suspect = !(row.mpg >= 10 && row.mpg <= 60);
        if (!row.suspect) {
          good.push([miles, r.gallons]);
          if (r.price) priced.push([miles, r.gallons * r.price]);
        }
      }
      return row;
    }).reverse();
    const average = (pairs) => (pairs.length ? round(pairs.reduce((a, p) => a + p[0], 0) / pairs.reduce((a, p) => a + p[1], 0), 1) : null);
    return {
      ok: true, vin, rows: out,
      last_mpg: out.find((r) => r.mpg !== null && !r.suspect)?.mpg ?? null,
      avg10_mpg: average(good.slice(-10)), avg_all_mpg: average(good),
      odometer: mine.length ? Math.max(...mine.map((r) => r.odometer)) : null,
      last_price: out.find((r) => r.price)?.price ?? null,
      cost_per_mile: priced.length ? round(priced.reduce((a, p) => a + p[1], 0) / priced.reduce((a, p) => a + p[0], 0), 3) : null,
    };
  }

  // ---------- maintenance ----------
  function maintenance(vin) {
    const mine = get("mv_local_maint").filter((r) => r.vin === vin).sort((a, b) => b.ts - a.ts);
    const odometer = Math.max(fuel(vin).odometer || 0, ...mine.map((r) => r.odometer || 0));
    const seen = new Set(), due = [];
    for (const r of mine) {
      const key = r.item.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const miles = r.every_miles && r.odometer ? Math.round(r.odometer + r.every_miles - odometer) : null;
      const days = r.every_months ? Math.round((r.ts + r.every_months * 30.44 * 86400000 - Date.now()) / 86400000) : null;
      if (miles === null && days === null) continue;
      const over = (miles !== null && miles <= 0) || (days !== null && days <= 0);
      const soon = (miles !== null && miles <= 500) || (days !== null && days <= 30);
      due.push({ item: r.item, miles_left: miles, days_left: days, status: over ? "overdue" : soon ? "soon" : "ok" });
    }
    const rank = { overdue: 0, soon: 1, ok: 2 };
    due.sort((a, b) => rank[a.status] - rank[b.status] || a.item.localeCompare(b.item));
    return { ok: true, vin, odometer: odometer || null, due, rows: mine };
  }

  function add(key, entry) {
    const rows = get(key);
    if (!rows.some((r) => r.id === entry.id)) put(key, [...rows, entry]);
    return { ok: true, id: entry.id };
  }
  const remove = (key, id) => { put(key, get(key).filter((r) => r.id !== id)); return { ok: true }; };
  const fileLog = (name, lines) => {
    const safe = String(name).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
    return { ok: !!native()?.logAppend?.(safe, lines.join("\n") + "\n") };
  };
  const csv = (head, rows) => [head, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`).join(",")).join("\n");

  window.mvLocalServer = async (path, body, method) => {
    const url = new URL(path, "http://local/");
    const [kind, id] = [url.pathname.slice(1).split("/")[0], decodeURIComponent(url.pathname.slice(1).split("/").slice(1).join("/"))];
    const arg = (k) => url.searchParams.get(k) || "";
    const when = (ms) => new Date(ms).toISOString().slice(0, 10);

    if (kind === "fillups") {
      if (method === "DELETE") return remove("mv_local_fuel", id);
      if (!body) return fuel(arg("vin"));
      const vin = body.vin || fuel("").vin;
      const before = fuel(vin).odometer;
      if (!body.force && before && (body.odometer <= before || body.odometer - before > 1200)) {
        return { ok: false, confirm: true, error: `Your last reading was ${Math.round(before).toLocaleString()} miles.` };
      }
      return add("mv_local_fuel", { id: body.id, vin, ts: body.ts || Date.now(), gallons: body.gallons, odometer: body.odometer, price: body.price ?? null });
    }
    if (kind === "maintenance") {
      if (method === "DELETE") return remove("mv_local_maint", id);
      if (!body) return maintenance(arg("vin") || fuel("").vin);
      return add("mv_local_maint", { ts: Date.now(), notes: "", ...body, vin: body.vin || fuel("").vin });
    }
    if (kind === "sensors") {
      if (method === "DELETE") return remove("mv_local_sensors", id);
      if (!body) return { ok: true, sensors: get("mv_local_sensors") };
      if (!body.name || !body.formula || !/^(01|21|22)[0-9A-F]{2,8}$/.test(body.cmd)) return { ok: false, error: "A sensor needs a name, a formula and a read request (01, 21 or 22)." };
      put("mv_local_sensors", [...get("mv_local_sensors").filter((r) => r.id !== body.id), body]);
      return { ok: true, id: body.id };
    }
    if (kind === "drive-logs") {
      // Records wait as files on the phone; the server page files them in Car Drives later.
      if (!body) return { ok: true, known: get("mv_local_filed") };
      if (id === "trip") {
        const t = body.trip;
        const done = fileLog("trip_" + t.id, [JSON.stringify({ type: "trip", ...t }), ...String(body.csv || "").trim().split("\n")]);
        if (done.ok) put("mv_local_filed", [...get("mv_local_filed"), t.id].slice(-500));
        return done;
      }
      return fileLog(body.id, [JSON.stringify({ type: body.kind, title: body.title, ts: body.ts, vin: body.vin }), ...(body.lines || []), ...(body.csv ? body.csv.split("\n") : [])]);
    }
    if (kind === "pinout-trips") return { ok: true, trips: [] };
    if (kind === "jobs") {
      if (method === "DELETE") return remove("mv_local_jobs", id);
      if (!body) return { ok: true, jobs: get("mv_local_jobs").sort((a, b) => b.updated - a.updated) };
      const old = get("mv_local_jobs").find((j) => j.id === body.id) || { id: body.id, created: Date.now(), tests: [] };
      const job = { ...old, ...body, updated: Date.now() };
      if (!job.customer && !job.vehicle) return { ok: false, error: "Give the job a customer or a vehicle" };
      put("mv_local_jobs", [...get("mv_local_jobs").filter((j) => j.id !== job.id), job]);
      return { ok: true, id: job.id, job };
    }
    if (kind === "report") return { ok: true };
    if (kind === "code-history") {
      const all = (() => { try { return JSON.parse(localStorage.getItem("mv_local_history")) || {}; } catch { return {}; } })();
      const vin = (body ? body.vin : arg("vin")) || "unknown";
      const car = all[vin] || { codes: {}, cleared: [] };
      car.events ||= [];
      if (!body) return { ok: true, ...car };
      if (body.kind === "capture") return { ok: true };
      const now = Date.now(), today = when(now);
      for (const code of body.codes || []) {
        const e = car.codes[code] || { first: now, last: now, times: 0, day: "" };
        if (!body.cleared && e.day !== today) { e.times++; e.day = today; }
        e.last = now;
        car.codes[code] = e;
      }
      if (body.cleared) {
        car.cleared = [...car.cleared, { ts: now, codes: body.codes || [] }].slice(-50);
        car.events = [{ ts: now, kind: "cleared", verdicts: Object.fromEntries((body.codes || []).map((c) => [c, "waiting"])) }, ...car.events].slice(0, 50);
      } else {
        // Same rule as the home server: back again is live; still absent a day later is a ghost.
        const last = car.events[0];
        for (const [code, verdict] of Object.entries(last?.verdicts || {})) {
          if (verdict !== "waiting") continue;
          if ((body.codes || []).includes(code)) last.verdicts[code] = "live";
          else if (now - last.ts >= 86400000) last.verdicts[code] = "ghost";
        }
      }
      localStorage.setItem("mv_local_history", JSON.stringify({ ...all, [vin]: car }));
      return { ok: true };
    }
    if (kind === "recalls") {
      const vin = arg("vin") || (await json(`${CORE}/snapshot`, 4000).catch(() => ({}))).vin || "";
      if (vin.length !== 17) return { ok: false, error: "Connect to the car once first, so its year, make and model are known." };
      const info = await json(`${CORE}/vin-decode?vin=${encodeURIComponent(vin)}`, 12000);
      if (!info.make || !info.model || !info.year) return { ok: false, error: "The car's year, make and model aren't known. Try again with a signal." };
      const q = new URLSearchParams({ make: info.make, model: info.model, modelYear: info.year });
      let r, c;
      try {
        r = (await json(`https://api.nhtsa.gov/recalls/recallsByVehicle?${q}`, 15000)).results || [];
        c = (await json(`https://api.nhtsa.gov/complaints/complaintsByVehicle?${q}`, 20000)).results || [];
      } catch { return { ok: false, error: "Couldn't reach NHTSA. Try again with a signal." }; }
      const groups = {};
      for (const item of c) for (const part of String(item.components || "OTHER").split(",")) (groups[part.trim()] ||= []).push(String(item.summary || ""));
      return {
        ok: true, car: `${info.year} ${info.make} ${info.model}`,
        recalls: r.map((x) => ({ campaign: x.NHTSACampaignNumber, part: x.Component, summary: x.Summary, risk: x.Consequence, remedy: x.Remedy, date: x.ReportReceivedDate })),
        complaints: Object.entries(groups).sort((a, b) => b[1].length - a[1].length).slice(0, 12)
          .map(([part, texts]) => ({ part, count: texts.length, example: texts.reduce((a, t) => (t.length > a.length ? t : a), "").slice(0, 600) })),
        complaint_total: c.length,
      };
    }
    if (kind === "vehicle-info") return { ok: false, error: "Vehicle details need the home server." };
    if (kind === "modules") return { ok: true, modules: [] };
    if (kind === "can") return { ok: false, files: [], messages: [] };
    if (kind === "brand-signals") return json(`${CORE}/brand-signals?vehicle=${encodeURIComponent(arg("vehicle"))}&q=${encodeURIComponent(arg("q"))}`, 6000);
    if (kind === "dtc-library") {
      const found = await json(`${CORE}/dtc-lookup?code=${encodeURIComponent(arg("q"))}`, 5000);
      return { ok: true, items: (found.entries || []).map((e) => ({ code: found.code, description: e.description, possible_causes: e.causes })) };
    }
    if (kind === "export-records") {
      const f = fuel(body.vin || ""), m = maintenance(f.vin);
      const parts = [], files = [];
      const section = (name, head, rows) => { if (rows.length) { parts.push(`# ${name}\n${csv(head, rows)}`); files.push(name); } };
      section("fuel", ["date", "odometer_mi", "gallons", "mpg", "price_per_gal"], f.rows.map((r) => [when(r.ts), r.odometer, r.gallons, r.mpg, r.price]));
      section("maintenance", ["date", "item", "odometer_mi", "cost", "notes"], m.rows.map((r) => [when(r.ts), r.item, r.odometer, r.cost, r.notes]));
      section("trips", ["start", "miles", "gallons", "top_mph"], (body.trips || []).filter((t) => !t.deleted).map((t) => [when(t.start), round(t.miles, 2), round(t.gallons, 3), Math.round(t.max_mph)]));
      if (parts.length) native()?.shareText?.("PinoutAI car records", parts.join("\n\n"));
      return { ok: true, folder: "the share sheet", files };
    }
    throw new Error("Needs the home server");
  };
})();
