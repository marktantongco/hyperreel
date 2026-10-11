# Freshness re-validation gate (pre-Stage-0, per dossier section 2.3 and the
# Tactical suggestion at the approval gate). Re-scrapes decision-critical repos
# plus every pool repo pushed within 30 days of the 2026-09-21 audit.
# Read-only: GitHub HTML + commits.atom (no api.github.com quota usage).
import json
import re
import time
import gzip
import urllib.request
import urllib.error
from datetime import datetime, timezone

RANKED_PATH = "/home/z/my-project/scripts/gh_meta_ranked.json"
OUT_PATH = "/home/z/my-project/scripts/freshness_2026-09-22.json"

ASOF_OLD = datetime(2026, 9, 21, tzinfo=timezone.utc)
ASOF_NEW = datetime(2026, 9, 22, tzinfo=timezone.utc)

# Decision-critical repos (D1/D2 + ADAPT/INVESTIGATE sources). Some are outside
# the original 57-repo pool (adjacent set fetched live during the audit).
DECISION_REPOS = [
    "kjames2001/hermes-router-proxy",            # D1 recommended BASE
    "izzoa/polyrouter",                          # D1 alternative / clean-room reference
    "piyush-tyagi-13/llm-keypool",               # runner-up, pooling source
    "neostryder/hermes-openai-proxy",            # ADAPT: provider registry
    "DevvGwardo/free-llm-router",                # ADAPT: free-tier catalog
    "mgorb/gemini-rate-proxy",                   # ADAPT: sliding-window limiters
    "slamdunktiger/zero-cost-hermes-augmentation",  # ADAPT: billing-leak watchdog
    "BlockRunAI/ClawRouter-Hermes",              # INVESTIGATE: vendor metering rail
    "PlayForm/Aphrodite-Hermes",                 # integration reference
    "1clawAI/1claw-hermes",                      # billing-adjacent top-10
    "kaishi00/hermes-community-plugins",         # plugin contract reference
]

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml", "Accept-Encoding": "gzip"}

RE_STAR = re.compile(r'repo-stars-counter-star[^>]*title="([\d,]+)"')
RE_UPDATED = re.compile(r"<updated>([^<]+)</updated>")


def get(url: str):
    """Return (http_code, body, final_url)."""
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            data = r.read()
            if r.headers.get("Content-Encoding") == "gzip":
                data = gzip.decompress(data)
            return r.status, data.decode("utf-8", errors="replace"), r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, "", url
    except Exception as e:
        return -1, str(e), url


def scrape(repo: str) -> dict:
    code, html, final = get(f"https://github.com/{repo}")
    out = {"http_status": code}
    if code == 404:
        out["status"] = "not_found"
        return out
    if code != 200:
        out["status"] = f"transient_http_{code}"
        return out

    m = RE_STAR.search(html)
    redirected = not final.rstrip("/").lower().endswith(repo.lower())
    out.update({
        "status": "ok",
        "stars": int(m.group(1).replace(",", "")) if m else None,
        "archived": "This repository has been archived" in html,
        "redirected": redirected,  # rename/transfer detection
        "final_url": final if redirected else None,
    })

    code2, xml, _ = get(f"https://github.com/{repo}/commits.atom")
    if code2 == 200:
        t = RE_UPDATED.search(xml)
        out["pushed_at"] = t.group(1) if t else None
    else:
        out["pushed_at"] = None
    return out


def days_idle(pushed_iso: str, asof: datetime):
    if not pushed_iso:
        return None
    dt = datetime.fromisoformat(pushed_iso.replace("Z", "+00:00"))
    return max(0, (asof - dt).days)


def main():
    with open(RANKED_PATH) as f:
        ranked = json.load(f)
    pool = {r["repo"]: r for r in ranked["repos"] if r.get("status") == "found"}

    # Recent-pushed set from the audit snapshot (Tactical suggestion: 9 repos)
    recent = [name for name, r in pool.items()
              if r.get("days_idle") is not None and r["days_idle"] <= 30]
    print(f"Pool repos pushed within 30 days of audit (2026-09-21): {len(recent)}")
    for n in recent:
        print(f"  - {n} (idle {pool[n]['days_idle']}d)")

    targets = list(dict.fromkeys(DECISION_REPOS + recent))
    print(f"\nRe-scraping {len(targets)} repos ...\n")

    results = []
    for repo in targets:
        snap = pool.get(repo)
        for attempt in (1, 2):
            res = scrape(repo)
            if res["status"] != "transient_http_429" and res["status"] != "transient_http_403":
                break
            time.sleep(4 * attempt)
        old_pushed = snap.get("pushed_at") if snap else None
        entry = {
            "repo": repo,
            "decision_role": ("DECISION" if repo in DECISION_REPOS else "recent-pushed"),
            "in_original_pool": snap is not None,
            "status": res["status"],
            "stars_now": res.get("stars"),
            "stars_then": snap.get("stars") if snap else None,
            "archived": res.get("archived", False),
            "redirected": res.get("redirected", False),
            "pushed_then": old_pushed,
            "pushed_now": res.get("pushed_at"),
            "days_idle_then": snap.get("days_idle") if snap else None,
            "days_idle_now": days_idle(res.get("pushed_at"), ASOF_NEW),
        }
        # Change flags
        entry["pushed_since_audit"] = bool(
            old_pushed and res.get("pushed_at") and res["pushed_at"] > old_pushed)
        entry["star_delta"] = (entry["stars_now"] - entry["stars_then"]
                               if entry["stars_now"] is not None and entry["stars_then"] is not None
                               else None)
        results.append(entry)
        flags = []
        if entry["status"] != "ok":
            flags.append(entry["status"].upper())
        if entry["archived"]:
            flags.append("ARCHIVED")
        if entry["redirected"]:
            flags.append("MOVED")
        if entry["pushed_since_audit"]:
            flags.append("NEW PUSH")
        if entry["star_delta"]:
            flags.append(f"STARS {entry['star_delta']:+d}")
        print(f"{repo:45s} idle {str(entry['days_idle_now']):>4s}d  "
              f"stars {entry['stars_then']}->{entry['stars_now']}  "
              f"{' | '.join(flags) if flags else 'unchanged'}")
        time.sleep(0.7)

    with open(OUT_PATH, "w") as f:
        json.dump({"asof": "2026-09-22", "results": results}, f, indent=2, ensure_ascii=False)

    # Verdict summary
    print("\n=== VERDICT ===")
    dead = [r["repo"] for r in results if r["status"] == "not_found"]
    archived = [r["repo"] for r in results if r["archived"]]
    moved = [r["repo"] for r in results if r["redirected"]]
    fresh = [r for r in results if r["days_idle_now"] is not None and r["days_idle_now"] <= 30]
    newpush = [r["repo"] for r in results if r["pushed_since_audit"]]
    print(f"checked={len(results)}  live={sum(1 for r in results if r['status']=='ok')}")
    print(f"not_found={dead}  archived={archived}  moved={moved}")
    print(f"pushed within 30d as of 2026-09-22: {len(fresh)}")
    for r in sorted(fresh, key=lambda x: x["days_idle_now"]):
        print(f"  - {r['repo']} ({r['days_idle_now']}d)")
    print(f"new pushes since audit snapshot: {newpush or 'none'}")

    base = next(r for r in results if r["repo"] == "kjames2001/hermes-router-proxy")
    alt = next(r for r in results if r["repo"] == "izzoa/polyrouter")
    print(f"\nD1 BASE  kjames2001/hermes-router-proxy: status={base['status']} "
          f"archived={base['archived']} idle={base['days_idle_now']}d stars={base['stars_now']}")
    print(f"D1 ALT   izzoa/polyrouter: status={alt['status']} "
          f"archived={alt['archived']} idle={alt['days_idle_now']}d stars={alt['stars_now']}")


if __name__ == "__main__":
    main()
