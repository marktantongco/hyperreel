# Compute relevance/activity ranking for Hermes repos from raw metadata snapshot.
import json
import math
from datetime import date, datetime

RAW = "/home/z/my-project/scripts/gh_meta_raw.json"
OUT = "/home/z/my-project/scripts/gh_meta_ranked.json"
ASOF = date(2026, 9, 21)          # fixed reference date (Asia/Manila)
W_ACT, W_POP, W_REL = 0.45, 0.35, 0.20
TAU = 90.0                        # activity decay constant (days)


def parse_dt(s):
    if not s:
        return None
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def main():
    with open(RAW) as f:
        raw = json.load(f)

    found = []
    for repo, v in raw.items():
        st = v.get("api_status")
        if st not in ("ok", "ok_html"):
            found.append({"repo": repo, "status": st, "scores": None})
            continue
        stars = v.get("stargazers_count") or 0
        pushed = parse_dt(v.get("pushed_at"))
        days_idle = (ASOF - pushed.date()).days if pushed else None
        name_match = "hermes" in repo.split("/", 1)[1].lower()
        relevance = 1.0 if name_match else 0.4
        found.append({
            "repo": repo, "status": "found", "scores": None,
            "url": v.get("html_url") or f"https://github.com/{repo}",
            "description": v.get("description"),
            "stars": stars,
            "forks": v.get("forks_count"),
            "pushed_at": v.get("pushed_at"),
            "days_idle": days_idle,
            "language": v.get("language"),
            "created_at": v.get("created_at"),
            "relevance": relevance,
            "name_match": name_match,
        })

    max_stars = max((r["stars"] for r in found if r.get("stars") is not None), default=1)
    for r in found:
        if r["scores"] is None and r.get("days_idle") is not None:
            act = math.exp(-r["days_idle"] / TAU)
            pop = math.log10(1 + r["stars"]) / math.log10(1 + max_stars)
            score = 100 * (W_ACT * act + W_POP * pop + W_REL * r["relevance"])
            r["scores"] = {"activity": round(act, 4), "popularity": round(pop, 4), "composite": round(score, 1)}

    # Sort: scored first by composite desc, then unscored
    scored = [r for r in found if r.get("scores")]
    unscored = [r for r in found if not r.get("scores")]
    scored.sort(key=lambda r: (-r["scores"]["composite"], -r["stars"]))
    ranked = scored + unscored
    for i, r in enumerate(ranked, 1):
        r["rank"] = i if r.get("scores") else None

    with open(OUT, "w") as f:
        json.dump({"asof": str(ASOF), "max_stars": max_stars,
                   "weights": {"activity": W_ACT, "popularity": W_POP, "relevance": W_REL, "tau_days": TAU},
                   "repos": ranked}, f, indent=2, ensure_ascii=False)

    print(f"max_stars={max_stars}  found={len(scored)}  missing={len(unscored)}")
    print(f"{'#':>3} {'score':>6} {'stars':>5} {'idle':>5}  repo")
    for r in ranked[:20]:
        s = r.get("scores")
        print(f"{r['rank']:>3} {s['composite'] if s else '-':>6} {r.get('stars','-'):>5} {r.get('days_idle','-'):>5}  {r['repo']}")
    print("... (full list in ranked json)")


if __name__ == "__main__":
    main()
