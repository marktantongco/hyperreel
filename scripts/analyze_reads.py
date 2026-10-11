#!/usr/bin/env python3
"""Analyze Read calls: find full-file reads of key files late in each stage."""
import json

with open("/home/z/my-project/scripts/replay_manifest.json") as f:
    manifest = json.load(f)

# Focus: which reads returned big chunks of server.py?
print("=== Read calls on server.py (with offset/limit info) ===")
for c in manifest:
    if c["tool"] == "Read":
        fp = c["args"].get("filepath", "")
        if "server.py" in fp:
            rlen = len(str(c.get("result", "")))
            off = c["args"].get("offset")
            lim = c["args"].get("limit")
            print(f"#{c['n']:3d} {c['stage']:12s} off={str(off):6s} lim={str(lim):5s} resultLen={rlen}")

print()
print("=== All Write calls (full-content sources) ===")
for c in manifest:
    if c["tool"] == "Write":
        fp = c["args"].get("filepath", "")
        clen = len(str(c["args"].get("content", "")))
        ok = "OK " if "success" in str(c.get("result", "")).lower() else "??? "
        print(f"#{c['n']:3d} {c['stage']:12s} {ok} {clen:7d}  {fp}")

print()
print("=== Task calls (subagents) ===")
for c in manifest:
    if c["tool"] == "Task":
        print(f"#{c['n']:3d} {c['stage']:12s} desc={str(c['args'].get('description',''))[:60]}")
