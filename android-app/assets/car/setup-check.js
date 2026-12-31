if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
/* PinoutAI setup checklist: shows what the app still needs for full functionality, with a button to fix each item.
   Used by the server page and the standalone page. Needs the Android app (window.PinoutNative). */
(function () {
  const ITEMS = [
    { key: "bluetooth", label: "Bluetooth (find and talk to your OBD adapter)", need: true },
    { key: "location", label: "Location while the app is open (trip maps, speed)", need: false },
    { key: "locationAll", label: "Location \"all the time\" (record trips with the screen off)", need: false },
    { key: "notifications", label: "Notifications (the app's running notice, warnings)", need: true },
    { key: "mic", label: "Microphone (talk to the AI)", need: false },
    { key: "battery", label: "Don't let battery saver stop the app (needed for long drives)", need: false },
    { key: "adapter", label: "Choose your OBD adapter (Bluetooth, BLE or USB)", need: true },
    { key: "trigger", label: "Optional: start automatically when your car stereo connects", need: false },
  ];
  const N = () => window.PinoutNative;
  const ok = () => !!(N() && typeof N().getSetupStatus === "function");

  window.renderSetupChecklist = function (el, extra) {
    if (!el) return;
    function draw() {
      if (!ok()) {
        el.innerHTML = "<div style='opacity:.8;font-size:13px'>The setup checklist is available inside the PinoutAI Android app.</div>";
        return;
      }
      let st = {};
      try { st = JSON.parse(N().getSetupStatus() || "{}"); } catch (_) {}
      const rows = ITEMS.concat(extra || []);
      const missingNeeded = rows.filter((r) => r.need && !(r.done ? r.done() : st[r.key]));
      let html = "<div style='font-size:13px;margin-bottom:6px;'>" + (missingNeeded.length
        ? "⚠ " + missingNeeded.length + " required step(s) left before everything works."
        : "✅ Everything required is set. Optional items below make it better.") + "</div>";
      el.innerHTML = html;
      for (const r of rows) {
        const done = r.done ? r.done() : !!st[r.key];
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;align-items:center;margin:4px 0;font-size:13px;";
        const mark = document.createElement("span");
        mark.textContent = done ? "✅" : (r.need ? "⬜" : "▫️");
        const label = document.createElement("div");
        label.style.flex = "1";
        label.textContent = r.label + (r.need ? "" : " (optional)");
        row.append(mark, label);
        if (!done) {
          const b = document.createElement("button");
          b.type = "button"; b.className = "btn preset-btn"; b.textContent = r.button || "Fix";
          b.onclick = () => {
            if (r.action) r.action();
            else if ((r.key === "adapter" || r.key === "trigger") && window.mvOpenCar) window.mvOpenCar("adapter");
            else N().setupAction(r.key);
            setTimeout(draw, 1500);
          };
          row.append(b);
        }
        el.append(row);
      }
    }
    draw();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) draw(); });
    window.addEventListener("focus", draw);
    return draw;
  };
})();
