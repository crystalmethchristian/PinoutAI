// A gauge screen the driver arranges: pick readings, style, width and order. Saved per car.
(() => {
  const C = window.mvCar;
  if (!C) return;
  const { el, button, message, bridge, stored, keep, views, go } = C;

  // key: [label, unit, low, high, decimals]
  const GAUGES = {
    rpm: ["RPM", "", 0, 7000, 0], speed_mph: ["Speed", "mph", 0, 120, 0], coolant_f: ["Coolant", "°F", 100, 260, 0],
    load_pct: ["Load", "%", 0, 100, 0], throttle_pct: ["Throttle", "%", 0, 100, 0], map_kpa: ["Intake", "kPa", 0, 105, 0],
    iat_f: ["Intake air", "°F", 0, 160, 0], stft_b1_pct: ["Short trim", "%", -25, 25, 1], ltft_b1_pct: ["Long trim", "%", -25, 25, 1],
    voltage_v: ["Battery", "V", 10, 16, 1], maf_gps: ["Air flow", "g/s", 0, 200, 0], fuel_level_pct: ["Fuel level", "%", 0, 100, 0],
    oil_temp_f: ["Oil", "°F", 100, 300, 0], trip_mpg: ["Trip MPG", "", 0, 60, 1], trip_miles: ["Trip miles", "mi", 0, 100, 1],
  };
  const STYLES = ["number", "bar", "dial"];
  const DEFAULT = [
    { key: "speed_mph", style: "dial", wide: false }, { key: "rpm", style: "dial", wide: false },
    { key: "coolant_f", style: "bar", wide: false }, { key: "trip_mpg", style: "number", wide: false },
    { key: "load_pct", style: "bar", wide: true },
  ];
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };

  function gauge(item) {
    const [label, unit, low, high, digits] = GAUGES[item.key];
    const value = el("b", "car-gauge-value", "—");
    const box = el("div", "car-gauge " + item.style + (item.wide ? " wide" : ""), el("small", "", label + (unit ? ` (${unit})` : "")));
    let set = () => {};
    if (item.style === "dial") {
      // Three-quarter arc; the filled length is set with a dash pattern.
      const arc = "M 18 82 A 45 45 0 1 1 82 82";
      const fill = svgEl("path", { d: arc, class: "fill", pathLength: "100", "stroke-dasharray": "0 100" });
      const svg = svgEl("svg", { viewBox: "0 0 100 92" });
      svg.append(svgEl("path", { d: arc, class: "rail" }), fill);
      box.append(svg, value);
      set = (part) => fill.setAttribute("stroke-dasharray", `${(part * 100).toFixed(1)} 100`);
    } else if (item.style === "bar") {
      const fill = el("span");
      box.append(value, el("div", "car-gauge-bar", fill));
      set = (part) => { fill.style.width = `${(part * 100).toFixed(1)}%`; };
    } else box.append(value);
    return {
      box,
      show(v) {
        const ok = typeof v === "number" && Number.isFinite(v);
        value.textContent = ok ? v.toFixed(digits) : "—";
        set(ok ? Math.min(1, Math.max(0, (v - low) / (high - low))) : 0);
      },
    };
  }

  views.gauges = {
    title: "🎛️ Gauges",
    async render({ alive, onLeave }) {
      const vin = window.mvObdVin || "car";
      const key = "mv_gauges_" + vin;
      let layout = stored(key, null) || stored("mv_gauges_last", null) || DEFAULT;
      layout = layout.filter((i) => GAUGES[i.key]);
      let editing = false, timer = null, tiles = [], lock = null;
      const grid = el("div", "car-gauges");
      const editor = el("div", "car-list");
      const note = message();
      const save = () => { keep(key, layout); keep("mv_gauges_last", layout); draw(); };

      function draw() {
        tiles = layout.map((item) => [item.key, gauge(item)]);
        grid.replaceChildren(...tiles.map(([, t]) => t.box));
        editor.replaceChildren();
        if (!editing) return;
        layout.forEach((item, i) => {
          const act = (text, label, run, off) => {
            const b = button(text, "car-btn car-mini", () => { run(); save(); });
            b.setAttribute("aria-label", label);
            b.disabled = !!off;
            return b;
          };
          editor.append(el("div", "car-row", el("div", "grow", el("b", "", GAUGES[item.key][0])),
            act(item.style, "Change style", () => { item.style = STYLES[(STYLES.indexOf(item.style) + 1) % STYLES.length]; }),
            act(item.wide ? "wide" : "half", "Change width", () => { item.wide = !item.wide; }),
            act("↑", "Move up", () => { [layout[i - 1], layout[i]] = [layout[i], layout[i - 1]]; }, i === 0),
            act("✕", "Remove", () => layout.splice(i, 1))));
        });
        const unused = Object.entries(GAUGES).filter(([k]) => !layout.some((i) => i.key === k));
        if (unused.length) {
          const add = el("select", "car-input", el("option", "", "Add a gauge…"), ...unused.map(([k, g]) => { const o = el("option", "", g[0]); o.value = k; return o; }));
          add.setAttribute("aria-label", "Add a gauge");
          add.onchange = () => { layout.push({ key: add.value, style: "number", wide: false }); save(); };
          editor.append(add);
        }
        editor.append(button("Back to the standard layout", "car-btn", () => { layout = DEFAULT.map((i) => ({ ...i })); save(); }));
      }

      const edit = button("Edit layout", "car-btn", () => {
        editing = !editing;
        edit.textContent = editing ? "Done" : "Edit layout";
        draw();
      });
      document.querySelector(".car-body").append(note, grid, edit, editor);
      draw();

      // Keep the screen on while the gauges are up.
      const awake = async () => { if (!document.hidden) { try { lock = await navigator.wakeLock?.request("screen"); } catch {} } };
      await awake();
      document.addEventListener("visibilitychange", awake);
      onLeave(() => { clearTimeout(timer); document.removeEventListener("visibilitychange", awake); lock?.release().catch(() => {}); });
      let trip = null, tripAt = 0;
      const tick = async () => {
        let s = null;
        try { s = await bridge("/snapshot", null, 2000); } catch {}
        if (s?.connected && Date.now() - tripAt > 5000) {
          tripAt = Date.now();
          try { trip = (await bridge("/trips?current=1")).current || null; } catch {}
        }
        if (!alive()) return;
        note.textContent = s?.connected ? "" : C.offCar;
        const values = s?.connected ? { ...s.pids } : {};
        if (trip && s?.connected) {
          values.trip_miles = trip.miles;
          if (trip.gallons > 0.02 && trip.fuel_miles > 0.2) values.trip_mpg = trip.fuel_miles / trip.gallons;
        }
        for (const [k, t] of tiles) t.show(values[k]);
        timer = setTimeout(tick, 500);
      };
      await tick();
    },
  };
})();
