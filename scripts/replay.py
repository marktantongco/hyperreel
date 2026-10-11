#!/usr/bin/env python3
"""Replay engine: reconstructs the gateway repo state from the recorded tool-call manifest.

Semantics:
- Write: apply if result indicates success
- Edit: apply if result indicates success; require exactly-one match (or replace_all)
- MultiEdit (success): apply all sub-edits in order
- MultiEdit (failed): apply sub-edits that match exactly once (partial-application semantics)
- Bash: replay a curated set verbatim; heredoc-only for three commands; skip the rest
"""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path("/home/z/my-project/gateway/base")
MANIFEST = "/home/z/my-project/scripts/manifest_full.json"
LOG = "/home/z/my-project/scripts/replay.log"

# Bash commands to replay verbatim (state-mutating only)
# NOTE: #471/#472 were original FAILURES (bug-discovery smoke tests, no lasting
# side effects) — excluded; their fixes arrived via subsequent Edit calls.
REPLAY_BASH = {
    71, 85, 122, 128, 138, 139, 144, 172, 178, 196, 199, 217, 219, 221, 225,
    226, 231, 265, 266, 303, 308, 311, 312, 340, 390, 401, 434, 435, 436, 437,
    474, 490, 496, 532,
}
# Bash commands where only the python heredoc is replayed (skip pip installs / pip-audit)
HEREDOC_ONLY = {208, 211, 213}

log_lines = []
drift = []


def log(msg):
    log_lines.append(msg)
    print(msg)


def success_write(res):
    r = str(res)
    return ("created successfully" in r) or ("has been updated" in r)


def success_edit(res):
    return "has been edited" in str(res)


def apply_write(call):
    fp = call["args"].get("filepath", "")
    content = call["args"].get("content", "")
    if not success_write(call.get("result")):
        log(f"  SKIP Write #{call['n']} (failed originally): {fp} :: {str(call['result'])[:80]}")
        return
    p = Path(fp)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content)
    log(f"  WRITE #{call['n']}: {fp} ({len(content)} chars)")


def apply_single_edit(path_text, old, new, replace_all, ctx):
    """Returns (status, new_text): applied / nomatch / multimatch"""
    if replace_all:
        if old not in path_text:
            return ("nomatch", path_text)
        return ("applied", path_text.replace(old, new))
    cnt = path_text.count(old)
    if cnt == 0:
        return ("nomatch", path_text)
    if cnt > 1:
        return ("multimatch", path_text)
    return ("applied", path_text.replace(old, new, 1))


def apply_edit(call):
    fp = call["args"].get("filepath", "")
    old = call["args"].get("old_str", "")
    new = call["args"].get("new_str", "")
    ra = bool(call["args"].get("replace_all", False))
    ok = success_edit(call.get("result"))
    if not ok:
        log(f"  SKIP Edit #{call['n']} (failed originally): {fp} :: {str(call['result'])[:80]}")
        return
    p = Path(fp)
    if not p.exists():
        drift.append(f"#{call['n']} EDIT target missing: {fp}")
        log(f"  DRIFT #{call['n']}: file missing {fp}")
        return
    text = p.read_text()
    status, new_text = apply_single_edit(text, old, new, ra, call["n"])
    if status != "applied":
        drift.append(f"#{call['n']} EDIT {status}: {fp} old[:60]={old[:60]!r}")
        log(f"  DRIFT #{call['n']}: {status} on {fp}")
        return
    p.write_text(new_text)
    log(f"  EDIT #{call['n']}: {fp}")


def apply_multiedit(call):
    fp = call["args"].get("filepath", "")
    edits = call["args"].get("edits", [])
    ok = success_edit(call.get("result"))
    p = Path(fp)
    if not p.exists():
        drift.append(f"#{call['n']} MULTIEDIT target missing: {fp}")
        return
    text = p.read_text()
    if ok:
        for i, e in enumerate(edits):
            status, text = apply_single_edit(text, e.get("old_str", ""), e.get("new_str", ""),
                                             bool(e.get("replace_all", False)), call["n"])
            if status != "applied":
                drift.append(f"#{call['n']} MULTIEDIT sub[{i}] {status}: {fp}")
                log(f"  DRIFT #{call['n']} sub[{i}] {status} on {fp}")
        p.write_text(text)
        log(f"  MULTIEDIT #{call['n']}: {fp} ({len(edits)} edits, orig ok)")
    else:
        # failed batch: PREFIX semantics — the original tool applied sub-edits
        # sequentially and stopped at the first failure (keeping the prefix).
        # Reproduce exactly that: apply in order, stop at first non-match.
        applied = 0
        for i, e in enumerate(edits):
            status, text = apply_single_edit(text, e.get("old_str", ""), e.get("new_str", ""),
                                             bool(e.get("replace_all", False)), call["n"])
            if status != "applied":
                log(f"  MULTIEDIT #{call['n']} (failed orig): prefix stop at sub[{i}] ({status}), {applied} applied")
                break
            applied += 1
        else:
            log(f"  MULTIEDIT #{call['n']} (failed orig): all {len(edits)} matched — full apply")
        p.write_text(text)


def extract_heredoc(cmd):
    m = re.search(r"<<\s*'EOF'\n(.*?)\nEOF", cmd, re.S)
    if not m:
        m = re.search(r'<<\s*"EOF"\n(.*?)\nEOF', cmd, re.S)
    return m.group(1) if m else None


def run_bash(call):
    cmd = str(call["args"].get("command", ""))
    n = call["n"]
    if n in HEREDOC_ONLY:
        code = extract_heredoc(cmd)
        if code is None:
            drift.append(f"#{n} heredoc extraction failed")
            return
        proc = subprocess.run(["python3", "-"], input=code, text=True,
                              capture_output=True, cwd=str(REPO), timeout=300)
        log(f"  BASH(heredoc) #{n}: exit={proc.returncode} :: {proc.stdout.strip()[:80]}")
        if proc.returncode != 0:
            log(f"    stderr: {proc.stderr.strip()[:300]}")
            drift.append(f"#{n} heredoc failed: {proc.stderr[:200]}")
        return
    log(f"  BASH #{n}: {cmd.splitlines()[0][:100]}")
    proc = subprocess.run(["bash", "-c", cmd], capture_output=True, text=True, timeout=600)
    if proc.returncode != 0:
        log(f"    exit={proc.returncode} stderr tail: {proc.stderr.strip()[-300:]}")
        drift.append(f"#{n} bash exit {proc.returncode}: {proc.stderr.strip()[-200:]}")


def main():
    with open(MANIFEST) as f:
        manifest = json.load(f)

    # sort stability check — manifest is already ordered; just iterate
    for call in manifest:
        tool = call["tool"]
        stage = call["stage"]
        if tool == "Write":
            apply_write(call)
        elif tool == "Edit":
            apply_edit(call)
        elif tool == "MultiEdit":
            apply_multiedit(call)
        elif tool == "Bash":
            if call["n"] in REPLAY_BASH:
                run_bash(call)
            # else: skip
        # Read/LS/Glob/Grep/TodoWrite/Task/Skill: no state change

    Path(LOG).write_text("\n".join(log_lines) + "\n\n=== DRIFT REPORT ===\n" +
                         ("\n".join(drift) if drift else "NONE"))
    print(f"\n=== REPLAY COMPLETE ===")
    print(f"Drift items: {len(drift)}")
    for d in drift:
        print("  -", d[:160])


if __name__ == "__main__":
    main()
