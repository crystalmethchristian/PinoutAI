/* Car screens added on top of car.js: drive health, the guided EVAP purge check, and new-code alerts. */
(() => {
  const C = window.mvCar;
  if (!C) return;
  const { el, button, card, row, message, bridge, stored, keep, views, go } = C;
  const CORE = "http://127.0.0.1:8766";
  const body = () => document.querySelector(".car-body");
  const core = async (path, ms = 6000) => (await fetch(CORE + path, { cache: "no-store", signal: AbortSignal.timeout(ms) })).json();
  // The engine itself, or (when it is stopped) the saved records through the app.
  const read = async (path) => { try { return await bridge(path, null, 8000); } catch { return core(path, 8000); } };

  // Ask whichever agent this page is connected to.
  function ask(prompt, label) {
    if (window.mvAsk) return void window.mvAsk(prompt, label);
    const box = document.getElementById("q"), form = document.getElementById("f");
    if (box && form) { box.value = prompt; form.requestSubmit(); }
  }

  // ---------- drive health ----------
  views.drivehealth = {
    title: "📈 Drive health",
    async render({ alive }) {
      body().append(message("Comparing your latest trip with earlier ones…"));
      let r = null;
      try { r = await window.PinoutHealth.report(read); } catch {}
      if (!alive()) return;
      if (!r?.ok) { body().replaceChildren(message(r?.error || "Trips can't be read right now.")); return; }
      const list = el("div", "car-list", ...r.rows.map((x) => row(x.label,
        x.latest === null ? "Not enough warmed-up readings on the last trip"
          : x.usual === null ? "Not enough earlier trips to compare yet"
          : `Usual ${x.usual}${x.unit}, change ${x.change > 0 ? "+" : ""}${x.change}${x.unit}`,
        el("span", "val", x.latest === null ? "—" : `${x.latest}${x.unit}${x.look ? " ⚠" : ""}`))));
      body().replaceChildren(card("Last trip", el("p", "", r.summary), list),
        button("💬 Ask what this means", "car-btn", () => { C.shut(); ask(`Here is my car's drive health comparison: ${JSON.stringify(r.rows)}. What should I make of it?`, "💬 Ask about drive health"); }));
    },
  };

  // ---------- guided EVAP purge check ----------
  const EVAP = [
    ["cap", "Fuel cap", "Engine off. The cap should click, and its rubber seal should not be cracked."],
    ["hose", "Purge hoses", "Engine off and cool. Follow the hose from the intake to the purge valve and on toward the charcoal canister. Look for kinks, splits, loose or blocked ends."],
    ["wire", "Purge valve plug", "Check the electrical connector on the purge valve is seated, with no broken or corroded wires."],
    ["valve", "Purge valve", "A stuck-closed valve is a known cause. Testing whether it opens needs the maker's procedure for your engine; a repair manual or a mechanic has it."],
  ];
  views.evap = {
    title: "⛽ EVAP check (P0497)",
    async render({ alive }) {
      const done = stored("mv_evap", {});
      const out = el("div", "car-msg", "P0497 means the EVAP system's purge flow is lower than the computer expects.");
      const reading = el("div", "car-msg", "");
      const list = el("div", "car-list");
      const draw = () => list.replaceChildren(...EVAP.map(([key, name, how]) => {
        const state = done[key] || "";
        const line = row(name, how, el("span", "val", state === "ok" ? "✅ fine" : state === "bad" ? "⚠ problem" : "tap"), "tap");
        line.onclick = () => { done[key] = state === "" ? "ok" : state === "ok" ? "bad" : ""; keep("mv_evap", done); draw(); };
        return line;
      }));
      draw();
      const check = button("Read codes and purge command", "car-btn primary", async () => {
        reading.textContent = "Reading…";
        const parts = [];
        try {
          const d = await bridge("/dtcs", null, 20000);
          const has = [...(d.active || []), ...(d.pending || [])];
          parts.push(d.connected === false ? "The car is not connected." : has.includes("P0497") ? "P0497 is still stored." : `P0497 is not stored now${has.length ? " (codes: " + has.join(", ") + ")" : ""}.`);
          const ready = await bridge("/readiness", null, 8000);
          const evap = (x) => (x || []).find((n) => /evap/i.test(n));
          if (ready.supported) parts.push(evap(ready.ready) ? "EVAP self-test: completed." : evap(ready.incomplete) ? "EVAP self-test: not completed yet." : "This car does not report an EVAP self-test.");
          const q = await bridge("/query?cmd=012E", null, 8000);
          const m = String(q.lines || q.raw || "").replace(/\s/g, "").match(/412E([0-9A-F]{2})/i);
          parts.push(m ? `Computer is commanding ${Math.round((parseInt(m[1], 16) * 100) / 255)}% purge right now. It normally only purges with a warm engine, often while driving.`
            : "This car does not report the purge command (PID 2E).");
        } catch { parts.push("Couldn't read the car. Connect first."); }
        if (alive()) reading.textContent = parts.join(" ");
      });
      body().append(card("Read the car", out, check, reading), card("Inspect (tap to mark)", list),
        button("💬 Ask what to check next", "car-btn", () => {
          const marks = EVAP.map(([k, n]) => `${n}: ${done[k] === "ok" ? "checked fine" : done[k] === "bad" ? "problem found" : "not checked"}`).join("; ");
          C.shut();
          ask(`I'm chasing P0497 (EVAP low purge flow). ${marks}. ${reading.textContent} What should I check next?`, "💬 Ask about P0497");
        }),
        el("div", "car-msg", "Engine off and cool before touching anything. Fuel vapour burns: no flames or smoking."));
    },
  };

  // ---------- menu tiles ----------
  const earlier = C.onHome;
  C.onHome = (grids) => {
    const tile = (name, ico, label, sub) => {
      const b = button("", "car-tile", () => go(name));
      b.dataset.view = name;
      b.append(el("span", "ico", ico), el("b", "", label), el("small", "", sub));
      return b;
    };
    grids[1]?.append(tile("drivehealth", "📈", "Drive health", "Last trip against your usual"), tile("evap", "⛽", "EVAP check", "Step through P0497"));
    earlier?.(grids);
  };

  // ---------- new trouble codes ----------
  const SEEN = "mv_code_alert_seen";
  let showing = null;
  async function checkAlert() {
    let a = null;
    try { a = await core("/code-alert", 3000); } catch { return; }
    if (!a?.ts || showing || Number(localStorage.getItem(SEEN) || 0) >= a.ts) return;
    const text = a.codes.map((c) => c.code + (c.description ? " " + c.description : "")).join(", ");
    showing = document.createElement("div");
    showing.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:100000;background:#7c2d12;color:#fff;border-radius:12px;padding:10px 12px;font:14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5)";
    const words = document.createElement("div");
    words.textContent = "⚠ New trouble code: " + text;
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;margin-top:8px";
    const make = (label, fn) => { const b = button(label, "", fn); b.style.cssText = "padding:8px 14px;border-radius:8px;border:0;background:#fff;color:#7c2d12;font-size:14px"; return b; };
    const close = () => { localStorage.setItem(SEEN, String(a.ts)); showing.remove(); showing = null; };
    bar.append(make("Explain it", () => {
      close();
      ask(`A new trouble code appeared on my car: ${text}. Readings saved when it was noticed: ${JSON.stringify(a.freeze || {})}. What does it mean and what should I check first?`, "⚠ Explain the new code");
    }), make("Dismiss", close));
    showing.append(words, bar);
    document.body.append(showing);
  }
  setTimeout(checkAlert, 4000);
  setInterval(checkAlert, 60000);
})();
