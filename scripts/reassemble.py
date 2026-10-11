#!/usr/bin/env python3
"""Reassemble the chunked batch-data export into one JSON file and validate."""
import json
import re

CHUNKS = 8
parts = []
for i in range(CHUNKS):
    with open(f"/home/z/my-project/scripts/chunk_{i}.txt") as f:
        raw = f.read().strip()
    # The eval output is a JSON-encoded string (quoted, with escapes)
    parts.append(json.loads(raw))

full = "".join(parts)
data = json.loads(full)
print("Reassembled OK. Top keys:", list(data.keys()))
msgs = data["data"]
print("Messages:", len(msgs))

# Write the full JSON for later processing
with open("/home/z/my-project/scripts/batch_full.json", "w") as f:
    json.dump(data, f, ensure_ascii=False)
print("Saved batch_full.json:", len(full), "chars")

# Quick stats: count tool calls per message
for mid, m in msgs.items():
    cbs = m.get("content_blocks") or []
    n_tc = sum(1 for b in cbs if b.get("type") == "tool_calls" and isinstance(b.get("content"), list))
    n_calls = sum(len(b["content"]) for b in cbs if b.get("type") == "tool_calls" and isinstance(b.get("content"), list))
    print(f"{mid[:8]} role={m['role']:9s} blocks={len(cbs):3d} tc_blocks={n_tc:3d} calls={n_calls}")
