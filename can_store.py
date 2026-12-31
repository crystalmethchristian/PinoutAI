"""Serves the CAN definitions in can.db (built by import_opendbc.py)."""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

PATH = Path(__file__).resolve().with_name("can.db")


def _db() -> sqlite3.Connection:
    return sqlite3.connect(f"file:{PATH}?mode=ro", uri=True)


def index() -> dict[str, Any]:
    """Every definition file with the frame IDs it knows, for matching against what was heard."""
    if not PATH.exists():
        return {"ok": False, "error": "No CAN definitions installed", "files": []}
    with _db() as db:
        files = {name: {"name": name, "label": label, "ids": []} for name, label in db.execute("select * from dbc order by label")}
        for name, ident, dlc in db.execute("select dbc, id, dlc from msg"):
            files[name]["ids"].append([ident, dlc])
    return {"ok": True, "files": list(files.values())}


def definitions(name: str) -> dict[str, Any]:
    if not PATH.exists():
        return {"ok": False, "messages": []}
    with _db() as db:
        messages = {key: {"id": ident, "ext": ext, "name": n, "dlc": dlc, "signals": []}
                    for key, ident, ext, n, dlc in db.execute("select key,id,ext,name,dlc from msg where dbc=?", (name,))}
        for row in db.execute("select key,name,start,len,intel,signed,factor,offset,unit,mux,vals from sig where dbc=?", (name,)):
            key, n, start, length, intel, signed, factor, offset, unit, mux, vals = row
            messages[key]["signals"].append({
                "name": n, "start": start, "len": length, "intel": intel, "signed": signed, "factor": factor,
                "offset": offset, "unit": unit, "mux": mux, "values": json.loads(vals) if vals else None,
            })
    return {"ok": bool(messages), "name": name, "messages": list(messages.values())}
