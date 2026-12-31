// Decoders ported from PinOut OBD: adapter replies, custom sensor formulas,
// sensor tests (Mode 06) and computer info (Mode 09). No page code, so node can test it.
(() => {
  // Adapter reply (headers off) -> one byte array per message. Long CAN replies
  // arrive as a length line followed by numbered lines.
  function assemble(text) {
    const out = [];
    let parts = "", expected = 0;
    const flush = () => {
      if (parts) out.push(toBytes(expected ? parts.slice(0, expected * 2) : parts));
      parts = "";
      expected = 0;
    };
    for (const raw of String(text || "").toUpperCase().split(/[\r\n]+/)) {
      const line = raw.replace(/\s+/g, "");
      if (/^[0-9A-F]{3}$/.test(line)) { flush(); expected = parseInt(line, 16); }
      else if (/^[0-9A-F]:[0-9A-F]*$/.test(line)) parts += line.slice(2);
      else if (/^([0-9A-F]{2})+$/.test(line)) { flush(); out.push(toBytes(line)); }
    }
    flush();
    return out;
  }
  const toBytes = (hex) => (hex.match(/[0-9A-F]{2}/g) || []).map((h) => parseInt(h, 16));
  const hex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  const ascii = (bytes) => bytes.filter((b) => b >= 0x20 && b <= 0x7e).map((b) => String.fromCharCode(b)).join("").trim();

  // ---------- custom sensor formulas ----------
  // A-D are the reply's data bytes; bits()/signedbits() follow the OBDb convention
  // (bit 0 = top bit of the first byte). Integer maths uses BigInt so 32-bit values stay exact.
  function evaluate(formula, bytes) {
    const tokens = String(formula).match(/0[xX][0-9a-fA-F]+|\d+(\.\d+)?|[A-Za-z][A-Za-z0-9]*|<<|>>|[-+*/%&|^~(),]|\S/g) || [];
    let pos = 0;
    const fail = () => { throw new Error("bad formula"); };
    const peek = () => tokens[pos];
    const take = (want) => { if (want !== undefined && tokens[pos] !== want) fail(); return tokens[pos++]; };
    const whole = (v) => BigInt(Math.trunc(v));
    function level(ops, next) {
      let left = next();
      while (Object.prototype.hasOwnProperty.call(ops, peek() || "")) left = ops[take()](left, next());
      return left;
    }
    const unary = () => {
      if (peek() === "-") { take(); return -unary(); }
      if (peek() === "~") { take(); return Number(~whole(unary())); }
      return primary();
    };
    const mul = () => level({ "*": (a, b) => a * b, "/": (a, b) => a / b, "%": (a, b) => a % b }, unary);
    const add = () => level({ "+": (a, b) => a + b, "-": (a, b) => a - b }, mul);
    const shift = () => level({ "<<": (a, b) => Number(whole(a) << whole(b)), ">>": (a, b) => Number(whole(a) >> whole(b)) }, add);
    const and = () => level({ "&": (a, b) => Number(whole(a) & whole(b)) }, shift);
    const xor = () => level({ "^": (a, b) => Number(whole(a) ^ whole(b)) }, and);
    const or = () => level({ "|": (a, b) => Number(whole(a) | whole(b)) }, xor);

    const signed = (v, bits) => {
      const size = 1n << BigInt(bits), x = whole(v) & (size - 1n);
      return Number(x >= size >> 1n ? x - size : x);
    };
    function extract(offset, length, littleEndian) {
      const end = offset + length;
      if (!(offset >= 0 && length > 0 && end <= bytes.length * 8)) fail();
      let data = bytes;
      if (littleEndian && length > 8) {
        const start = Math.floor(offset / 8), stop = Math.min(start + Math.ceil(length / 8), bytes.length);
        data = bytes.slice();
        bytes.slice(start, stop).reverse().forEach((b, i) => { data[start + i] = b; });
      }
      let v = 0n;
      for (let i = offset; i < end; i++) v = (v << 1n) | BigInt((data[i >> 3] >> (7 - (i % 8))) & 1);
      return v;
    }
    function call(name, args) {
      const arg = (i) => (i < args.length ? args[i] : fail());
      const fn = name.toLowerCase();
      const fixed = /^signed(8|16|24|32)$/.exec(fn);
      if (fixed) return signed(arg(0), +fixed[1]);
      if (fn === "bits" || fn === "signedbits") {
        const length = Math.trunc(arg(1));
        const v = extract(Math.trunc(arg(0)), length, args.length > 2 && args[2] !== 0);
        return fn === "bits" ? Number(v) : Number(v >= 1n << BigInt(length - 1) ? v - (1n << BigInt(length)) : v);
      }
      return fail();
    }
    function primary() {
      const t = peek();
      if (t === undefined) return fail();
      if (/^\d/.test(t)) { take(); return Number(t); }
      if (t === "(") { take(); const v = or(); take(")"); return v; }
      if (/^[A-Za-z]/.test(t)) {
        take();
        if (peek() === "(") {
          take();
          const args = [];
          if (peek() !== ")") { args.push(or()); while (peek() === ",") { take(); args.push(or()); } }
          take(")");
          return call(t, args);
        }
        const i = "ABCD".indexOf(t.toUpperCase());
        return t.length === 1 && i >= 0 && i < bytes.length ? bytes[i] : fail();
      }
      return fail();
    }
    try {
      const value = or();
      return pos === tokens.length && Number.isFinite(value) ? value : null;
    } catch { return null; }
  }

  // Data bytes of a positive reply to a 01 / 21 / 22 request, or null.
  function replyData(request, text) {
    const want = toBytes(request.toUpperCase());
    want[0] += 0x40;
    const hit = assemble(text).find((m) => want.every((b, i) => m[i] === b));
    return hit ? hit.slice(want.length) : null;
  }

  // ---------- sensor tests (Mode 06) ----------
  // Unit-and-scaling IDs from SAE J1979: [signed, scale, unit, offset].
  const U = (scale, unit = "", offset = 0) => [false, scale, unit, offset];
  const S = (scale, unit = "") => [true, scale, unit, 0];
  const UAS = {
    0x01: U(1), 0x02: U(0.1), 0x03: U(0.01), 0x04: U(0.001), 0x05: U(0.0000305), 0x06: U(0.000305),
    0x07: U(0.25, "rpm"), 0x08: U(0.01, "km/h"), 0x09: U(1, "km/h"), 0x0a: U(0.122, "mV"), 0x0b: U(0.001, "V"),
    0x0c: U(0.01, "V"), 0x0d: U(0.00390625, "mA"), 0x0e: U(0.001, "A"), 0x0f: U(0.01, "A"), 0x10: U(1, "ms"),
    0x11: U(100, "ms"), 0x12: U(1, "s"), 0x13: U(1, "mΩ"), 0x14: U(1, "Ω"), 0x15: U(1, "kΩ"),
    0x16: U(0.1, "°C", -40), 0x17: U(0.01, "kPa"), 0x18: U(0.0117, "kPa"), 0x19: U(0.079, "kPa"), 0x1a: U(1, "kPa"),
    0x1b: U(10, "kPa"), 0x1c: U(0.01, "°"), 0x1d: U(0.5, "°"), 0x1e: U(0.0000305), 0x1f: U(0.05), 0x20: U(0.00390625),
    0x21: U(1, "mHz"), 0x22: U(1, "Hz"), 0x23: U(1, "kHz"), 0x24: U(1, "counts"), 0x25: U(1, "km"),
    0x26: U(0.1, "mV/ms"), 0x27: U(0.01, "g/s"), 0x28: U(1, "g/s"), 0x29: U(0.25, "Pa/s"), 0x2a: U(0.001, "kg/h"),
    0x2b: U(1, "switches"), 0x2c: U(0.01, "g/cyl"), 0x2d: U(0.01, "mg/stroke"), 0x2f: U(0.01, "%"),
    0x30: U(0.001526, "%"), 0x31: U(0.001, "L"), 0x32: U(0.0000305, "in"), 0x33: U(0.00024414), 0x34: U(1, "min"),
    0x35: U(10, "ms"), 0x36: U(0.01, "g"), 0x37: U(0.1, "g"), 0x38: U(1, "g"), 0x39: U(0.01, "%", -327.68),
    0x3a: U(0.001, "g"), 0x3b: U(0.0001, "g"), 0x3c: U(0.1, "µs"), 0x3d: U(0.01, "mA"), 0x3e: U(0.00006103516, "mm²"),
    0x3f: U(0.01, "L"), 0x40: U(1, "ppm"), 0x41: U(0.01, "µA"),
    0x81: S(1), 0x82: S(0.1), 0x83: S(0.01), 0x84: S(0.001), 0x85: S(0.0000305), 0x86: S(0.000305), 0x87: S(1, "ppm"),
    0x8a: S(0.122, "mV"), 0x8b: S(0.001, "V"), 0x8c: S(0.01, "V"), 0x8d: S(0.00390625, "mA"), 0x8e: S(0.001, "A"),
    0x90: S(1, "ms"), 0x96: S(0.1, "°C"), 0x99: S(0.1, "kPa"), 0x9c: S(0.01, "°"), 0x9d: S(0.5, "°"),
    0xa8: S(1, "g/s"), 0xa9: S(0.25, "Pa/s"), 0xad: S(0.01, "mg/stroke"), 0xae: S(0.1, "mg/stroke"),
    0xaf: S(0.01, "%"), 0xb0: S(0.003052, "%"), 0xb1: S(2, "mV/s"), 0xfc: S(0.01, "kPa"), 0xfd: S(0.001, "kPa"), 0xfe: S(0.25, "Pa"),
  };
  const TEST_NAMES = [null, "Rich-to-lean sensor threshold voltage", "Lean-to-rich sensor threshold voltage",
    "Low sensor voltage for switch time", "High sensor voltage for switch time", "Rich-to-lean sensor switch time",
    "Lean-to-rich sensor switch time", "Minimum sensor voltage", "Maximum sensor voltage", "Time between sensor transitions",
    "Sensor period", "Misfire count, last 10 drives average", "Misfire count, this drive"];
  const h2 = (n) => "$" + n.toString(16).padStart(2, "0").toUpperCase();

  function monitorName(mid) {
    const group = (base, size) => mid > base && mid <= base + size ? mid - base : 0;
    const o2 = (n) => `Bank ${Math.floor((n - 1) / 4) + 1} Sensor ${((n - 1) % 4) + 1}`;
    let n;
    if ((n = group(0x00, 16))) return "O2 sensor " + o2(n);
    if ((n = group(0x20, 4))) return "Catalyst bank " + n;
    if ((n = group(0x30, 4))) return "EGR bank " + n;
    if ((n = group(0x34, 4))) return "Variable valve timing bank " + n;
    const evap = { 0x39: "EVAP (cap off / 0.150\")", 0x3a: "EVAP (0.090\")", 0x3b: "EVAP (0.040\")", 0x3c: "EVAP (0.020\")", 0x3d: "Purge flow" };
    if (evap[mid]) return evap[mid];
    if ((n = group(0x40, 16))) return "O2 heater " + o2(n);
    if ((n = group(0x60, 4))) return "Heated catalyst bank " + n;
    if ((n = group(0x70, 4))) return "Secondary air " + n;
    if ((n = group(0x80, 4))) return "Fuel system bank " + n;
    if (mid === 0x85 || mid === 0x86) return "Boost control bank " + (mid - 0x84);
    if (mid === 0xa1) return "Misfire, general";
    if ((n = group(0xa1, 12))) return "Misfire, cylinder " + n;
    return "Monitor " + h2(mid);
  }

  // Which monitor IDs the reply to 06<query> lists. K-line cars add one filler byte.
  function supportedMids(messages, query, can) {
    const out = [];
    for (const m of messages) {
      const at = can ? 2 : 3;
      if (m[0] !== 0x46 || m[1] !== query || m.length < at + 4) continue;
      for (let byte = 0; byte < 4; byte++) {
        for (let bit = 0; bit < 8; bit++) {
          const id = query + byte * 8 + bit + 1;
          if (m[at + byte] & (0x80 >> bit) && !out.includes(id)) out.push(id);
        }
      }
    }
    return out;
  }

  function scaled(uas, raw) {
    const u = UAS[uas];
    if (!u) return "$" + raw.toString(16).padStart(4, "0").toUpperCase();
    const v = (u[0] && raw >= 0x8000 ? raw - 0x10000 : raw) * u[1] + u[3];
    const places = Math.min(4, Math.max(0, Math.ceil(-Math.log10(u[1]))));
    return v.toFixed(places) + (u[2] ? " " + u[2] : "");
  }

  // CAN reports nine bytes a test: monitor, test, unit, value, low limit, high limit.
  function canResults(messages, mid) {
    const out = [];
    for (const m of messages) {
      if (m[0] !== 0x46) continue;
      for (let i = 1; i + 9 <= m.length; i += 9) {
        if (m[i] !== mid) continue;
        const [tid, uas] = [m[i + 1], m[i + 2]];
        const [value, low, high] = [3, 5, 7].map((k) => (m[i + k] << 8) | m[i + k + 1]);
        const isSigned = UAS[uas] ? UAS[uas][0] : uas >= 0x80;
        const s = (r) => (isSigned && r >= 0x8000 ? r - 0x10000 : r);
        out.push({
          name: TEST_NAMES[tid] || (tid >= 0x80 ? "Maker test " : "Test ") + h2(tid),
          value: scaled(uas, value), limits: `${scaled(uas, low)} to ${scaled(uas, high)}`,
          passed: uas === 0x2e ? null : s(value) >= s(low) && s(value) <= s(high),
        });
      }
    }
    return out;
  }

  // K-line / J1850 cars report raw counts: test, component, value, one limit (min or max).
  function legacyResults(messages, tid) {
    const out = [];
    for (const m of messages) {
      if (m[0] !== 0x46 || m[1] !== tid || m.length < 7) continue;
      const isMin = (m[2] & 0x80) !== 0, value = (m[3] << 8) | m[4], limit = (m[5] << 8) | m[6];
      out.push({ name: `Component ${h2(m[2] & 0x7f)}`, value: String(value), limits: `${isMin ? "at least" : "at most"} ${limit}`,
        passed: isMin ? value >= limit : value <= limit });
    }
    return out;
  }

  // ---------- computer info (Mode 09) ----------
  function ecuItems(text, type, size) {
    const messages = assemble(text).filter((m) => m[0] === 0x49 && m[1] === type);
    if (!messages.length) return [];
    let data;
    // K-line sends several short lines numbered 1, 2, 3…; CAN sends one message with a count.
    if (messages.length > 1 && messages.every((m) => m.length <= 7)) {
      data = messages.sort((a, b) => a[2] - b[2]).flatMap((m) => m.slice(3));
    } else data = messages.flatMap((m) => m.slice(3));
    const out = [];
    for (let i = 0; i + size <= data.length; i += size) out.push(data.slice(i, i + size));
    return out;
  }
  const ecuInfo = (calidText, cvnText, nameText) => ({
    calibrationIds: ecuItems(calidText, 0x04, 16).map(ascii).filter(Boolean),
    checksums: ecuItems(cvnText, 0x06, 4).map(hex),
    name: ascii(ecuItems(nameText, 0x0a, 20)[0] || []),
  });

  // ---------- CAN broadcast signals (DBC definitions) ----------
  // Raw value of one signal. Intel counts bits up from the low end; Motorola names the
  // top bit and runs down through the following bytes.
  function rawSignal(sig, data) {
    let v = 0n;
    if (sig.intel) {
      if (sig.start + sig.len > data.length * 8) return null;
      for (let i = sig.len - 1; i >= 0; i--) {
        const bit = sig.start + i;
        v = (v << 1n) | BigInt((data[bit >> 3] >> (bit % 8)) & 1);
      }
    } else {
      const first = Math.floor(sig.start / 8) * 8 + 7 - (sig.start % 8);
      if (first + sig.len > data.length * 8) return null;
      for (let i = first; i < first + sig.len; i++) v = (v << 1n) | BigInt((data[i >> 3] >> (7 - (i % 8))) & 1);
    }
    if (sig.signed && v >= 1n << BigInt(sig.len - 1)) v -= 1n << BigInt(sig.len);
    return Number(v);
  }

  // Readings in one frame. Some messages reuse the same bytes under a selector (multiplexing).
  function decodeFrame(message, data) {
    const selector = message.signals.find((s) => s.mux === "M");
    const selected = selector ? rawSignal(selector, data) : null;
    const out = [];
    for (const s of message.signals) {
      if (s.mux && s.mux !== "M" && Number(s.mux.slice(1).replace("M", "")) !== selected) continue;
      const raw = rawSignal(s, data);
      if (raw === null) continue;
      const value = Math.round((raw * s.factor + s.offset) * 10000) / 10000;
      const text = s.values && s.values[raw] !== undefined ? s.values[raw] : `${value}${s.unit ? " " + s.unit : ""}`;
      out.push({ name: s.name, value, unit: s.unit, text });
    }
    return out;
  }

  // Which definition file fits what was heard: the share of addresses it knows at the right length.
  function rankDbcs(files, heard) {
    const addresses = [...heard];
    return files.map((f) => {
      const known = new Map(f.ids.map(([id, dlc]) => [id, dlc]));
      const hits = addresses.filter(([id, dlc]) => known.get(id) === dlc).length;
      return { name: f.name, label: f.label, hits, share: addresses.length ? hits / addresses.length : 0 };
    }).filter((f) => f.hits > 0).sort((a, b) => b.share - a.share || b.hits - a.hits || a.label.localeCompare(b.label));
  }

  // Monitor output ("1A0 10 22 33", or four ID bytes first for long addresses) -> frames.
  function parseFrames(text) {
    const out = [];
    for (const line of String(text || "").toUpperCase().split(/[\r\n]+/)) {
      const parts = line.trim().split(/\s+/);
      const long = parts[0]?.length === 2;
      const id = long ? parts.slice(0, 4).join("") : parts[0];
      const data = parts.slice(long ? 4 : 1);
      if (!(long ? /^[0-9A-F]{8}$/ : /^[0-9A-F]{3}$/).test(id || "") || !data.length || !data.every((b) => /^[0-9A-F]{2}$/.test(b))) continue;
      out.push({ id: parseInt(id, 16), text: id, data: data.map((b) => parseInt(b, 16)) });
    }
    return out;
  }

  const all = { rawSignal, decodeFrame, rankDbcs, parseFrames, assemble, hex, ascii, evaluate, replyData, monitorName, supportedMids, canResults, legacyResults, ecuInfo };
  if (typeof window !== "undefined") window.mvDecode = all;
  if (typeof module !== "undefined") module.exports = all;
})();
