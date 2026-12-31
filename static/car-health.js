/* Drive health: compares the latest trip with this car's own earlier trips.
   Pure logic (also run by the tests); reads the CSV each trip already records. */
(function (root) {
  const WARM_F = 160, MIN_ROWS = 30, MIN_PAST = 3;
  const METRICS = [
    // key, label, unit, change worth a look, decimals
    ["trim", "Fuel trim, bank 1 (short + long)", "%", 5, 1],
    ["coolant", "Warm coolant temperature", "°F", 10, 0],
    ["volts", "Charging voltage", "V", 0.4, 2],
  ];

  function tripNumbers(csv) {
    const lines = String(csv || "").trim().split("\n");
    const head = (lines.shift() || "").split(",");
    const col = (name) => head.indexOf(name);
    const at = { rpm: col("rpm"), cool: col("coolant_f"), stft: col("stft_b1_pct"), ltft: col("ltft_b1_pct"), volts: col("voltage_v") };
    const sums = { trim: [], coolant: [], volts: [] };
    for (const line of lines) {
      const cells = line.split(",");
      const val = (i) => (i < 0 || cells[i] === "" || cells[i] === undefined ? null : Number(cells[i]));
      const rpm = val(at.rpm), cool = val(at.cool), volts = val(at.volts);
      if (rpm !== null && rpm > 400 && volts !== null) sums.volts.push(volts);
      if (cool === null || cool < WARM_F) continue;      // cold readings are not comparable
      sums.coolant.push(cool);
      const stft = val(at.stft), ltft = val(at.ltft);
      if (stft !== null && ltft !== null) sums.trim.push(stft + ltft);
    }
    const mean = (a) => (a.length >= MIN_ROWS ? a.reduce((x, y) => x + y, 0) / a.length : null);
    return { trim: mean(sums.trim), coolant: mean(sums.coolant), volts: mean(sums.volts) };
  }

  const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  /* trips: [{start, numbers}] in any order. */
  function compare(trips) {
    const newest = [...trips].sort((a, b) => b.start - a.start);
    if (!newest.length) return { ok: false, error: "No recorded trips yet." };
    const [latest, ...past] = newest;
    const rows = METRICS.map(([key, label, unit, limit, dp]) => {
      const now = latest.numbers[key];
      const before = past.map((t) => t.numbers[key]).filter((v) => v !== null);
      const usual = before.length >= MIN_PAST ? median(before) : null;
      const change = now !== null && usual !== null ? now - usual : null;
      const round = (v) => (v === null ? null : Number(v.toFixed(dp)));
      return { key, label, unit, latest: round(now), usual: round(usual), change: round(change), trips_compared: before.length, look: change !== null && Math.abs(change) >= limit };
    });
    const flagged = rows.filter((r) => r.look);
    const enough = rows.some((r) => r.usual !== null);
    return {
      ok: true, latest_trip: new Date(latest.start).toISOString(), rows,
      summary: flagged.length ? "Changed from this car's usual: " + flagged.map((r) => r.label.toLowerCase()).join(", ") + ". A reason to look, not a diagnosis."
        : enough ? "Nothing has moved much from this car's usual."
        : "Still learning this car: it takes " + (MIN_PAST + 1) + " warmed-up trips to compare.",
    };
  }

  /* get(path) returns the OBD engine's JSON answer. */
  async function report(get) {
    const all = ((await get("/trips")).trips || []).filter((t) => !t.deleted);
    const vin = all.slice().sort((a, b) => b.start - a.start)[0]?.vin || "";
    const mine = all.filter((t) => (t.vin || "") === vin).sort((a, b) => b.start - a.start).slice(0, 15);
    const trips = [];
    for (const t of mine) {
      const log = await get("/trips/log?id=" + encodeURIComponent(t.id));
      if (log.csv) trips.push({ start: t.start, numbers: tripNumbers(log.csv) });
    }
    return compare(trips);
  }

  const api = { tripNumbers, compare, report };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PinoutHealth = api;
})(typeof window !== "undefined" ? window : globalThis);
