# HYPERREEL × HERMES

One repo. Two planes. One shared choreography contract.

```
┌─────────────────────────────────────────────────────────────────┐
│                        THE ECOSYSTEM                            │
│                                                                 │
│   HYPERREEL (this app)          HERMES ROUTER (gateway/base)    │
│   the motion plane              the intelligence plane          │
│   ───────────────────           ──────────────────────────      │
│   Next.js 16 + R3F + GSAP       FastAPI + SQLite, v1.0.0        │
│   scroll choreography           hardened LLM gateway:           │
│   + in-browser cut renderer     provider pooling, virtual keys, │
│                                  cost guard, failure drills      │
│                                                                 │
│        both planes read from  ┌──────────────────────┐          │
│        the same contract:     │  shared/theatre/     │          │
│                                │  landing.json        │          │
│                                │  EVERY MOVE LIVES    │          │
│                                │  HERE                │          │
│                                └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## What this is

**HYPERREEL** is a cinematic motion-studio site: a scroll-driven 3D landing
(torus-knot rig, iridescent fresnel shader, 850-particle field) and a
personalized film — type your name, hit **RENDER MY CUT**, and a 378-frame,
12.6-second cut is choreographed around it, live, at 60fps, entirely in the
browser.

**The Hermes Router** (in [`gateway/base/`](gateway/base/README.md)) is the
other plane of this repo: a production-hardened LLM gateway released at
v1.0.0 — 491 tests green, 8 staged builds (hardening, provider abstraction,
pooling, billing, CostGuard, ops, integration, freeze), 24h-soak tooling and
failure drills included. The site's flagship work card links to it; the
footer says it out loud: *the motion plane of the Hermes ecosystem*.

## The doctrine: every move lives in one file

`shared/theatre/landing.json` is the single source of truth for **both**
renderers — the landing scroll AND the video cut:

- `landing.camera` / `landing.hero` / `landing.particles` — keyframe tracks
  (frame → pose → GSAP ease) sampled by the scroll driver at 60fps
- `landing.timing` — every DOM move: hero load timeline, section reveals,
  stat count-ups, marquee speeds, render-pipeline pacing
- `video.scenes` + rig/camera tracks + `kinetic` hard-cut timings
- `copy` — every word on the site and in the cut
- `palette` — the acid/violet/pink system both the shader and the DOM use

Change the pacing of anything by editing the JSON. Nothing else. The
zero-overlap doctrine is enforced: `bun run check:doctrine` guarantees the
video/shared layers never import framer-motion, and no timing constant is
hard-coded in a component.

**v4 pacing — slow-burn / hard-cut:** a long held hero open, one `power4`
swing into the wide shot, a long park over the work grid, a hard punch into
the studio, a slow settle. In the cut: a slower title burn, 9-frame kinetic
hard cuts, a longer end card.

## Repo map

```
shared/theatre/landing.json   THE contract — every move + every word
src/shared/                   typed loader (choreography.ts), cut sheet
src/drivers/                  pure progress → pose samplers (GSAP eases)
src/shared/three/             the rig: torus knot, fresnel shader, particles
src/video/                    the cut: 4 scenes, grain/letterbox overlays
src/web/                      landing chrome: canvas, sections, player
src/app/api/render/           the render desk (dynamic lane only)
gateway/base/                 HERMES ROUTER — the other plane (Python)
wiki/Home.md                  the wiki's first page (push to <repo>.wiki)
scripts/build-static.sh       GitHub Pages static export (parks the API)
.github/workflows/            Pages deploy — zero secrets, OIDC token
DEPLOY.md                     the deploy runbook (Pages + Vercel + wiki)
```

## Run it

```bash
bun install
bun run dev        # → http://localhost:3000
```

Type a name. Hit RENDER MY CUT. Scroll slow.

## Deploy it

Two lanes, both zero-token by design — see [DEPLOY.md](DEPLOY.md):

- **GitHub Pages** — static export; push to `main`, the included Actions
  workflow deploys (authenticates with the repo's built-in OIDC token).
- **Vercel** — the full dynamic app (render desk + ledger); import the repo
  in the Vercel dashboard, nothing to paste.

## Go deeper

- [Wiki — Home](wiki/Home.md) — the tour, the tuning guide, the FAQ
- [Hermes Router README](gateway/base/README.md) — the gateway plane
- [Point Hermes at the gateway](gateway/base/docs/HERMES_INTEGRATION.md)
- [Release notes v1.0.0](gateway/base/docs/RELEASE.md) — stage ledger, gates
- [Runbook](gateway/base/docs/RUNBOOK.md) — ops, drills, 24h soak
