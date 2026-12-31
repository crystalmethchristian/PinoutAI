/* PinoutAI first-run screens: (1) plain-words terms you must accept, (2) "how should PinoutAI think?" chooser.
   Shared by the server page (terms only) and the standalone page (terms + chooser). */
(function () {
  const TERMS_KEY = "pai_terms_v1", BRAIN_KEY = "pai_brain_v1";
  const css = "position:fixed;inset:0;z-index:99999;background:#0b0f17;color:#e5e7eb;overflow:auto;padding:22px 18px;font-family:system-ui,sans-serif;";
  function overlay(inner) {
    const o = document.createElement("div");
    o.style.cssText = css;
    const box = document.createElement("div");
    box.style.cssText = "max-width:520px;margin:0 auto;";
    box.append(inner);
    o.append(box);
    document.body.append(o);
    return o;
  }
  const el = (tag, style, text) => { const e = document.createElement(tag); if (style) e.style.cssText = style; if (text) e.textContent = text; return e; };

  function terms(done) {
    const wrap = el("div");
    wrap.append(el("h2", "margin:0 0 10px", "Before you start"));
    const ul = el("ul", "line-height:1.5;padding-left:20px;font-size:15px;");
    for (const t of [
      "PinoutAI is an experimental tool, not a mechanic.",
      "Never use it while driving. Stop, or let a passenger use it.",
      "Readings and AI explanations can be wrong. Do not rely on them for safety decisions (brakes, airbags, overheating, fuel).",
      "Clearing codes or running tests changes your car. Those commands are off until you turn them on in Privacy & security.",
      "Your data stays on your phone unless you choose an AI service or a home server. See Privacy & security for exactly what is sent.",
      "This is a test build and comes with no warranty. You use it at your own risk.",
    ]) ul.append(el("li", "margin:6px 0", t));
    wrap.append(ul);
    const lab = el("label", "display:flex;gap:10px;align-items:flex-start;margin:14px 0;font-size:15px;");
    const cb = document.createElement("input"); cb.type = "checkbox"; cb.style.cssText = "width:22px;height:22px;margin-top:2px;";
    lab.append(cb, el("span", "", "I understand and accept these points."));
    const go = el("button", "padding:12px 18px;border-radius:10px;border:0;background:#2563eb;color:#fff;font-size:16px;opacity:.45;", "Continue");
    go.disabled = true;
    cb.onchange = () => { go.disabled = !cb.checked; go.style.opacity = cb.checked ? "1" : ".45"; };
    wrap.append(lab, go);
    const o = overlay(wrap);
    go.onclick = () => { localStorage.setItem(TERMS_KEY, String(Date.now())); o.remove(); done(); };
  }

  function chooser(actions) {
    const wrap = el("div");
    wrap.append(el("h2", "margin:0 0 6px", "How should PinoutAI think?"), el("div", "opacity:.8;margin-bottom:14px;font-size:14px;", "You can change this any time in the setup drawer."));
    const o = overlay(wrap);
    const card = (icon, title, sub, fn) => {
      const b = el("button", "display:block;width:100%;text-align:left;margin:10px 0;padding:14px;border-radius:12px;border:1px solid #1f2937;background:#111827;color:#e5e7eb;font-size:15px;");
      b.append(el("div", "font-weight:600;font-size:16px;", icon + " " + title), el("div", "opacity:.75;font-size:13px;margin-top:3px;", sub));
      b.onclick = () => { localStorage.setItem(BRAIN_KEY, title); o.remove(); fn(); };
      wrap.append(b);
    };
    card("🔑", "My own API key", "OpenAI, OpenRouter, Gemini, Groq or your own server. Needs internet.", actions.apiKey);
    card("📷", "Connect my agent", "Scan the QR code from your own agent server (Hermes or similar).", actions.homeAgent);
    card("🧪", "Just look around", "Try the demo car, no adapter or account needed.", actions.demo);
  }

  window.PinoutOnboarding = {
    run(actions) {
      const afterTerms = () => { if (actions && !localStorage.getItem(BRAIN_KEY)) chooser(actions); };
      if (!localStorage.getItem(TERMS_KEY)) terms(afterTerms); else afterTerms();
    },
  };
})();
