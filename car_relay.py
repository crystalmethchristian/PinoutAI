"""Phone-initiated tunnel to the OBD bridge on the phone (no adb, no Termux).

The OBD bridge app listens on 127.0.0.1:8765 *on the phone*. The PinOut AI page
running in the phone's WebView long-polls this server, picks up queued bridge
requests, runs them against the local bridge and posts the answers back.

Server code keeps talking plain HTTP to OBD_BASE (127.0.0.1:5559, a small shim in
this process). The shim sends each request through the phone when the app has polled
recently, and otherwise falls back to the old adb forward on 127.0.0.1:5557.

Only reads and the OBD config are relayed. Clearing codes, actuator tests, adapter
changes and trip deletion are never relayed.
"""
from __future__ import annotations

import json
import queue
import threading
import time
import urllib.error
import urllib.request
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Optional

SHIM_HOST = "127.0.0.1"
SHIM_PORT = 5559
OBD_BASE = f"http://{SHIM_HOST}:{SHIM_PORT}"
ADB_FORWARD = "http://127.0.0.1:5557"   # old path: adb forward 5557 -> phone:8765
ACTIVE_WINDOW_S = 45.0                  # the app long-polls every ~25 s
DEFAULT_TIMEOUT_S = 12.0

# Paths the server may reach through the app. Everything else is refused.
_GET_OK = (
    "/status", "/snapshot", "/dtcs", "/readiness", "/freezeframe", "/query", "/series",
    "/trends", "/drive", "/vehicle", "/config", "/trips", "/code-alert",
    "/ford", "/selftest", "/module-scan", "/diag", "/write", "/write-log",
    # Core-service (phone :8766) read-only lookups — the relay tries 8765 then 8766.
    "/dtc-lookup", "/dtc-search", "/brand-signals",
)
_GET_DENY = ("/trips/delete", "/trips/finish", "/trips/import")
_POST_OK = ("/config",)
APP_START = "/__app/start"
APP_STOP = "/__app/stop"

_q: "queue.Queue[dict[str, Any]]" = queue.Queue()
_lock = threading.Lock()
_waiters: dict[str, dict[str, Any]] = {}
_last_poll = 0.0
_started = False


def _match_prefix(path: str, prefixes: tuple[str, ...]) -> bool:
    return any(path == pre or path.startswith(pre + "/") for pre in prefixes)


def allowed(method: str, path: str) -> bool:
    p = path.split("?", 1)[0]
    if p in (APP_START, APP_STOP):
        return method == "POST"
    if method == "GET":
        return _match_prefix(p, _GET_OK) and not _match_prefix(p, _GET_DENY)
    if method == "POST":
        return p in _POST_OK
    return False


def mark_poll() -> None:
    global _last_poll
    _last_poll = time.time()


def relay_active() -> bool:
    return (time.time() - _last_poll) < ACTIVE_WINDOW_S


def status() -> dict[str, Any]:
    return {"active": relay_active(), "last_poll_s": round(time.time() - _last_poll, 1) if _last_poll else None}


def submit(method: str, path: str, body: str = "", timeout: float = DEFAULT_TIMEOUT_S) -> tuple[int, str]:
    """Queue one bridge request for the phone and wait for its answer."""
    if not allowed(method, path):
        return 403, json.dumps({"ok": False, "error": "Not allowed through the phone relay"})
    rid = uuid.uuid4().hex
    waiter = {"event": threading.Event(), "status": 504, "body": json.dumps({"ok": False, "error": "Phone did not answer"})}
    with _lock:
        _waiters[rid] = waiter
    _q.put({"id": rid, "method": method, "path": path, "body": body, "t": time.time(), "timeout": timeout})
    try:
        waiter["event"].wait(timeout)
    finally:
        with _lock:
            _waiters.pop(rid, None)
    return int(waiter["status"]), str(waiter["body"])


def next_request(wait_s: float = 25.0) -> Optional[dict[str, Any]]:
    """Called by the app's poll. Skips requests whose caller already gave up."""
    mark_poll()
    end = time.time() + wait_s
    while True:
        left = end - time.time()
        if left <= 0:
            return None
        try:
            req = _q.get(timeout=min(left, 5.0))
        except queue.Empty:
            mark_poll()
            continue
        with _lock:
            alive = req["id"] in _waiters
        if alive and time.time() - req["t"] < req["timeout"]:
            return {k: req[k] for k in ("id", "method", "path", "body")}


def deliver(rid: str, status_code: int, body: str) -> bool:
    mark_poll()
    with _lock:
        w = _waiters.get(rid)
    if not w:
        return False
    w["status"], w["body"] = int(status_code), body
    w["event"].set()
    return True


def _adb_forward(method: str, path: str, body: bytes, timeout: float) -> tuple[int, bytes]:
    req = urllib.request.Request(ADB_FORWARD + path, data=body if method == "POST" else None, method=method,
                                 headers={"Content-Type": "application/json", "User-Agent": "obd-app/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as e:
        return 502, json.dumps({"ok": False, "error": f"Phone not reachable: {e.__class__.__name__}"}).encode()


class _Shim(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def log_message(self, *a: Any) -> None:  # quiet
        pass

    def _handle(self, method: str) -> None:
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n) if 0 < n < 65536 else b""
        if relay_active():
            code, text = submit(method, self.path, body.decode("utf-8", "replace"))
            data = text.encode("utf-8")
        else:
            code, data = _adb_forward(method, self.path, body, 8.0)
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass  # caller gave up (short timeout)

    def do_GET(self) -> None:
        self._handle("GET")

    def do_POST(self) -> None:
        self._handle("POST")


def start_shim() -> None:
    global _started
    if _started:
        return
    _started = True
    try:
        srv = ThreadingHTTPServer((SHIM_HOST, SHIM_PORT), _Shim)
    except OSError as e:
        print(f"[car_relay] shim not started: {e}", flush=True)
        return
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, name="car-relay-shim", daemon=True).start()
    print(f"[car_relay] shim on {OBD_BASE}", flush=True)
