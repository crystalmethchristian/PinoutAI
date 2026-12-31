/* PinoutAI phone-side tools for the in-app agent (API key mode). The car tools live in standalone.html;
   these are the rest: records, trips, recalls, time, location, calculator and web search. */
(function () {
  const N = () => window.PinoutNative;
  const webWaiters = (window.__webWaiters = window.__webWaiters || {});
  window.__webSearchDone = (id, json) => { const w = webWaiters[id]; if (w) { delete webWaiters[id]; w(json); } };
  const stored = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (_) { return []; } };
  const getJson = async (url, ms) => (await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(ms || 8000) })).json();
  const none = { type: "object", properties: {}, required: [] };
  const ENGINES = ["http://127.0.0.1:8765", "http://127.0.0.1:8766"];

  const TOOLS = [
    { name: "get_trip_history", description: "Trips recorded on this phone: distance, fuel used, top speed, highest coolant temperature, hard braking.", parameters: none,
      run: async () => {
        const all = new Map();
        for (const base of ENGINES) {
          try { for (const t of (await getJson(base + "/trips", 4000)).trips || []) all.set(t.id, t); } catch (_) {}
        }
        const trips = [...all.values()].sort((a, b) => b.start - a.start).slice(0, 8);
        return { count: trips.length, trips: trips.map((t) => ({ ...t, start: new Date(t.start).toString(), end: t.end ? new Date(t.end).toString() : undefined })) };
      } },
    { name: "get_drive_health", description: "Compare the latest recorded trip with this car's earlier trips (fuel trim, warm coolant temperature, charging voltage). Flags changes; it is not a diagnosis.", parameters: none,
      run: async () => window.PinoutHealth ? window.PinoutHealth.report((path) => getJson(ENGINES[1] + path, 8000)) : { error: "Not available" } },
    { name: "get_new_code_alert", description: "The most recent new trouble code the app noticed, with the readings saved at that moment.", parameters: none,
      run: async () => { const a = await getJson(ENGINES[1] + "/code-alert", 4000); return a.ts ? { ...a, noticed: new Date(a.ts).toString() } : { note: "No new codes noticed." }; } },
    { name: "get_fuel_log", description: "Fill-ups the driver recorded on this phone (date, gallons, odometer, price).", parameters: none,
      run: async () => { const rows = stored("mv_local_fuel").sort((a, b) => b.ts - a.ts).slice(0, 12); return { count: rows.length, fillups: rows.map((r) => ({ ...r, ts: new Date(r.ts).toISOString().slice(0, 10) })) }; } },
    { name: "get_maintenance_log", description: "Maintenance the driver recorded on this phone (item, date, odometer, cost, notes).", parameters: none,
      run: async () => { const rows = stored("mv_local_maint").sort((a, b) => b.ts - a.ts).slice(0, 20); return { count: rows.length, records: rows.map((r) => ({ ...r, ts: new Date(r.ts).toISOString().slice(0, 10) })) }; } },
    { name: "check_recalls", description: "NHTSA safety recalls for a model. These are for the model year, not proof that a recall is still open on this car.",
      parameters: { type: "object", properties: { make: { type: "string" }, model: { type: "string" }, year: { type: "integer" } }, required: ["make", "model", "year"] },
      run: async (a) => {
        const q = new URLSearchParams({ make: a.make || "", model: a.model || "", modelYear: String(a.year || "") });
        let r;
        try { r = await getJson("https://api.nhtsa.gov/recalls/recallsByVehicle?" + q, 15000); }
        catch (_) { return { error: "NHTSA did not answer with data just now. Try again later, or check nhtsa.gov/recalls." }; }
        return { count: r.Count || 0, recalls: (r.results || []).slice(0, 12).map((x) => ({ campaign: x.NHTSACampaignNumber, part: x.Component, summary: String(x.Summary || "").slice(0, 240) })) };
      } },
    { name: "get_time", description: "The current date and time on this phone.", parameters: none, run: async () => ({ now: new Date().toString() }) },
    { name: "get_location", description: "The phone's last known location.", parameters: none,
      run: async () => { try { const raw = N() && N().getLastLocation && N().getLastLocation(); return raw ? JSON.parse(raw) : { error: "No location yet. Location permission may be off." }; } catch (_) { return { error: "Location unavailable" }; } } },
    { name: "calculate", description: "Do arithmetic exactly, for example fuel economy or unit conversion.",
      parameters: { type: "object", properties: { expression: { type: "string", description: "For example (310 / 7.5) * 1.6" } }, required: ["expression"] },
      run: async (a) => {
        const e = String(a.expression || "");
        if (!/^[0-9+\-*/().%\s]+$/.test(e) || e.length > 120) return { error: "Only numbers and + - * / ( ) % are allowed" };
        try { const v = Function('"use strict"; return (' + e + ")")(); return { result: Number.isFinite(v) ? v : "not a number" }; }
        catch (_) { return { error: "Could not calculate that" }; }
      } },
  ];

  // Web search from the phone itself, for API key services that have none. Off until the driver allows it.
  function phoneWebSearch(query) {
    if (localStorage.getItem("mv_agent_web_direct") !== "1" || !(N() && N().webSearch)) {
      return Promise.resolve({ error: "Web search is off. The driver can turn it on in Settings, Privacy & security." });
    }
    return new Promise((resolve) => {
      const id = "w" + Date.now() + Math.random().toString(36).slice(2, 5);
      const tid = setTimeout(() => { delete webWaiters[id]; resolve({ error: "Web search timed out" }); }, 15000);
      webWaiters[id] = (json) => { clearTimeout(tid); try { resolve(JSON.parse(json)); } catch (_) { resolve({ error: "Bad search answer" }); } };
      N().webSearch(id, query);
    });
  }

  const openaiTools = () => TOOLS.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } }));
  async function execute(name, args) {
    const t = TOOLS.find((x) => x.name === name);
    if (!t) return { error: "Unknown tool: " + name };
    try { return await t.run(args || {}); } catch (e) { return { error: String((e && e.message) || e) }; }
  }
  window.PinoutAgent = { TOOLS, openaiTools, execute, phoneWebSearch };
})();
