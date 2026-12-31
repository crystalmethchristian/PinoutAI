#!/usr/bin/env python3
"""Builds can.db (CAN broadcast signal definitions) from a checkout of commaai/opendbc (MIT).

Only reads the .dbc text files; nothing from the checkout is run. Files that
opendbc generates from shared parts are assembled here the same way: each
`CM_ "IMPORT x.dbc";` line pulls in that file from the same folder.

    python3 -I import_opendbc.py /path/to/opendbc  [can.db]
"""
import json
import re
import shutil
import sqlite3
import sys
from pathlib import Path

IMPORT = re.compile(r'^CM_ "IMPORT (.*?)";\s*$', re.M)
MESSAGE = re.compile(r"^BO_ (\d+) (\w+)\s*:\s*(\d+)")
SIGNAL = re.compile(
    r'^\s+SG_ (\w+)\s*(M|m\d+M?)?\s*:\s*(\d+)\|(\d+)@([01])([+-])\s*\(([^,]+),([^)]+)\)\s*\[[^\]]*\]\s*"([^"]*)"')
VALUES = re.compile(r"^VAL_ (\d+) (\w+) (.*?)\s*;\s*$")
PAIR = re.compile(r'(-?\d+) "([^"]*)"')
# Radar and camera object lists sit on private buses; message counters and checksums are noise.
SKIP_FILE = re.compile(r"radar|object|_adas|^ESR|^FORD_CADS|^comma_body", re.I)
SKIP_SIGNAL = re.compile(r"COUNTER|CHECKSUM|^CHKSUM|_CRC|^CRC", re.I)


def read_with_imports(path: Path, seen: set[str] | None = None) -> str:
    seen = set() if seen is None else seen
    text = path.read_text(encoding="utf-8", errors="replace")
    parts = []
    for name in IMPORT.findall(text):
        target = path.parent / Path(name).name  # same folder only
        if target.name not in seen and target.is_file():
            seen.add(target.name)
            parts.append(read_with_imports(target, seen))
    return "\n".join(parts + [text])


def parse(text: str):
    messages, signals, values = {}, [], {}
    frame = None
    for line in text.split("\n"):
        if m := MESSAGE.match(line):
            raw = int(m.group(1))
            frame = raw
            extended = bool(raw & 0x80000000)
            ident = raw & 0x1FFFFFFF
            # 3221225472 is the DBC placeholder for "signals in no message".
            if raw == 3221225472 or (not extended and ident > 0x7FF):
                frame = None
                continue
            messages[raw] = (ident, int(extended), m.group(2), int(m.group(3)))
        elif (m := SIGNAL.match(line)) and frame is not None:
            name, mux, start, length, order, sign, factor, offset, unit = m.groups()
            signals.append((frame, name, int(start), int(length), int(order == "1"), int(sign == "-"),
                            float(factor), float(offset), unit, mux or ""))
        elif m := VALUES.match(line):
            labels = {int(v): t for v, t in PAIR.findall(m.group(3))}
            if labels:
                values[(int(m.group(1)), m.group(2))] = labels
        elif not line.startswith(" "):
            frame = None
    return messages, signals, values


def label(stem: str) -> str:
    words = [w for w in re.sub(r"_(can|generated)$", "", stem).split("_") if w]
    keep = {"gm": "GM", "vw": "VW", "bmw": "BMW", "psa": "PSA", "fca": "FCA", "mg": "MG", "gwm": "GWM", "byd": "BYD",
            "pt": "powertrain", "crv": "CR-V", "rdx": "RDX", "ilx": "ILX", "mqb": "MQB", "pq": "PQ", "mlb": "MLB"}
    return " ".join(keep.get(w.lower(), w if any(c.isdigit() for c in w) else w.capitalize()) for w in words)


def files(root: Path):
    dbc = root / "opendbc" / "dbc"
    for path in sorted(dbc.glob("*.dbc")) + sorted((dbc / "generator").rglob("*.dbc")):
        if not path.name.startswith("_") and not SKIP_FILE.search(path.stem):
            yield path


def build(root: Path, out: Path) -> tuple[int, int, int]:
    tmp = out.with_suffix(".tmp")
    tmp.unlink(missing_ok=True)
    db = sqlite3.connect(tmp)
    db.executescript("""
        create table dbc(name text primary key, label text);
        create table msg(dbc text, key integer, id integer, ext integer, name text, dlc integer);
        create table sig(dbc text, key integer, name text, start integer, len integer, intel integer, signed integer,
                         factor real, offset real, unit text, mux text, vals text);
        create index msg_dbc on msg(dbc); create index sig_dbc on sig(dbc);
    """)
    totals = [0, 0, 0]
    done = set()
    for path in files(root):
        if path.stem in done:
            continue
        messages, signals, values = parse(read_with_imports(path))
        rows = [(path.stem, k, n, st, ln, intel, signed, f, o, u, mux,
                 json.dumps(values[(k, n)]) if (k, n) in values else "")
                for k, n, st, ln, intel, signed, f, o, u, mux in signals
                if k in messages and not SKIP_SIGNAL.search(n) and 0 < ln <= 64 and st < 512]
        used = {r[1] for r in rows}
        if not rows:
            continue
        done.add(path.stem)
        db.execute("insert into dbc values(?,?)", (path.stem, label(path.stem)))
        db.executemany("insert into msg values(?,?,?,?,?,?)", [(path.stem, k, *messages[k]) for k in sorted(used)])
        db.executemany("insert into sig values(?,?,?,?,?,?,?,?,?,?,?,?)", rows)
        totals[0] += 1
        totals[1] += len(used)
        totals[2] += len(rows)
    db.commit()
    db.close()
    tmp.replace(out)
    if (root / "LICENSE").is_file():
        shutil.copy(root / "LICENSE", out.with_name("can.db.LICENSE-opendbc.txt"))
    return tuple(totals)


if __name__ == "__main__":
    source = Path(sys.argv[1])
    target = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().with_name("can.db")
    print("%d files, %d messages, %d signals" % build(source, target))
