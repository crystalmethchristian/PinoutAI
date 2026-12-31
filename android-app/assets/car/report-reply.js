/* "Report this reply": every AI answer gets a small report button (Google Play's AI-content policy asks for this).
   The report is saved on the phone; it goes to the user's paired server if there is one, and the user can share it. */
(function () {
  const KEY = "pai_reports_v1";
  const REASONS = [
    ["harmful", "Harmful or dangerous advice"],
    ["wrong", "Wrong information about my car"],
    ["offensive", "Offensive or inappropriate"],
    ["other", "Something else"],
  ];
  const st = document.createElement("style");
  st.textContent = ".pai-rpt{display:block;margin:-2px 0 8px 10px;font-size:11px;opacity:.55;background:none;border:0;color:inherit;cursor:pointer;padding:2px 4px}.pai-rpt:hover,.pai-rpt:focus{opacity:1}" +
    ".pai-rpt-ov{position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".pai-rpt-box{background:#111827;color:#e5e7eb;border:1px solid #1f2937;border-radius:14px;padding:16px;max-width:420px;width:100%;font-family:system-ui,sans-serif;font-size:14px}";
  document.head.appendChild(st);

  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };
  const text = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");

  function previousUserText(bubble) {
    let p = bubble.previousElementSibling;
    for (let i = 0; i < 12 && p; i++, p = p.previousElementSibling) if (p.classList && p.classList.contains("user")) return text(p);
    return "";
  }

  function openDialog(bubble, btn) {
    const reply = text(bubble).slice(0, 1500), question = previousUserText(bubble).slice(0, 600);
    const ov = document.createElement("div"); ov.className = "pai-rpt-ov";
    const box = document.createElement("div"); box.className = "pai-rpt-box"; ov.append(box);
    box.innerHTML = "<b style='font-size:16px'>Report this reply</b><div style='opacity:.75;margin:6px 0 10px'>What is wrong with it?</div>";
    let picked = "wrong";
    for (const [id, label] of REASONS) {
      const l = document.createElement("label"); l.style.cssText = "display:flex;gap:8px;margin:6px 0;align-items:center";
      const r = document.createElement("input"); r.type = "radio"; r.name = "paiRpt"; r.checked = id === picked; r.onchange = () => { picked = id; };
      l.append(r, document.createTextNode(label)); box.append(l);
    }
    const note = document.createElement("textarea"); note.rows = 2; note.placeholder = "Optional: tell us more"; note.style.cssText = "width:100%;margin:8px 0;background:#0b0f17;color:inherit;border:1px solid #1f2937;border-radius:8px;padding:6px";
    const info = document.createElement("div"); info.style.cssText = "font-size:11px;opacity:.7;margin-bottom:10px";
    info.textContent = "Saved on this phone. It is only sent if you share it, or to your own paired server. Nothing goes to the app's developer automatically.";
    const row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap";
    const mk = (t, primary) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.style.cssText = "padding:8px 12px;border-radius:8px;border:0;color:#fff;background:" + (primary ? "#2563eb" : "#374151"); return b; };
    const cancel = mk("Cancel"), send = mk("Report", true);
    row.append(cancel, send); box.append(note, info, row);
    document.body.append(ov);
    cancel.onclick = () => ov.remove();
    send.onclick = async () => {
      const rep = { ts: new Date().toISOString(), reason: picked, note: note.value.trim().slice(0, 500), question, reply, model: (document.getElementById("modelPickerLabel") || {}).textContent || "" };
      const all = saved(); all.push(rep); localStorage.setItem(KEY, JSON.stringify(all.slice(-50)));
      let toServer = false;
      try {
        const api = window.PinoutAgent && window.PinoutAgent.config && window.PinoutAgent.config.serverApi;
        if (api) { const r = await fetch(api("api/report"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rep) }); toServer = r.ok; }
      } catch (_) {}
      btn.textContent = "⚑ Reported, thank you"; btn.disabled = true; bubble.style.opacity = ".6";
      box.innerHTML = "<b>Thank you.</b><div style='margin:8px 0;opacity:.8'>Your report was saved" + (toServer ? " and sent to your server" : " on this phone") + ".</div>";
      const done = mk("Close", true), share = mk("Share the report");
      const r2 = document.createElement("div"); r2.style.cssText = "display:flex;gap:8px;justify-content:flex-end"; r2.append(share, done); box.append(r2);
      done.onclick = () => ov.remove();
      share.onclick = () => {
        const body = "PinoutAI reply report\nReason: " + rep.reason + (rep.note ? "\nNote: " + rep.note : "") + "\nModel: " + rep.model + "\n\nQuestion: " + rep.question + "\n\nReply: " + rep.reply;
        if (window.PinoutNative && PinoutNative.shareText) PinoutNative.shareText("PinoutAI reply report", body); else navigator.clipboard && navigator.clipboard.writeText(body);
      };
    };
  }

  function decorate(bubble) {
    if (bubble.dataset.rpt || !bubble.parentNode) return;
    bubble.dataset.rpt = "1";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "pai-rpt"; btn.textContent = "⚑ Report this reply";
    btn.setAttribute("aria-label", "Report this AI reply");
    btn.onclick = () => openDialog(bubble, btn);
    btn._for = bubble;
    bubble.after(btn);
  }

  function scan() {
    for (const b of document.querySelectorAll(".msg.assistant, .msg.asst")) decorate(b);
    for (const btn of document.querySelectorAll(".pai-rpt")) if (btn._for && !btn._for.isConnected) btn.remove();
  }
  let t = null;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 150); }).observe(document.body, { childList: true, subtree: true });
  scan();
  window.PinoutReports = { all: saved };
})();
