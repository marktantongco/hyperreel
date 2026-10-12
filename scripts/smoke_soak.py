"""One-off smoke validation for tools/soak.py (Stage 8).

Boots a real gateway + stub, runs the operator soak driver for a few
seconds, and asserts a PASS verdict with both reports written.
"""

import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

REPO = Path("/home/z/my-project/gateway/base")
sys.path.insert(0, str(REPO))

import httpx  # noqa: E402
import uvicorn  # noqa: E402
import yaml  # noqa: E402
from fastapi import FastAPI, Request  # noqa: E402
from fastapi.responses import JSONResponse  # noqa: E402

_spec = importlib.util.spec_from_file_location(
    "capture_golden", REPO / "tools" / "capture_golden.py")
_cg = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_cg)

STUB_PORT, ROUTER_PORT = 9995, 9996
TEST_KEY = "soak-smoke-key-7f3a"


def build_stub() -> FastAPI:
    app = FastAPI()

    @app.get("/health")
    async def health():
        return {"ok": True}

    @app.post("/v1/chat/completions")
    async def chat(request: Request):
        payload = await request.json()
        model = payload.get("model", "stub")
        marker = ""
        for m in reversed(payload.get("messages", [])):
            if m.get("role") == "user":
                marker = str(m.get("content", ""))
                break
        if payload.get("stream"):
            from fastapi.responses import StreamingResponse

            def gen():
                for i in range(4):
                    yield (f"data: {json.dumps({'id': 'x', 'object': 'chat.completion.chunk', 'created': 1, 'model': model, 'choices': [{'index': 0, 'finish_reason': None, 'delta': {'role': 'assistant', 'content': f'[{marker}]{i} '}}]}, separators=(',', ':'))}\n\n")
                yield (f"data: {json.dumps({'id': 'x', 'object': 'chat.completion.chunk', 'created': 1, 'model': model, 'choices': [], 'usage': {'prompt_tokens': 3, 'completion_tokens': 4, 'total_tokens': 7}}, separators=(',', ':'))}\n\n")
                yield "data: [DONE]\n\n"

            return StreamingResponse(gen(), media_type="text/event-stream")
        return JSONResponse({
            "id": "x", "object": "chat.completion", "created": 1,
            "model": model,
            "choices": [{"index": 0,
                         "message": {"role": "assistant",
                                     "content": f"[{marker}] ok"},
                         "finish_reason": "stop"}],
            "usage": {"prompt_tokens": 3, "completion_tokens": 4,
                      "total_tokens": 7}})

    return app


def main() -> int:
    stub = uvicorn.Server(uvicorn.Config(
        build_stub(), host="127.0.0.1", port=STUB_PORT,
        log_level="error", access_log=False))
    threading.Thread(target=stub.run, daemon=True).start()
    time.sleep(0.8)

    tmp = Path(tempfile.mkdtemp(prefix="soak-smoke-"))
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
                httpx.get(f"http://127.0.0.1:{ROUTER_PORT}/health",
                          timeout=2)
                break
            except Exception:
                time.sleep(0.2)
        report = tmp / "soak_report"
        out = subprocess.run(
            [sys.executable, str(REPO / "tools" / "soak.py"),
             "--url", f"http://127.0.0.1:{ROUTER_PORT}",
             "--key", TEST_KEY, "--duration", "6s", "--concurrency", "4",
             "--sample-interval", "1", "--report", str(report)],
            capture_output=True, text=True, timeout=60, cwd=tmp)
        print("soak exit:", out.returncode)
        print(out.stdout[-1500:])
        if out.returncode != 0:
            print("STDERR:", out.stderr[-500:])
            return 1
        body = json.loads(report.with_suffix(".json").read_text())
        assert body["verdict"] == "PASS", body
        assert body["requests"] >= 10, body["requests"]
        assert report.with_suffix(".md").exists()
        assert body["samples"], "no heartbeat samples"
        print("SMOKE OK: requests", body["requests"],
              "statuses", body["status_histogram"],
              "samples", len(body["samples"]))
        return 0
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=8)
        except subprocess.TimeoutExpired:
            proc.kill()
        log.close()
        shutil.rmtree(tmp, ignore_errors=True)
        stub.should_exit = True


if __name__ == "__main__":
    raise SystemExit(main())
