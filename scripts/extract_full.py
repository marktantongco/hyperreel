#!/usr/bin/env python3
"""Full untruncated manifest extraction + worklog/docs recovery."""
import json

with open("/home/z/my-project/scripts/batch_full.json") as f:
    data = json.load(f)

msgs = data["data"]
entries = []
for mid, m in msgs.items():
    ts = m.get("timestamp")
    if not isinstance(ts, str):
        ts = str(ts)
    entries.append((ts, mid, m))
entries.sort(key=lambda e: e[0])

STAGE_LABELS = {
    "5ac5a23f": "setup", "6559bfb4": "research-1", "da69b533": "research-2",
    "fb2596aa": "stage0-prep", "524c0813": "stage0", "4799320b": "stage1",
    "d4c81837": "stage2", "52180c98": "stage3", "85989059": "stage4",
}

manifest = []
n = 0
for ts, mid, m in entries:
    label = STAGE_LABELS.get(mid[:8], "?")
    for bi, b in enumerate(m.get("content_blocks") or []):
        if b.get("type") != "tool_calls":
            continue
        calls = b.get("content")
        results = b.get("results")
        if not isinstance(calls, list):
            continue
        for ci, tc in enumerate(calls):
            if not isinstance(tc, dict) or not tc.get("function"):
                continue
            fn = tc["function"]
            raw = fn.get("arguments", "{}")
            try:
                args = json.loads(raw) if isinstance(raw, str) else raw
            except Exception:
                args = {"_raw": raw}
            res = None
            if isinstance(results, list) and ci < len(results):
                r = results[ci]
                if isinstance(r, dict):
                    res = r.get("content") or r.get("output") or json.dumps(r)
                else:
                    res = str(r)
            elif isinstance(results, str):
                res = results
            n += 1
            manifest.append({
                "n": n, "stage": label, "msg": mid[:8], "block": bi, "call": ci,
                "tool": fn.get("name", "?"), "args": args,
                "result": res,
            })

with open("/home/z/my-project/scripts/manifest_full.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False)
print("Manifest:", len(manifest), "calls")

# Save the worklog.md state (from Write #36 then Edit #310 and others)
for c in manifest:
    if c["tool"] in ("Write", "Edit", "MultiEdit") and "worklog" in str(c["args"].get("filepath", "")):
        print(f"worklog op: #{c['n']} {c['tool']} stage={c['stage']}")

# Print setup-phase Bash commands (clone/env setup) to replicate
print("\n=== Setup + early Bash commands ===")
for c in manifest:
    if c["stage"] in ("setup",) and c["tool"] == "Bash":
        print(f"--- #{c['n']} ---")
        print(str(c["args"].get("command", ""))[:600])
        print("RESULT:", str(c["result"])[:200])
