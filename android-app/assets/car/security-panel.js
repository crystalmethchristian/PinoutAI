/* PinoutAI "Privacy & security" panel, shared by the server page and the standalone page.
   Settings live on the phone (native side); this file is only the screen. Needs the Android app. */
(function () {
  const N = () => window.PinoutNative;
  const ok = () => !!(N() && typeof N().getSecuritySettings === "function");
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs || {});
    for (const k of kids) e.append(k);
    return e;
  };

  window.renderSecurityPanel = function (root) {
    if (!root) return;
    if (!ok()) {
      root.textContent = "Privacy & security settings are available inside the PinoutAI Android app.";
      root.style.cssText = "font-size:13px;opacity:.8;";
      return;
    }
    let st = {};
    const load = () => { try { st = JSON.parse(N().getSecuritySettings() || "{}"); } catch (_) { st = {}; } };
    const set = (k, v) => { N().setSecuritySetting(k, String(v)); };

    function toggle(label, key, help) {
      const cb = h("input", { type: "checkbox", checked: !!st[key] });
      cb.onchange = () => { if (key !== "__advanced") set(key, cb.checked); };
      const wrap = h("label", { className: "row-check" }, h("span", {}, label), cb);
      wrap.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;margin:6px 0;font-size:13px;";
      const box = h("div", {}, wrap);
      if (help) box.append(h("div", { textContent: help, style: "font-size:11px;opacity:.7;margin:-2px 0 6px 0;" }));
      return box;
    }

    function draw() {
      load();
      root.innerHTML = "";
      root.append(
        toggle("Encrypt my data logs on this phone", "encryptLogs",
          "Trip and drive logs are stored encrypted with a key kept in the phone's secure hardware. Exports are always readable text. Turning it off keeps old encrypted lines readable."),
        toggle("Block screenshots and hide the app in recent apps", "secureScreen", "Stops screenshots and screen recording of PinoutAI (useful while your API key is on screen)."),
        toggle("Strict mode: refuse plain http:// addresses", "strictHttps", "Off by default: PinoutAI only warns when your API key would travel unencrypted."),
        toggle("Remove GPS when I share or export a log", "stripGps", "Location is left out of shared files. It stays in the log on the phone."),
      );
      const webCb = h("input", { type: "checkbox", checked: localStorage.getItem("mv_agent_web_direct") === "1" });
      webCb.onchange = () => { localStorage.setItem("mv_agent_web_direct", webCb.checked ? "1" : "0"); };
      const webRow = h("label", { className: "row-check" }, h("span", {}, "Let the assistant search the web from this phone"), webCb);
      webRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;margin:6px 0;font-size:13px;";
      root.append(webRow, h("div", { textContent: "Off by default. When on, the words it searches for are sent to DuckDuckGo. If you paired a home server, searches go through it instead and no third party sees them.", style: "font-size:11px;opacity:.7;margin:-2px 0 6px 0;" }));
      root.append(toggle("Advanced car commands (clear codes, system tests)", "__advanced",
        "Off by default. Clearing codes also erases the freeze frame and resets the emissions readiness checks; tests command the car."));
      const advCb = root.lastChild.querySelector("input");
      advCb.checked = localStorage.getItem("mv_advanced") === "1";
      advCb.onchange = () => {
        if (advCb.checked && !confirm("Turn on advanced car commands?\n\nThese change things in your car (clearing codes erases the freeze frame and resets readiness monitors). Only use them when parked, with the engine as the instructions say.")) { advCb.checked = false; return; }
        localStorage.setItem("mv_advanced", advCb.checked ? "1" : "0");
      };
      const sel = h("select", {});
      for (const [v, t] of [["-1", "Never lock"], ["0", "Every time I leave the app"], ["1", "After 1 minute away"], ["5", "After 5 minutes away"], ["15", "After 15 minutes away"], ["60", "After 1 hour away"]]) {
        sel.append(h("option", { value: v, textContent: t }));
      }
      sel.value = String(st.lockMinutes ?? 15);
      sel.onchange = () => set("lockMinutes", sel.value);
      root.append(h("label", { style: "display:block;margin:8px 0;font-size:13px;" }, "App lock (fingerprint, face or PIN) ", sel));

      // ----- pairing -----
      const pairBox = h("div", { style: "margin-top:10px;padding:8px;border:1px solid #1f2937;border-radius:8px;" });
      const status = h("div", { style: "font-size:12px;opacity:.85;margin-bottom:6px;" });
      status.textContent = st.paired ? "Paired with: " + (st.serverUrl || "your server") : (st.serverUrl ? "Server: " + st.serverUrl + " (not paired)" : "No home server paired. Optional.");
      const scan = h("button", { type: "button", className: "btn preset-btn", textContent: "📷 Scan pairing QR" });
      scan.onclick = () => { msg.textContent = "Opening the scanner…"; N().scanPairingQr(); };
      const paste = h("input", { type: "text", placeholder: "or paste the pairing link (pinoutai://pair?…)", style: "width:100%;margin-top:6px;" });
      const go = h("button", { type: "button", className: "btn preset-btn", textContent: "Connect", style: "margin-top:6px;" });
      const msg = h("div", { style: "font-size:12px;margin-top:6px;color:#93c5fd;" });
      go.onclick = () => { if (paste.value.trim()) { msg.textContent = "Pairing…"; N().completePairing(paste.value.trim()); } };
      pairBox.append(h("div", { style: "font-weight:600;font-size:13px;margin-bottom:4px;" }, "Home server (Hermes or other agent)"), status, scan, paste, go, msg,
        h("div", { textContent: "On your server open its /pair page and scan the code. Each phone gets its own key that you can revoke there.", style: "font-size:11px;opacity:.7;margin-top:6px;" }));
      window.__pairResult = (good, text) => { msg.textContent = (good ? "✅ " : "❌ ") + text; msg.style.color = good ? "#86efac" : "#fca5a5"; if (good) setTimeout(draw, 800); };
      root.append(pairBox);

      // ----- feedback / export / about -----
      const btnRow = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;" });
      const fb = h("button", { type: "button", className: "btn preset-btn", textContent: "📨 Send test report" });
      fb.onclick = () => { try { N().shareText("PinoutAI test report", N().getDiagnostics()); } catch (_) { alert("Could not build the report."); } };
      const ex = h("button", { type: "button", className: "btn preset-btn", textContent: "💾 Export my data" });
      ex.onclick = () => {
        const dump = { exported: new Date().toISOString(), app: "PinoutAI", settings: {}, notes: [] };
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (/key|token|secret|auth|pass/i.test(k)) continue;     // never export secrets
          if (k === "car_notes_v1") { try { dump.notes = JSON.parse(localStorage.getItem(k)); } catch (_) {} } else dump.settings[k] = localStorage.getItem(k);
        }
        const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(dump, null, 2))));
        N().saveFile("pinoutai-backup-" + new Date().toISOString().slice(0, 10) + ".json", b64, "application/json");
      };
      const lic = h("button", { type: "button", className: "btn preset-btn", textContent: "📜 About & licences" });
      const licBox = h("pre", { textContent: "PinoutAI uses open-source and third-party components:\n\n• opendbc (comma.ai), MIT licence: CAN signal definitions.\n• usb-serial-for-android (Mike Wakerly and contributors), MIT licence.\n• MediaPipe LLM Inference (Google), Apache-2.0.\n• Qwen2.5 0.5B / 1.5B Instruct (Alibaba Cloud), Apache-2.0, converted for on-device use by the litert-community.\n• AndroidX Car App Library and Guava (Google), Apache-2.0.\n• Google ML Kit (GenAI Prompt, Code Scanner): Google ML Kit terms.\n\nThe trouble-code library and brand signal tables are test data. Their origin is still being confirmed by the developer; do not redistribute this build.\n\nThis is an experimental test build with no warranty.", style: "display:none;white-space:pre-wrap;font-size:11px;opacity:.85;margin-top:8px;" });
      lic.onclick = () => { licBox.style.display = licBox.style.display === "none" ? "block" : "none"; };
      btnRow.append(fb, ex, lic);
      root.append(btnRow, licBox);

      // ----- wipe -----
      const wipe = h("button", { type: "button", className: "btn", textContent: "🗑 Delete all my data on this phone", style: "margin-top:12px;color:#fca5a5;border:1px solid #7f1d1d;" });
      wipe.onclick = () => {
        if (!confirm("Delete ALL PinoutAI data on this phone?\n\nThis erases your settings, API key, pairing, trip and drive logs and notes, then restarts the app.\nCopies on your home server are not touched.")) return;
        N().wipeAllData();
      };
      root.append(wipe);
    }
    draw();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) draw(); });
  };
})();
