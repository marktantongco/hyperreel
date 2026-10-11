# Fallback scraper: for repos the API couldn't fetch (rate-limited), scrape
# github.com HTML page (stars, description, forks) + commits.atom (last push date).
# Merges results into gh_meta_raw.json. A 404 here reliably means repo doesn't exist.
import json
import re
import time
import gzip
import urllib.request
import urllib.error

RAW_PATH = "/home/z/my-project/scripts/gh_meta_raw.json"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml", "Accept-Encoding": "gzip"}


def get(url: str):
    """Return (http_code, body). Follows redirects; tolerates 404/429."""
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            data = r.read()
            if r.headers.get("Content-Encoding") == "gzip":
                data = gzip.decompress(data)
            return r.status, data.decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:
        return -1, str(e)


RE_STAR = re.compile(r'repo-stars-counter-star[^>]*title="([\d,]+)"')
RE_FORK = re.compile(r'repo-forks-counter[^>]*title="([\d,]+)"')
RE_DESC = re.compile(r'property="og:description" content="([^"]*)"')
RE_UPDATED = re.compile(r"<updated>([^<]+)</updated>")


def scrape(repo: str) -> dict:
    code, html = get(f"https://github.com/{repo}")
    out = {"api_status": f"http_{code}"}
    if code == 404:
        out["api_status"] = "not_found"
        return out
    if code != 200:
        return out  # transient; leave for possible retry

    m = RE_STAR.search(html)
    m2 = RE_FORK.search(html)
    m3 = RE_DESC.search(html)
    out.update({
        "api_status": "ok_html",
        "full_name": repo,
        "html_url": f"https://github.com/{repo}",
        "description": (m3.group(1).strip() if m3 else None),
        "stargazers_count": int(m.group(1).replace(",", "")) if m else None,
        "forks_count": int(m2.group(1).replace(",", "")) if m2 else None,
        "language": None,
        "created_at": None,
        "topics": [],
        "archived": "This repository has been archived" in html,
    })

    code2, xml = get(f"https://github.com/{repo}/commits.atom")
    if code2 == 200:
        t = RE_UPDATED.search(xml)
        out["pushed_at"] = t.group(1) if t else None
    else:
        out["pushed_at"] = None
        out["atom_status"] = f"http_{code2}"  # 404 atom = repo with no commits
    return out


def main():
    with open(RAW_PATH) as f:
        data = json.load(f)

    todo = [r for r, v in data.items() if v.get("api_status") != "ok" and v.get("api_status") != "ok_html"]
    print(f"Repos to scrape: {len(todo)}")
    done = 0
    for repo in todo:
        for attempt in (1, 2):  # one retry for transient failures
            res = scrape(repo)
            if res["api_status"] not in ("http_-1", "http_429", "http_403"):
                break
            time.sleep(3 * attempt)
        data[repo] = res
        star = res.get("stargazers_count")
        print(f"{res['api_status']:10s} {repo}  stars={star}  pushed={res.get('pushed_at')}")
        done += 1
        time.sleep(0.7)

    with open(RAW_PATH, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    from collections import Counter
    c = Counter(v["api_status"] for v in data.values())
    print(f"\n=== DONE scraped={done}  status counts: {dict(c)}")


if __name__ == "__main__":
    main()
