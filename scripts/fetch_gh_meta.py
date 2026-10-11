# Fetch GitHub repo metadata (stars, description, last push) for Hermes-related repos.
# Saves raw JSON snapshot to disk so re-ranking never requires re-fetching.
import json
import os
import time
import urllib.request
import urllib.error

REPOS = [
    "avaclaw1/hermes-billing-proxy",
    "ildunari/hermes-vibeproxy-claude-plugin",
    "hrisanajournal/hermes-glm-tunnel",
    "dansonnenburg/hermes-headroom-setup",
    "ishan-parihar/hermes-plugin-browser-browsefleet",
    "iceyas3301/hermes-agent-reasoning-proxy-router",
    "stranger1sag/hermes-cookie-web",
    "kori-lab/hermes",
    "Iploop/proxyclaw-hermes-skill",
    "faelsete/hy3-hermes-proxy",
    "neostryder/hermes-openai-proxy",
    "zeroknowledge0x/hermes-memory-proxy",
    "fabio80mi/omp-hermes-proxy-extension",
    "xz-dev/hermes-litellm-provider",
    "pselamy/hermes-infra",
    "veepee-oss/hermes",
    "o-shabashov/hermes-anthropic-patch",
    "enochosbot-bot/hermes-backdoor",
    "jcrabapple/hermes-nanogpt",
    "slamdunktiger/zero-cost-hermes-augmentation",
    "drgcube/runpod-hermes-kit",
    "hiyenwong/hermes_error_plugin",
    "slamdunktiger/hermes-free-web",
    "hermesxclaw-ctrl/O-Muse-Saver",
    "Molkaat/hermes-ecommerce-skills",
    "denstepa/hermes-claude-cli-plugin",
    "adrienbrault/hermes2pro-proxy",
    "BlockRunAI/ClawRouter-Hermes",
    "foryourhealth111-pixel/hermes-codex-proxy-cache-compat",
    "alt-glitch/hermes-telegram-proxy",
    "kjames2001/hermes-router-proxy",
    "mrhisyammm/hermes-antigravity-auth",
    "photofanz/hermes-claude-proxy-v5",
    "PlayForm/Aphrodite-Hermes",
    "rusty4444/copilot-365-hermes-proxy",
    "Vivere-Vitalis-LLC/Ollama-Cloud-Hermes-Agent-Paperclip",
    "1clawAI/1claw-hermes",
    "ylytdeng/hermes-tool-proxy",
    "inexbot/hermes-skill-proxy",
    "Tamaz-sujashvili/hermes-mobile-webui",
    "DYKJLL/hermes-proxy",
    "paperpoon-lang/hermes-agent-proxy",
    "syahidfrd/hermes-openai-image-proxy",
    "omiinaya/hermes-proxy-relay",
    "KeeVeeG/hermes-wireguard-proxy",
    "Lucien-1127/hermes-proxy-console",
    "AndrasSama/hermes-thinking-proxy",
    "yuyuanzi001/hermes-network-watchdog",
    "adrivansoft/hermes-webui-kanban-proxy-plugin",
    "lckx777/hermes-kimi-code-bypass",
    "kaishi00/hermes-community-plugins",
    "renaxxyz/hermes-skills",
    "azurejoga/hermes-bypass",
    "sloemo01/hermes-skills-bundle",
    "Zrk16/hermes-webui",
    "mbakyul05/hermes-automation",
    "joyous-coder/hermes-scrapling-backend",
]

OUT_PATH = "/home/z/my-project/scripts/gh_meta_raw.json"
API = "https://api.github.com/repos/{}"
MAX_WAIT_TOTAL = 600  # seconds; bounded overall wait for rate-limit resets


def fetch(repo: str):
    """Fetch one repo. Returns (status, data_or_error)."""
    req = urllib.request.Request(
        API.format(repo),
        headers={
            "User-Agent": "hermes-repo-research/1.0",
            "Accept": "application/vnd.github+json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return "ok", json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")[:300]
        reset = e.headers.get("X-RateLimit-Reset")
        return (f"http_{e.code}", {"body": body, "reset": reset})
    except Exception as e:  # network glitch etc.
        return ("error", {"body": str(e)})


def main():
    results, attempted = {}, set()
    deadline = time.time() + MAX_WAIT_TOTAL
    pending = list(REPOS)

    while pending and time.time() < deadline:
        still_pending = []
        for repo in pending:
            if repo in attempted:
                continue
            attempted.add(repo)
            status, payload = fetch(repo)
            if status == "ok":
                keep = {k: payload.get(k) for k in (
                    "full_name", "html_url", "description", "stargazers_count",
                    "forks_count", "open_issues_count", "watchers_count",
                    "created_at", "updated_at", "pushed_at", "language",
                    "archived", "default_branch", "topics")}
                keep["api_status"] = "ok"
                results[repo] = keep
                print(f"OK   {repo}  stars={keep['stargazers_count']}  pushed={keep['pushed_at']}")
            elif status in ("http_403", "http_429"):
                # rate limited: wait for reset (bounded) and requeue
                attempted.discard(repo)
                reset = payload.get("reset")
                wait = max(int(reset) - int(time.time()) + 2, 5) if reset else 60
                if time.time() + wait < deadline:
                    print(f"WAIT rate-limited at {repo}; sleeping {wait}s ...")
                    time.sleep(wait)
                    still_pending.append(repo)
                else:
                    print(f"GIVEUP (deadline) {repo}")
                    results[repo] = {"api_status": "rate_limited_unfetched"}
            else:
                code = status.replace("http_", "")
                results[repo] = {"api_status": f"not_found" if code == "404" else status,
                                 "detail": payload.get("body", "")[:120]}
                print(f"{status}  {repo}")
            time.sleep(0.4)  # gentle pacing
        pending = still_pending
        if pending and time.time() >= deadline:
            for repo in pending:
                results[repo] = {"api_status": "rate_limited_unfetched"}

    ok = sum(1 for v in results.values() if v.get("api_status") == "ok")
    nf = sum(1 for v in results.values() if v.get("api_status") == "not_found")
    print(f"\n=== DONE: ok={ok} not_found={nf} other={len(results)-ok-nf} / total={len(REPOS)}")

    with open(OUT_PATH, "w") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    print(f"Raw snapshot saved -> {OUT_PATH}")


if __name__ == "__main__":
    main()
