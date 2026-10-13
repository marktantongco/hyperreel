# DEPLOY — HYPERREEL × HERMES

Three deployables live in this repo: the **site** (two lanes: GitHub Pages
static + Vercel dynamic) and the **wiki** (Home.md). Everything below is
designed so **no credential ever needs to be pasted into a chat, an issue,
or a ticket** — the Pages workflow uses GitHub's built-in OIDC token, and
Vercel connects through its dashboard.

> **Token hygiene (read this once)**
> Any token pasted into a chat — including this project's build history —
> must be treated as compromised. If you have ever pasted a GitHub PAT or a
> Vercel token anywhere a third party could read it: revoke it now.
> - GitHub: Settings → Developer settings → Personal access tokens → delete
> - Vercel: Account Settings → Tokens → revoke
>
> Nothing in this repo requires a stored or shared token. If a tool ever
> asks you to paste one into a conversation, that's the tool being wrong.

---

## 0. One-time: put this repo on GitHub

From the project root, on your machine:

```bash
# create an empty repo on github.com first (no README, no license, no .gitignore)
git remote add origin git@github.com:marktantongco/<repo-name>.git
git push -u origin main
```

Repo name is free to choose — the Pages workflow auto-detects whether it is
a user-pages repo (`marktantongco.github.io` → no base path) or a project
repo (`hyperreel` → base path `/hyperreel`). Nothing to configure either way.

---

## 1. GitHub Pages — static lane (zero secrets)

The included workflow `.github/workflows/deploy-pages.yml` builds the static
export (`scripts/build-static.sh`) and publishes it. It authenticates with
the repository's **built-in** OIDC token — you never create or paste a PAT.

1. GitHub repo → **Settings → Pages**
2. **Build and deployment → Source: GitHub Actions**
3. Done. Every push to `main` now deploys.

- Project repo → `https://marktantongco.github.io/<repo-name>/`
- User-pages repo → `https://marktantongco.github.io/`

What this lane runs: `NEXT_STATIC_EXPORT=1 next build` with the API routes
parked (GitHub Pages has no server). The site detects the missing render
desk and switches to the **static lane**: the same deterministic
`buildCutSheet()` runs in your visitor's browser — identical cuts, identical
checksums, no ledger.

Test the exact same build locally before pushing:

```bash
bash scripts/build-static.sh          # no base path
bash scripts/build-static.sh /hyperreel   # project-repo base path
# → static site in out/ — open out/index.html via any static server
```

---

## 2. Vercel — dynamic lane (the full app)

This is the full experience: `POST /api/render` with the Prisma render
ledger, studio stats, recent directors.

### Via the dashboard (recommended — zero tokens)

1. [vercel.com](https://vercel.com) → **Add New → Project**
2. Import the GitHub repo (grant Vercel read access when prompted)
3. Framework preset: **Next.js** (auto-detected; `vercel.json` confirms it)
4. Deploy. Every push to `main` now auto-deploys.

### Via the CLI (still no tokens in chat)

```bash
npm i -g vercel
vercel login          # opens the browser — credentials never leave your machine
vercel --prod
```

**SQLite-on-serverless note:** the render ledger is best-effort by design.
On serverless the bundled SQLite file is ephemeral, so counts reset across
cold starts and the write may no-op — the route already treats the ledger as
a studio convenience that must never block a cut (the sheet ships either
way). For a persistent ledger, point `DATABASE_URL` at a hosted Postgres in
Vercel → Settings → Environment Variables and swap the Prisma provider.

---

## 3. The wiki — push Home.md

The repo's wiki is a separate git repo. `wiki/Home.md` in this project is
the ready first page.

```bash
git clone git@github.com:marktantongco/<repo-name>.wiki.git
cp wiki/Home.md <repo-name>.wiki/
cd <repo-name>.wiki
git add Home.md
git commit -m "wiki: Home — the tour, the doctrine, the tuning guide"
git push
```

Refresh the wiki tab on GitHub — the "Create the first page" placeholder is
replaced by the HYPERREEL front page.

---

## 4. The gateway (hermes-router) on Vercel — the import crash, fixed

Importing the gateway repo into Vercel crashes at startup with
`Config not found: /var/task/router_config.yaml` (then a downstream
`ImportError: cannot import name 'vc_handler'` — noise; it vanishes once
startup succeeds). Cause: `router_config.yaml` is **gitignored by design**
(user-specific endpoints/keys), and `/var/task` is read-only, so the old
`load_config()` had no way to find a config.

The fix (gateway Stage 9, in `gateway/base`): `load_config()` now resolves
`HERMES_ROUTER_CONFIG_YAML` (inline YAML env var) → `HERMES_ROUTER_CONFIG`
(path) → bundled file. The full recipe — env-var table, `/tmp` state paths
(`LEDGER_DB`, `TRACE_LOG_DIR`), serverless caveats (per-instance state,
ephemeral SQLite, classifier reachability) — is in
**`gateway/base/docs/DEPLOY_VERCEL.md`**, and `gateway/base/README.md` has
the short version under Docker Deployment → Serverless.

Fastest manual path: Vercel project → Settings → Environment Variables →
add `HERMES_ROUTER_CONFIG_YAML` (paste your `router_config.yaml` with file
paths rewritten to `/tmp/...`), `LEDGER_DB=/tmp/ledger.sqlite3`,
`TRACE_LOG_DIR=/tmp/traces`, plus each provider key the config references.
Redeploy; the log line `Config: HERMES_ROUTER_CONFIG_YAML (inline, N bytes)`
confirms the fix engaged.

---

## 5. One-command deploy (fresh tokens only, never pasted in chat)

`scripts/deploy_all.sh` runs every lane above in order — GitHub Pages +
wiki (needs `GITHUB_TOKEN`), Vercel site + optional gateway (needs
`VERCEL_TOKEN`). Pass tokens as environment variables; nothing is written
to disk or committed:

```bash
GITHUB_TOKEN=ghp_fresh_from_settings \
VERCEL_TOKEN=vcf_fresh_from_dashboard \
OWNER=marktantongco REPO=hyperreel \
bash scripts/deploy_all.sh            # add  --with-gateway  to also deploy hermes-router
```

Create fresh tokens at: GitHub → Settings → Developer settings →
Fine-grained tokens (Contents, Pages, Actions, Workflows: read/write on the
repo); Vercel → Account Settings → Tokens. Tokens pasted into a chat are
treated as burned — generate, paste into your own terminal, revoke when
done.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Vercel: `Config not found: /var/task/router_config.yaml` + `ImportError: vc_handler` | gateway imported without env config (gitignored `router_config.yaml`); the ImportError is downstream noise | §4 above — set `HERMES_ROUTER_CONFIG_YAML` + `/tmp` state paths; see `gateway/base/docs/DEPLOY_VERCEL.md` |
| GitHub API `401 Bad credentials` | token expired / revoked / truncated in transit | generate a fresh fine-grained PAT; never re-paste an old one — 401 means it is already dead |
| Vercel API `invalidToken: Not authorized` | token revoked or truncated | generate a fresh token in Account Settings → Tokens |
| Blank page / 404 assets on Pages | base path mismatch | check repo name vs `scripts/build-static.sh` arg in the workflow log — it's derived automatically; re-run the workflow |
| 405 on RENDER MY CUT (Pages) | expected — no POST on static hosts | nothing to fix; the static lane takes over, see the pipeline log |
| "RENDER DESK OFFLINE — STATIC LANE" in the log | the site is on the static lane | by design on Pages; use the Vercel deployment for the ledger |
| Ledger count resets (Vercel) | serverless SQLite is ephemeral | expected; see the note in §2 |
| Workflow not deploying | Pages source not set to Actions | Settings → Pages → Source: GitHub Actions |
| Wiki push rejected | wiki repo never initialized | create any first page in the GitHub UI once, then clone + force-push your Home.md |
