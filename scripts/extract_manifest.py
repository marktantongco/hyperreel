#!/usr/bin/env python3
"""Extract an ordered replay manifest from the recovered batch data.

Order: messages sorted by timestamp; within a message, content_blocks in
array order; within a tool_calls block, calls in array order (paired with
their results by position).
"""
import json

with open("/home/z/my-project/scripts/batch_full.json") as f:
    data = json.load(f)

msgs = data["data"]

# Gather (timestamp, message_id, content_blocks)
entries = []
for mid, m in msgs.items():
    ts = m.get("timestamp")
    if not isinstance(ts, str):
        ts = str(ts)
    entries.append((ts, mid, m))
entries.sort(key=lambda e: e[0])

# Stage labels by message (from the conversation transcript)
STAGE_LABELS = {
    "5ac5a23f": "setup",
    "6559bfb4": "research-1",
    "da69b533": "research-2",
    "fb2596aa": "stage0-prep",
    "524c0813": "stage0",
    "4799320b": "stage1",
    "d4c81837": "stage2",
    "52180c98": "stage3",
    "85989059": "stage4",
}

manifest = []
call_no = 0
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
            name = fn.get("name", "?")
            raw_args = fn.get("arguments", "{}")
            try:
                args = json.loads(raw_args) if isinstance(raw_args, str) else raw_args
            except Exception:
                args = {"_raw": raw_args}
            # pair with result
            res = None
            if isinstance(results, list) and ci < len(results):
                r = results[ci]
                if isinstance(r, dict):
                    res = r.get("content") or r.get("output") or json.dumps(r)[:2000]
                else:
                    res = str(r)[:2000]
            elif isinstance(results, str):
                res = results[:2000]
            call_no += 1
            manifest.append({
                "n": call_no,
                "stage": label,
                "msg": mid[:8],
                "block": bi,
                "tool": name,
                "args": args,
                "result": (res or "")[:1500],
            })

with open("/home/z/my-project/scripts/replay_manifest.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)

# Stats
from collections import Counter
tools = Counter(c["tool"] for c in manifest)
print("Total calls:", len(manifest))
print("By tool:", dict(tools))
print()
print("File-mutating calls by stage:")
fm = Counter()
for c in manifest:
    if c["tool"] in ("Write", "Edit", "MultiEdit"):
        fm[c["stage"]] += 1
print(dict(fm))

# Detect failures: results containing error markers
fails = [c for c in manifest if c["tool"] in ("Write", "Edit", "MultiEdit") and
         ("error" in str(c["result"]).lower() or "fail" in str(c["result"]).lower() or "not found" in str(c["result"]).lower() or "no match" in str(c["result"]).lower())]
print()
print("Likely FAILED file ops:", len(fails))
for c in fails:
    print(f"  #{c['n']} {c['stage']} {c['tool']} {str(c['args'].get('filepath',''))[:60]} :: {str(c['result'])[:100]}")
