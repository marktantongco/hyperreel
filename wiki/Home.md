# HYPERREEL

**The motion plane of the Hermes ecosystem.** A cinematic motion-studio site
with one unusual property: every move it makes — camera, rig, particles,
title drops, marquee speed, even the pacing of the render pipeline — lives
in a single JSON file. Edit the file, and both the scroll experience and the
rendered film change together, because they are two renderers of the same
choreography.

- Scroll it: a torus-knot rig drifts through 1600 frames of keyframed
  camera work as you scroll — slow-burn open, one hard `power4` swing, a
  long park over the work grid, a punch into the studio, a slow settle.
- Direct it: type your name, hit **RENDER MY CUT**, and a 378-frame
  (12.6s @ 30fps) film is choreographed around you — deterministic, so the
  same name always yields the same cut ID and checksum, on any deployment.
- Ship it: the same codebase deploys as a full dynamic app (Vercel, with a
  render ledger) or a static site (GitHub Pages, with an in-browser render
  lane) — identical cuts either way.

## The doctrine, in four lines

1. **One choreography, two renderers.** The landing scroll and the video cut
   both sample `shared/theatre/landing.json`. Frame N renders identically in
   both. No clocks, no `Math.random()`, no per-frame state.
2. **Every move lives in `landing.json`.** Camera/hero/particle tracks,
   `landing.timing` (load timeline, reveals, count-ups, marquee speeds,
   pipeline pacing), scene durations, kinetic hard-cut cadence.
3. **Every word lives in `landing.json`.** The `copy` block is the entire
   site's text — nav, hero, manifesto, work grid, studio, render desk,
   footer, and the film's title cards.
4. **Zero overlap.** The video/shared layers never import framer-motion;
   the DOM chrome never hard-codes a timing. `bun run check:doctrine`
   enforces the first; code review enforces the second.

## Tuning the pacing (the short guide)

All of these are edits to `shared/theatre/landing.json` — nothing else:

| You want to change | Edit |
|---|---|
| Scroll camera rhythm | `landing.camera.track` — keys are `{ frame, pose, ease }`; ease applies while approaching that key |
| The rig's dance | `landing.hero.track` — rotation / scale / wireMix / pulse / hue |
| Depth atmosphere | `landing.particles.track` + `count` / `spread` / `seed` |
| Title-drop drama | `landing.timing.load` — durations, staggers, ease, initial delay |
| Section reveal feel | `landing.timing.reveal` — travel distance, duration, ease, staggers |
| Marquee speed | `landing.timing.marqueeSeconds` / `marqueeReverseSeconds` |
| The cut's scene lengths | `video.scenes[].durationInFrames` (keep `kinetic` = lines × `framesPerLine`) |
| Kinetic hard-cut cadence | `video.kinetic.framesPerLine` — v4 runs 9-frame cuts |
| Any wording | `copy.*` |

**v4 pacing doctrine — slow-burn / hard-cut:** the opening holds for ~300
frames with only a micro-drift; one dramatic swing into the wide shot; a
long park while the work grid scrolls; a hard punch down into the studio; a
270-frame settle to the footer. In the cut: a slower title burn (108F), a
9-frame kinetic cadence (72F), a longer end card (102F).

After editing: `bun run dev`, scroll, and if it's a pacing change you want
reviewed visually, screenshot at a few scroll depths — the SCROLL % chip
(bottom right) gives you the exact progress value to reproduce.

## How the render works

`POST /api/render` validates the name, derives the cut sheet with the
deterministic FNV-1a builder (`buildCutSheet()` — render ID + checksum from
the choreography version and scene timings), and records it in the studio
ledger. On static deployments (GitHub Pages) the API doesn't exist, so the
client runs the **same** `buildCutSheet()` in the browser — the pipeline log
prints `RENDER DESK OFFLINE — STATIC LANE` so you know which lane you're on.
Either way you can download the cut sheet JSON as proof of your credit.

## The ecosystem

This site is one plane of a two-plane repo:

- **HYPERREEL** (this site) — the motion plane: Next.js 16, React Three
  Fiber, GSAP ScrollTrigger, Remotion Player, one JSON contract.
- **Hermes Router** (`gateway/base/`) — the intelligence plane: a hardened
  LLM gateway at v1.0.0 — provider pooling, virtual keys, cost guard,
  failure drills, 491 tests green. The flagship card in the site's WORK
  section is this very gateway.

## Where things are

- Repo README — ecosystem map + quickstart
- `DEPLOY.md` — GitHub Pages (zero-secrets Actions workflow), Vercel
  (dashboard import), and this wiki's own push instructions
- `shared/theatre/landing.json` — start here, stay here
- `gateway/base/docs/` — stage memos 0–8, RELEASE, RUNBOOK, integration guide

## FAQ

**Is the cut really rendered in my browser?** Yes — the Remotion Player
plays the composition live; the "pipeline" stages you see are driven by the
real cut sheet's scene timings.

**Why does my cut have the same ID on every visit?** Determinism is the
point: render ID = FNV-1a(name + choreography version + total frames). Same
name, same film, forever — until the choreography version bumps.

**Can I self-host the dynamic lane?** Yes — `bun run build && bun run start`
(standalone server). The static lane is `bash scripts/build-static.sh`.
