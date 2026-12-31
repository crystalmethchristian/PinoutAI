"""Phone pairing by QR code.

Flow: the owner opens /pair on the server (tailnet or localhost only unless they hold a token), which shows a QR code
holding a ONE-TIME code (valid 5 minutes). The phone scans it and POSTs the code to /api/pair/redeem, which returns a
token that belongs to that phone only. Tokens are stored hashed, can be listed and revoked one by one, and work
exactly like the old shared token (cookie, x-voice-token or Bearer).
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import threading
import time
from pathlib import Path
from typing import Optional

STORE = Path(__file__).parent / ".device_tokens.json"
_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"   # no look-alike characters
CODE_TTL_S = 300
_lock = threading.Lock()
_codes: dict[str, float] = {}
_attempts: list[float] = []


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _load() -> list[dict]:
    try:
        return json.loads(STORE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save(devs: list[dict]) -> None:
    tmp = STORE.with_suffix(".tmp")
    fd = os.open(str(tmp), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(devs, f)
    tmp.replace(STORE)


def new_code() -> dict:
    code = "".join(secrets.choice(_ALPHABET) for _ in range(10))
    with _lock:
        now = time.time()
        for k in [k for k, v in _codes.items() if v < now]:
            _codes.pop(k, None)
        _codes[code] = now + CODE_TTL_S
    return {"code": code, "expires_s": CODE_TTL_S}


def redeem(code: str, name: str) -> Optional[str]:
    """Returns a new device token, or None. At most 10 attempts per minute across all callers."""
    code = (code or "").strip().upper()
    with _lock:
        now = time.time()
        _attempts[:] = [t for t in _attempts if t > now - 60]
        if len(_attempts) >= 10:
            return None
        _attempts.append(now)
        exp = _codes.pop(code, 0)          # one-time: removed whether or not it is still valid
        if not exp or exp < now:
            return None
        token = secrets.token_urlsafe(32)
        devs = _load()
        devs.append({"id": secrets.token_hex(4), "name": (name or "phone")[:60], "hash": _hash(token), "created": int(now)})
        _save(devs)
        return token


def valid_token(token: str) -> bool:
    if not token:
        return False
    h = _hash(token)
    return any(hmac.compare_digest(h, d.get("hash", "")) for d in _load())


def devices() -> list[dict]:
    return [{"id": d["id"], "name": d["name"], "created": d["created"]} for d in _load()]


def revoke(dev_id: str) -> bool:
    with _lock:
        devs = _load()
        keep = [d for d in devs if d.get("id") != dev_id]
        if len(keep) == len(devs):
            return False
        _save(keep)
        return True
