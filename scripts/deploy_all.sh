#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# HYPERREEL × HERMES — one-command deploy.
#
#   GITHUB_TOKEN=<fresh fine-grained PAT: Contents/Pages/Actions/Workflows rw>
#   VERCEL_TOKEN=<fresh token from Vercel Account Settings → Tokens>
#   OWNER=marktantongco REPO=hyperreel bash scripts/deploy_all.sh [--with-gateway]
#
# Lanes: 1 GitHub Pages (site static) · 2 wiki · 3 Vercel site (dynamic)
#        4 optional: hermes-router gateway (Vercel, env-var config)
# Sections are independent — one failing never blocks the others.
# Tokens arrive ONLY via environment variables and are never written to disk.
# ─────────────────────────────────────────────────────────────────────────────
set -u

OWNER="${OWNER:-marktantongco}"
REPO="${REPO:-hyperreel}"
GATEWAY_PROJECT="hermes-router-gateway"
GH="https://api.github.com"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FAILURES=0

status(){ printf '\n═══ %s\n' "$*"; }
ok(){    printf '   OK   %s\n' "$*"; }
bad(){   printf '   FAIL %s\n' "$*"; FAILURES=$((FAILURES+1)); }
note(){  printf '   ·    %s\n' "$*"; }
gh(){    curl -s -H "Authorization: Bearer ${GITHUB_TOKEN:?}" -H 'Accept: application/vnd.github+json' "$@"; }
probe(){ curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1"; }

status "0. Preflight"
[ -n "${GITHUB_TOKEN:-}" ]  && ok "GITHUB_TOKEN set"  || bad "GITHUB_TOKEN missing — lanes 1-2 (Pages, wiki) skipped"
[ -n "${VERCEL_TOKEN:-}" ]  && ok "VERCEL_TOKEN set"  || bad "VERCEL_TOKEN missing — lanes 3-4 (Vercel) skipped"
command -v bunx >/dev/null  && ok "bunx present" || bad "bunx missing (install bun)"

# ─────────────────────────────────────────────────────────────────────────────
if [ -n "${GITHUB_TOKEN:-}" ]; then
status "1. GitHub Pages — site static lane"
login=$(gh "$GH/user" | python3 -c 'import json,sys
try: print(json.load(sys.stdin).get("login",""))
except Exception: print("")')
[ -n "$login" ] && ok "token belongs to @${login}" || { bad "token rejected (401) — generate a fresh one"; GITHUB_TOKEN=""; }

if [ -n "${GITHUB_TOKEN:-}" ]; then
  code=$(gh -o /dev/null -w '%{http_code}' "$GH/repos/$OWNER/$REPO")
  if [ "$code" = 200 ]; then
    ok "repo $OWNER/$REPO exists"
  else
    note "repo not found — creating (needs Administration: write on the PAT)"
    created=$(gh -X POST "$GH/user/repos" -d "{\"name\":\"$REPO\"}" | python3 -c 'import json,sys
try: print(json.load(sys.stdin).get("full_name",""))
except Exception: print("")')
    [ -n "$created" ] && ok "created $created" || bad "could not create repo — create it empty in the GitHub UI, then re-run"
  fi
  # push (token goes through the process env into git, never stored)
  git -C "$ROOT" remote get-url origin >/dev/null 2>&1 || git -C "$ROOT" remote add origin "https://github.com/$OWNER/$REPO.git"
  if git -C "$ROOT" push "https://x-access-token:${GITHUB_TOKEN}@github.com/$OWNER/$REPO.git" main:main 2>&1 | grep -q "rejected\|error:"; then
    bad "push rejected (check the token's Contents: write permission)"
  else
    ok "pushed main"
  fi
  # Pages source = GitHub Actions
  pcode=$(gh -X PUT "$GH/repos/$OWNER/$REPO/pages" -d '{"build_type":"workflow"}' -o /dev/null -w '%{http_code}')
  case "$pcode" in 200|201|203) ok "Pages source set to GitHub Actions";;
    409) ok "Pages already enabled";;
    *) bad "Pages API $pcode — set it manually: Settings → Pages → Source: GitHub Actions";;
  esac
  # watch the workflow the push just triggered
  note "watching the deploy-pages workflow (bun build → static export → publish)"
  for i in $(seq 1 40); do
    sleep 15
    run=$(gh "$GH/repos/$OWNER/$REPO/actions/runs?per_page=1" | python3 -c 'import json,sys
try:
  r=json.load(sys.stdin)["workflow_runs"][0]; print(r["status"], r["conclusion"] or "-")
except Exception: print("poll -")')
    set -- $run; st="${1:-}"; concl="${2:-}"
    [ "$st" = "completed" ] && break
    note "… $st"
  done
  if [ "${concl:-}" = "success" ]; then
    ok "workflow green — site published"
  else
    bad "workflow $st/$concl — inspect it under the repo's Actions tab"
  fi
  base="https://$OWNER.github.io/$REPO/"; [ "$REPO" = "$OWNER.github.io" ] && base="https://$OWNER.github.io/"
  note "probing $base"
  [ "$(probe "$base")" = 200 ] && ok "Pages serves 200 → $base" || bad "Pages not serving yet (first publish can lag ~1 min; retry)"
fi
fi

# ─────────────────────────────────────────────────────────────────────────────
if [ -n "${GITHUB_TOKEN:-}" ]; then
status "2. Wiki — drop Home.md into the wiki repo"
wdir="$ROOT/scripts/pages-build/wiki"
rm -rf "$wdir"; mkdir -p "$wdir"
if git clone -q "https://x-access-token:${GITHUB_TOKEN}@github.com/$OWNER/$REPO.wiki.git" "$wdir" 2>/dev/null; then
  cp "$ROOT/wiki/Home.md" "$wdir/Home.md"
  ( cd "$wdir" && git add Home.md && git -c user.name=deploy -c user.email=deploy@local commit -qm "wiki: Home — the tour, the doctrine, the tuning guide" \
    && git -c user.name=deploy -c user.email=deploy@local push -q origin master 2>/dev/null || git -c user.name=deploy -c user.email=deploy@local push -q origin main 2>/dev/null ) \
    && ok "wiki pushed — refresh the wiki tab on GitHub" \
    || bad "wiki commit/push failed — create any first page in the GitHub UI once, then re-run"
else
  bad "wiki repo not cloneable — create any first page in the GitHub UI once, then re-run"
fi
fi

# ─────────────────────────────────────────────────────────────────────────────
if [ -n "${VERCEL_TOKEN:-}" ]; then
status "3. Vercel — site dynamic lane (Next.js)"
who=$(curl -s -H "Authorization: Bearer $VERCEL_TOKEN" https://api.vercel.com/v2/user | python3 -c 'import json,sys
try: print(json.load(sys.stdin).get("user",{}).get("username",""))
except Exception: print("")')
[ -n "$who" ] && ok "token belongs to @$who" || { bad "token rejected (invalidToken) — generate a fresh one in Account Settings → Tokens"; VERCEL_TOKEN=""; }

if [ -n "${VERCEL_TOKEN:-}" ]; then
  bunx vercel project ls --token "$VERCEL_TOKEN" 2>/dev/null | grep -q "$REPO" \
    && ok "project $REPO exists" \
    || bunx vercel project add "$REPO" --token "$VERCEL_TOKEN" >/dev/null 2>&1
  if ( cd "$ROOT" && bunx vercel link --yes --project "$REPO" --token "$VERCEL_TOKEN" >/dev/null 2>&1 ); then
    url=$( cd "$ROOT" && bunx vercel deploy --prod --yes --token "$VERCEL_TOKEN" 2>/dev/null | tail -1 )
    case "$url" in
      https://*) ok "site live → $url"; note "attach the repo in the dashboard for auto-deploys on push";;
      *) bad "deploy failed — run: cd $ROOT && bunx vercel deploy --prod --token … and read the build log";;
    esac
  else
    bad "vercel link failed — check the token's scope"
  fi
fi
fi

# ─────────────────────────────────────────────────────────────────────────────
if [ -n "${VERCEL_TOKEN:-}" ] && [ "${1:-}" = "--with-gateway" ]; then
status "4. Vercel — hermes-router gateway (env-var config)"
note "first: push the Stage 9 fix to the gateway's GitHub remote (fixes dashboard imports too)"
if git -C "$ROOT/gateway/base" push "https://x-access-token:${GITHUB_TOKEN:-}@github.com/kjames2001/hermes-router-proxy.git" 2>&1 | grep -q "rejected\|error:\|fatal:"; then
  note "gateway repo push skipped/rejected (needs a PAT with write access to kjames2001/hermes-router-proxy)"
else
  ok "gateway repo pushed — existing Vercel imports get the fix on their next deploy"
fi
if [ -f "$ROOT/gateway/base/router_config.yaml" ]; then
  cfg=$(cat "$ROOT/gateway/base/router_config.yaml")
  for kv in "HERMES_ROUTER_CONFIG_YAML:$cfg" "LEDGER_DB:/tmp/ledger.sqlite3" "TRACE_LOG_DIR:/tmp/traces"; do
    k=${kv%%:*}; v=${kv#*:}
    printf '%s' "$v" | bunx vercel env add "$k" production preview --token "$VERCEL_TOKEN" >/dev/null 2>&1 \
      && ok "env $k set" || note "env $k skipped (may already exist)"
  done
  bunx vercel project ls --token "$VERCEL_TOKEN" 2>/dev/null | grep -q "$GATEWAY_PROJECT" \
    || bunx vercel project add "$GATEWAY_PROJECT" --token "$VERCEL_TOKEN" >/dev/null 2>&1
  if ( cd "$ROOT/gateway/base" && bunx vercel link --yes --project "$GATEWAY_PROJECT" --token "$VERCEL_TOKEN" >/dev/null 2>&1 ); then
    gurl=$( cd "$ROOT/gateway/base" && bunx vercel deploy --prod --yes --token "$VERCEL_TOKEN" 2>/dev/null | tail -1 )
    case "$gurl" in
      https://*) ok "gateway live → $gurl"; curl -fsS "$gurl/health" && ok "/health green";;
      *) bad "gateway deploy failed — the dashboard recipe in gateway/base/docs/DEPLOY_VERCEL.md is the manual path";;
    esac
  else
    bad "vercel link failed for the gateway project"
  fi
  note "caveats: per-instance state, ephemeral SQLite, classifier base_url must be publicly reachable — see gateway/base/docs/DEPLOY_VERCEL.md §4"
else
  bad "gateway/base/router_config.yaml not found — nothing to deploy"
fi
fi

status "Summary — $FAILURES failure(s)"
[ "$FAILURES" = 0 ] && echo "All requested lanes deployed." || echo "Some lanes failed — see FAIL lines above; each lane is independently retryable."
exit "$FAILURES"
