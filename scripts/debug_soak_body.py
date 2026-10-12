"""Debug: one stream + one nonstream through the smoke stack, full bodies."""

import json
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

REPO = Path("/home/z/my-project/gateway/base")
sys.path.insert(0, str(REPO))
sys.path.insert(0, "/home/z/my-project/scripts")

import httpx  # noqa: E402
import uvicorn  # noqa: E402
from smoke_soak import STUB_PORT, ROUTER_PORT, TEST_KEY, build_stub  # noqa: E402
import importlib.util  # noqa: E402
import os  # noqa: E402
import yaml  # noqa: E402

_spec = importlib.util.spec_from_file_location(
    "capture_golden", REPO / "tools" / "capture_golden.py")
_cg = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_cg)

stub = uvicorn.Server(uvicorn.Config(
    build_stub(), host="127.0.0.1", port=STUB_PORT,
    log_level="error", access_log=False))
threading.Thread(target=stub.run, daemon=True).start()
time.sleep(0.8)

tmp = Path(tempfile.mkdtemp(prefix="soak-debug-"))
for fname in _cg.RUNTIME_FILES:
    shutil.copy2(REPO / fname, tmp / fname)
config = {
    "server": {"host": "127.0.0.1", "port": ROUTER_PORT},
    "auth": {"mode": "required", "api_key_env": "SOAK_SMOKE_KEY"},
    "ledger": {"enabled": True, "db_path": "ledger.sqlite3"},
    "classifier": {
        "model": "stub-classifier",
        "base_url": f"http://127.0.0.1:{STUB_PORT}/v1",
        "api_key_env": "", "session_timeout_minutes": 5,
        "system_prompt": "Classify:\n{categories}\n{message}",
        "profile_hint": "No profile available.",
        "zero_shot": {"enabled": False},
        "fasttext": {"enabled": False},
        "setfit": {"enabled": False}},
    "routing": {"override_prefix": "/use:",
                "escalation_keywords": [],
                "de_escalation_keywords": []},
    "persona": {"user_path": "/var/empty/soak/USER.md",
                "memory_path": "/var/empty/soak/MEMORY.md",
                "max_context_chars": 800},
    "categories": {
        "soakcat": {"label": "Soak", "model": "stub-simple",
                    "base_url": f"http://127.0.0.1:{STUB_PORT}/v1",
                    "api_key_env": "", "timeout_seconds": 10}},
}
(tmp / "router_config.yaml").write_text(yaml.safe_dump(config))
env = {k: v for k, v in os.environ.items()
       if k.startswith(("LC_", "LANG_", "PATH"))}
env.update({"PYTHONUNBUFFERED": "1", "HOME": str(tmp),
            "TRACE_LOG_DIR": str(tmp / "traces"),
            "SOAK_SMOKE_KEY": TEST_KEY})
log = open(tmp / "router.log", "w")
proc = subprocess.Popen([sys.executable, str(tmp / "server.py")],
                        cwd=tmp, env=env, stdout=log, stderr=log)
try:
    deadline = time.time() + 30
    while time.time() < deadline:
        try:
            httpx.get(f"http://127.0.0.1:{ROUTER_PORT}/health", timeout=2)
            break
        except Exception:
            time.sleep(0.2)
    H = {"Authorization": f"Bearer {TEST_KEY}"}
    url = f"http://127.0.0.1:{ROUTER_PORT}/v1/chat/completions"
    for stream in (False, True):
        r = httpx.post(url, headers=H, timeout=30,
                       json={"model": "auto", "stream": stream,
                             "messages": [{"role": "user",
                                           "content": "soak-probe soak-1"}]})
        print(f"--- stream={stream} status={r.status_code}")
        print(r.text[:600])
        print()
    time.sleep(0.3)
    print("=== router.log tail ===")
    print((tmp / "router.log").read_text()[-3000:])
finally:
    proc.terminate()
    proc.wait(timeout=8)
    log.close()
    shutil.rmtree(tmp, ignore_errors=True)
    stub.should_exit = True
