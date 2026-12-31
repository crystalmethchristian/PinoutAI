// On-car actions, service resets, code detail and history, vehicle details,
// pre-purchase inspection, and the Car menu's search and due badge.
(() => {
  const C = window.mvCar;
  if (!C) return;
  const { el, button, card, stats, row, message, input, bridge, server, stored, keep, views, go } = C;
  const enc = encodeURIComponent;
  const body = () => document.querySelector(".car-body");
  const note = (t) => message(t);
  const carName = () => stored("mv_car_names", {})[window.mvObdVin || ""] || "";
  async function carStatus() {
    try { const s = await bridge("/status"); return s.connected ? s : null; } catch { return null; }
  }
  const actuate = (payload) => localStorage.getItem("mv_advanced") === "1"
    ? bridge("/actuate", payload, 30000)
    : Promise.reject(new Error("Advanced car commands are off. Turn them on in Setup → Privacy & security."));

  // ---------- on-car tests ----------
  views.actions = {
    title: "⚙️ On-car tests",
    async render({ alive }) {
      const out = note("");
      const evap = card("EVAP seal test",
        el("p", "", "Asks the car to seal its fuel-vapor system so it can be checked for leaks, for example with a smoke machine. It doesn't test anything by itself. A standard command (OBD service 08); many cars don't offer it."));
      const check = button("Check if this car offers it", "car-btn", async () => {
        out.textContent = "Asking…";
        let r = null;
        try { r = await actuate({ action: "evap_check" }); } catch {}
        if (!alive()) return;
        if (!r?.ok) { out.textContent = r?.error || C.offCar; return; }
        if (!r.supported) { out.textContent = "This car doesn't offer it."; return; }
        out.textContent = "This car offers it.";
        check.replaceWith(button("Seal the EVAP system", "car-btn danger", async (ev) => {
          if (!confirm("Seal the EVAP system now?\n\nParked, key ON, engine OFF. The car returns to normal when the key is turned off.")) return;
          ev.target.disabled = true;
          out.textContent = "Sending…";
          let done = null;
          try { done = await actuate({ action: "evap", confirm: "RUN" }); } catch {}
          if (!alive()) return;
          ev.target.disabled = false;
          out.textContent = done?.ok ? "Accepted. The system is sealed for testing; turn the key off when finished." : done?.error || "No answer. Turn the key off to be sure it's back to normal.";
          C.logEvent("evap-seal", `EVAP seal: ${done?.ok ? "accepted" : "not accepted"}`, [out.textContent]);
        }));
      });
      evap.append(check, out);
      body().append(evap,
        card("Clearing a module's codes", el("p", "", "On CAN cars, run a Code scan: each module that lists codes gets its own Clear button.")),
        card("Not included", el("p", "", "Running fans, injectors or solenoids, bleeding brakes and coding modules use each maker's private commands. No trustworthy public list was found for these cars, and a guessed command can damage a module, so none are sent.")));
    },
  };

  C.clearModule = async (m, status) => {
    if (!confirm(`Clear the codes in ${m.name}?\n\nParked, key ON. The old codes are saved first. A warning light for a fault that's still there will come back.`)) return;
    let r = null;
    try { r = await actuate({ action: "clear_module", hdr: m.address, rax: m.rax, confirm: "RUN" }); } catch {}
    const ok = !!r?.ok;
    status.textContent = ok ? `${m.name}: cleared. Scan again to confirm.` : `${m.name}: ${r?.error || "no answer. Scan again before retrying."}`;
    if (ok) {
      C.logEvent("module-cleared", `${m.name} codes cleared`, m.codes.map((c) => `${c.code} ${c.text || ""}`));
      server("code-history", { vin: window.mvObdVin || "", codes: m.codes.map((c) => c.code), cleared: true }).catch(() => {});
    }
    return ok;
  };

  // ---------- service resets (button procedures: nothing is sent to the car) ----------
  const RESETS = [
    ["Honda", "Maintenance Required light (Civic 2001–2005)", ["Key off.", "Hold the Select/Reset knob on the instrument panel.", "Turn the key to ON (II) without starting.", "Keep holding about 10 seconds, until the light goes out."], "Honda 2004 Civic owner's manual (manualowl.com)"],
    ["Honda", "Oil life percentage (most 2006 and newer)", ["Key ON, engine off.", "Show the engine oil life screen.", "Hold SEL/RESET about 10 seconds, then confirm if asked."], "Honda dealer guides; button names vary by year"],
    ["Toyota", "Maintenance Required light (trip-meter models)", ["With the engine running, set the display to trip A, then turn the key off.", "Hold the trip reset button.", "Turn the key to ON without starting.", "Keep holding until the trip meter shows zeros or a reset message."], "Toyota owner's manuals (2011 Highlander, 2013 Land Cruiser)"],
    ["Chevrolet", "Oil life (GM)", ["Key ON, engine off.", "Press the accelerator all the way down three times within 5 seconds.", "CHANGE OIL flashes, or oil life reads 100%."], "GM owner's manuals (gmcia.com)"],
    ["Chevrolet", "Tire sensor relearn (GM)", ["Parking brake on, key ON, engine off.", "Hold LOCK and UNLOCK on the key fob about 5 seconds, until the horn sounds twice.", "At each tire in turn (left front, right front, right rear, left rear) use a TPMS tool, or let air out or add air until the horn chirps.", "Allow under 2 minutes per tire, or learning cancels."], "GM owner's manuals (gmcia.com)"],
    ["Ram", "Oil change required (Ram, many Dodge and Jeep)", ["Key ON/RUN, engine off.", "Press the accelerator slowly all the way down three times within 10 seconds.", "Turn the key off."], "Mopar 2022 Ram HD owner's manual (vehicleinfo.mopar.com)"],
    ["Ford", "Oil life (F-150 2015 and newer)", ["Cluster menu: Settings, Advanced settings, Vehicle, Oil life reset.", "Hold OK until it reads 100%."], "Published F-150 guides; check your manual"],
    ["Ford", "Tire sensor training (2013 Super Duty)", ["Start the reset procedure as your manual describes.", "Go left front, right front, right rear, left rear.", "At each tire remove the valve cap and let air out until the horn sounds."], "2013 F-250 owner's manual, page 371 (manualowl.com)"],
  ];
  const ALIAS = { GMC: "Chevrolet", BUICK: "Chevrolet", CADILLAC: "Chevrolet", PONTIAC: "Chevrolet", CHEVY: "Chevrolet", SATURN: "Chevrolet",
    DODGE: "Ram", JEEP: "Ram", CHRYSLER: "Ram", ACURA: "Honda", LEXUS: "Toyota", SCION: "Toyota", LINCOLN: "Ford", MERCURY: "Ford" };

  views.resets = {
    title: "🔧 Service resets",
    async render() {
      const makes = [...new Set(RESETS.map((r) => r[0]))];
      const mine = carName().toUpperCase().split(/\s+/).map((w) => ALIAS[w] || w).find((w) => makes.some((m) => m.toUpperCase() === w.toUpperCase()));
      const pick = el("select", "car-input", ...makes.map((m) => { const o = el("option", "", m === "Chevrolet" ? "Chevrolet, GMC, Buick, Cadillac" : m === "Ram" ? "Ram, Dodge, Jeep" : m); o.value = m; return o; }));
      pick.setAttribute("aria-label", "Car make");
      pick.value = makes.find((m) => m.toUpperCase() === String(mine).toUpperCase()) || makes[0];
      const list = el("div", "car-stack");
      const draw = () => list.replaceChildren(...RESETS.filter((r) => r[0] === pick.value).map(([, name, steps, source]) =>
        card(name, el("ol", "car-steps", ...steps.map((s) => el("li", "", s))), el("p", "", "From: " + source))));
      pick.onchange = draw;
      draw();
      body().append(note("Do these after the service is done. Nothing is sent to the car; the steps vary by year, so your owner's manual wins. Makes not listed have no checked procedure yet."), pick, list);
    },
  };

  // ---------- one code in detail ----------
  const RELATED = [
    [/^P017[0-5]/, "guided", "trims", "Fuel trim and vacuum leak test"], [/^P01[3-6]\d|^P042\d/, "guided", "o2", "Oxygen sensor test"],
    [/^P044\d|^P045\d|^P049\d/, "actions", null, "EVAP seal test"], [/^P0128|^P011[5-9]|^P0217/, "guided", "cooling", "Thermostat test"],
    [/^P056\d|^P062\d/, "guided", "charging", "Battery and charging test"], [/^P030\d/, "tests", null, "Misfire counts (Sensor tests)"],
    [/^P010\d|^P0171|^P0174/, "scope", null, "Graph air flow and fuel trims"],
  ];
  views.code = {
    title: "Code",
    parent: "codes",
    async render({ arg: code, alive }) {
      const head = card(code, el("p", "", "Looking up…"));
      body().append(head);
      let info = null;
      try { info = C.meaningFor((await server("dtc-library?q=" + enc(code))).items, code); } catch {}
      if (!alive()) return;
      head.lastChild.replaceWith(el("p", "", info ? info.description : "No description for this car's make."));
      if (info?.possible_causes) head.append(el("p", "", "Likely causes: " + info.possible_causes));
      const links = el("div", "car-stack");
      for (const [match, view, arg, label] of RELATED) if (match.test(code)) links.append(button("▶ " + label, "car-btn", () => go(view === "guided" && arg ? "run" : view, arg)));
      if (window.mvAsk) links.append(button("💬 Ask what to check", "car-btn", async () => {
        let live = {};
        try { live = (await bridge("/snapshot")).pids || {}; } catch {}
        C.shut();
        window.mvAsk(`My ${carName() || "car"} has code ${code}${info ? ` (${info.description})` : ""}. Live data: ${JSON.stringify(live)}. How should I diagnose it, cheapest checks first?`, `💬 Ask about ${code}`);
      }));
      body().append(links);
      let history = null;
      try { history = await server("code-history?vin=" + enc(window.mvObdVin || "")); } catch {}
      if (!alive()) return;
      const seen = history?.codes?.[code];
      const clears = (history?.cleared || []).filter((c) => c.codes.includes(code));
      body().append(card("On this car", el("p", "", seen
        ? `First seen ${C.day(seen.first)}, last ${C.day(seen.last)}, on ${seen.times} day${seen.times === 1 ? "" : "s"}.`
        : "No earlier record."),
        clears.length ? el("p", "", `Cleared ${clears.length} time${clears.length === 1 ? "" : "s"}, last ${C.day(clears[clears.length - 1].ts)}${seen && seen.last > clears[clears.length - 1].ts + 60000 ? ": it has come back since." : "."}`) : ""));
    },
  };

  // ---------- vehicle details ----------
  views.vehicle = {
    title: "🚘 This vehicle",
    async render({ alive }) {
      let vin = window.mvObdVin || "";
      try { vin = vin || (await server("fillups")).vin; } catch {}
      let r = null;
      try { r = await server("vehicle-info?vin=" + enc(vin)); } catch {}
      if (!alive()) return;
      if (!r?.ok) { body().append(note(r?.error || "Needs the home server.")); return; }
      const list = el("div", "car-list");
      for (const [label, value] of [["VIN", r.vin], ["Year", r.year], ["Make", r.make], ["Model", r.model], ["Trim", r.trim], ["Engine", r.engine_l && `${Number(r.engine_l).toFixed(1)} L`],
        ["Cylinders", r.cylinders], ["Fuel", r.fuel_type], ["Drive", r.drive_type], ["Body", r.body_class]]) {
        if (value) list.append(row(label, "", el("span", "val", String(value))));
      }
      body().append(card("From the VIN", list), button("📣 Recalls for this model", "car-btn", () => go("recalls")), button("🔧 Service resets", "car-btn", () => go("resets")));
    },
  };

  // ---------- pre-purchase inspection ----------
  views.inspect = {
    title: "🛒 Used-car check",
    async render({ alive }) {
      const status = note("Reads everything a buyer should look at, without changing anything. Key on, engine running if you can.");
      const out = el("div", "car-stack");
      const run = button("Run the check", "car-btn primary", async () => {
        run.disabled = true;
        const scan = await C.scanCar((t) => { status.textContent = t; }, alive);
        if (!alive()) return;
        run.disabled = false;
        if (!scan) { status.textContent = C.offCar; return; }
        const p = scan.pids || {};
        const flags = [];
        if (scan.total) flags.push(["bad", `${scan.total} trouble code(s) present.`]);
        if (scan.readiness?.supported && (scan.readiness.incomplete || []).length >= 2) flags.push(["bad", `Readiness not complete (${scan.readiness.incomplete.join(", ")}). Codes may have been cleared recently to hide a fault.`]);
        if (scan.readiness?.mil_on) flags.push(["bad", "Check-engine light is on."]);
        if (typeof p.dist_since_clear_mi === "number" && p.dist_since_clear_mi < 100) flags.push(["bad", `Codes were cleared only ${Math.round(p.dist_since_clear_mi)} miles ago.`]);
        if (p.coolant_f > 230) flags.push(["bad", `Running hot: ${Math.round(p.coolant_f)} °F.`]);
        const trim = (p.stft_b1_pct || 0) + (p.ltft_b1_pct || 0);
        if (Math.abs(trim) > 12) flags.push(["soon", `Fuel trim is ${trim.toFixed(1)}%: look for a vacuum leak or sensor fault.`]);
        if (p.rpm >= 300 && p.voltage_v < 13.2) flags.push(["soon", `Charging voltage low: ${p.voltage_v.toFixed(1)} V.`]);
        const verdict = flags.some(([k]) => k === "bad") ? "Look closely before buying" : flags.length ? "A few things to check" : "Nothing stands out";
        status.textContent = "";
        const lines = flags.map(([, t]) => t);
        out.replaceChildren(card("Result", stats([String(scan.total), "codes"], [scan.readiness?.supported ? String((scan.readiness.incomplete || []).length) : "—", "not ready"], [String(scan.modules.length), "modules"]),
          el("p", "", verdict), ...lines.map((t) => el("p", "", "• " + t)), el("p", "", "This reads the computers only. It can't see rust, leaks, crash damage or worn parts.")),
          button("Save as a job with a report", "car-btn", () => go("job", { id: C.newId(), isNew: true, customer: "Used-car check", pre: scan, complaint: verdict, notes: lines.join("\n") })));
        C.logEvent("inspection", `Used-car check: ${verdict}`, lines, { vin: scan.vin, id: `inspect-${scan.ts}` });
      });
      body().append(run, status, out);
    },
  };

  // ---------- menu search and the due badge ----------
  C.onHome = (grids) => {
    const search = input("Search the Car menu", false);
    search.classList.add("car-search");
    search.oninput = () => {
      const wanted = search.value.trim().toLowerCase();
      for (const grid of grids) {
        let shown = 0;
        for (const tile of grid.children) {
          const hit = tile.textContent.toLowerCase().includes(wanted);
          tile.style.display = hit ? "" : "none";
          shown += hit;
        }
        grid.style.display = shown ? "" : "none";
        if (grid.previousElementSibling?.classList.contains("car-section")) grid.previousElementSibling.style.display = shown ? "" : "none";
      }
    };
    body().prepend(search);
  };
  async function dueBadge() {
    const btn = document.getElementById("carBtn");
    if (!btn) return;
    try {
      const m = await server("maintenance?vin=" + enc(window.mvObdVin || ""));
      const due = m.due.filter((d) => d.status === "overdue").length;
      btn.classList.toggle("has-due", due > 0);
      btn.title = due ? `${due} maintenance job(s) due` : "Car menu";
    } catch {}
  }
  C.dueBadge = dueBadge;
  setTimeout(dueBadge, 6000);
})();
