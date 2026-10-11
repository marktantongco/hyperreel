#!/usr/bin/env python3
"""Debug: boot stub+router like capture_golden, run pool scenarios, keep logs."""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

import httpx
import uvicorn

sys.path.insert(0, "/home/z/my-project/gateway/base")
sys.path.insert(0, "/home/z/my-project/gateway/base/tools")

REPO = Path("/home/z/my-project/gateway/base")
import capture_golden as cg  # noqa: E402

import yaml  # noqa: E402

tmp = Path(tempfile.mkdtemp(prefix="pool-debug-"))
trace_dir = tmp / "traces"
for fname in cg.RUNTIME_FILES:
    shutil.copy2(REPO / fname, tmp / fname)
shutil.copy2(REPO / "tests/fixtures/router_config.fixture.yaml", tmp / "router_config.yaml")

stub = uvicorn.Server(uvicorn.Config(cg.build_stub_app(), host="127.0.0.1",
                                     port=9901, log_level="error", access_log=False))
threading.Thread(target=stub.run, daemon=True).start()

env = {"PATH": "/usr/bin:/bin", "HOME": str(tmp),
       "TRACE_LOG_DIR": str(trace_dir), "TRACE_LOG_ENABLED": "true",
       "PYTHONUNBUFFERED": "1",
       "HERMES_ROUTER_FIXED_EPOCH": str(cg.FIXED_CREATED),
       "GOLDEN_ROUTER_KEY": cg.GOLDEN_ROUTER_KEY,
       "GOLDEN_POOL_KEY_A": cg.POOL_KEY_A, "GOLDEN_POOL_KEY_B": cg.POOL_KEY_B,
       "GOLDEN_POOL_KEY_C": cg.POOL_KEY_C, "GOLDEN_POOL_KEY_D": cg.POOL_KEY_D,
       "GOLDEN_POOL_KEY_E": cg.POOL_KEY_E, "GOLDEN_POOL_KEY_F": cg.POOL_KEY_F}
router_log = open(tmp / "router.log", "w")
proc = subprocess.Popen([sys.executable, str(tmp / "server.py")],
                        cwd=tmp, env=env, stdout=router_log, stderr=router_log)

try:
    cg.wait_ready("http://127.0.0.1:9901/health")
    cg.wait_ready(f"{cg.ROUTER_URL}/health")
    print("both ready")

    with httpx.Client(timeout=30.0) as client:
        # 15 — non-stream rotation
        r = client.post(f"{cg.ROUTER_URL}/v1/chat/completions",
                        json={"model": "auto", "stream": False,
                              "messages": [{"role": "user", "content": "/use:pooled rotation"}]},
                        headers={"Authorization": cg.AUTH_HEADER})
        print("15:", r.status_code, r.json().get("model"))

        # 16 — exhaustion -> fallback
        r = client.post(f"{cg.ROUTER_URL}/v1/chat/completions",
                        json={"model": "auto", "stream": False,
                              "messages": [{"role": "user", "content": "/use:pooled_exhaust exhaust"}]},
                        headers={"Authorization": cg.AUTH_HEADER})
        print("16:", r.status_code, r.json().get("model"),
              r.json().get("hermes_router"))

        # 17 — streaming rotation
        chunks = []
        with client.stream("POST", f"{cg.ROUTER_URL}/v1/chat/completions",
                           json={"model": "auto", "stream": True,
                                 "messages": [{"role": "user", "content": "/use:pooled_stream stream"}]},
                           headers={"Authorization": cg.AUTH_HEADER}) as r:
            print("17 status:", r.status_code)
            for line in r.iter_lines():
                if line.strip():
                    chunks.append(line)
        print("17 chunks:", len(chunks), chunks[-1] if chunks else None)

        # 92 — pools
        r = client.get(f"{cg.ROUTER_URL}/admin/pools",
                       headers={"Authorization": cg.AUTH_HEADER})
        print("92:", r.status_code)
        for p in r.json()["pools"]:
            print("  ", p["name"], [(k["key_id"], k["total_acquired"], k["total_429"],
                                     k["total_success"], k["consecutive_429"]) for k in p["keys"]])
finally:
    proc.terminate()
    proc.wait(timeout=10)
    router_log.close()
    print("---- router log ----")
    print((tmp / "router.log").read_text()[-6000:])
    stub.should_exit = True
    time.sleep(0.3)
    shutil.rmtree(tmp, ignore_errors=True)
