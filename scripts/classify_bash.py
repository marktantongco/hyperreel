#!/usr/bin/env python3
"""Classify all Bash calls: which mutate files vs which are just queries/tests."""
import json
import re

with open("/home/z/my-project/scripts/manifest_full.json") as f:
    manifest = json.load(f)

# Patterns that indicate file mutation
MUTATE_PATTERNS = [
    r"git rm", r"git mv", r"git checkout", r"git branch", r"git clone",
    r"git config", r"git add", r"git commit", r"git reset", r"git restore",
    r"sed -i", r"\bmv\b", r"\bcp\b", r"\brm\b", r"\bchmod\b", r"\btouch\b",
    r"\bmkdir\b", r">>", r">\s*/", r"tee\b", r"<<\s*'EOF'", r"<<\s*EOF",
    r"open\(.*,\s*['\"]w", r"open\(.*,\s*['\"]a", r"\.write\(", r"shutil\.",
    r"os\.remove", r"os\.rename", r"pip install", r"pip uninstall",
]

classify = []
for c in manifest:
    if c["tool"] != "Bash":
        continue
    cmd = str(c["args"].get("command", ""))
    failed = "tool call failed" in str(c.get("result", "")) or "调用失败" in str(c.get("result", ""))
    mutates = any(re.search(p, cmd) for p in MUTATE_PATTERNS)
    classify.append({
        "n": c["n"], "stage": c["stage"], "mutates": mutates, "failed": failed,
        "cmd": cmd[:400],
    })

print(f"Bash calls: {len(classify)}")
print(f"Failed (env collapse): {sum(1 for c in classify if c['failed'])}")
print(f"Mutating: {sum(1 for c in classify if c['mutates'] and not c['failed'])}")
print()
print("=== Mutating commands (candidates for replay) ===")
for c in classify:
    if c["mutates"] and not c["failed"]:
        first_line = c["cmd"].split("\n")[0][:130]
        print(f"#{c['n']:3d} {c['stage']:12s} {first_line}")

with open("/home/z/my-project/scripts/bash_commands.json", "w") as f:
    json.dump(classify, f, ensure_ascii=False, indent=1)
