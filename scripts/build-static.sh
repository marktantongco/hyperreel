#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# HYPERREEL — static export build for GitHub Pages.
#
# Usage:
#   bash scripts/build-static.sh            # user/organization pages (no base)
#   bash scripts/build-static.sh /hyperreel # project pages (base = repo name)
#
# Why parking src/app/api: Next.js route handlers with POST methods are not
# supported by `output: "export"`. On the static deployment the client
# automatically falls back to the deterministic in-browser buildCutSheet()
# (see src/web/sections/RenderStudio.tsx), so the RENDER MY CUT flow stays
# fully functional — same cut sheet, same checksums, just no server ledger.
#
# This is the exact script .github/workflows/deploy-pages.yml runs in CI.
# ---------------------------------------------------------------------------
set -euo pipefail

BASE_PATH="${1:-}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PARKED=0
cleanup() {
  if [ "$PARKED" -eq 1 ] && [ -d "$ROOT/.api-parked" ]; then
    mv "$ROOT/.api-parked" "$ROOT/src/app/api"
    echo "-> restored src/app/api"
  fi
}
trap cleanup EXIT

if [ -d src/app/api ]; then
  mv src/app/api .api-parked
  PARKED=1
  echo "-> parked src/app/api (static export has no route handlers)"
fi

echo "-> building static export (basePath='${BASE_PATH}')"
NEXT_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH="$BASE_PATH" bunx next build

# The static lane builds with distDir .next-static (so it never collides with
# a running dev server). With a custom distDir, Next.js places the export in
# the distDir itself — normalize the artifact to out/ either way.
rm -rf out
if [ -d .next-static ]; then
  mv .next-static out
fi

if [ ! -f out/index.html ]; then
  echo "ERROR: static export incomplete — out/index.html missing" >&2
  exit 1
fi

echo
echo "static export complete -> out/ ($(find out -type f | wc -l) files, basePath='${BASE_PATH}')"
