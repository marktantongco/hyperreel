import type { NextConfig } from "next";

/**
 * Two build lanes, one codebase:
 *
 *  Dynamic (default — sandbox + Vercel): output "standalone", full app with
 *  the ledger-backed render desk (POST /api/render, Prisma).
 *
 *  Static  (NEXT_STATIC_EXPORT=1 — GitHub Pages): output "export" with an
 *  optional basePath for project pages. Route handlers don't exist on this
 *  lane; the client falls back to the deterministic in-browser
 *  buildCutSheet() so RENDER MY CUT works everywhere. See
 *  scripts/build-static.sh + .github/workflows/deploy-pages.yml.
 */
const isStaticExport = process.env.NEXT_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        images: { unoptimized: true },
        basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
        // separate build dir so a static export never collides with a
        // concurrently running dev server (and vice versa)
        distDir: ".next-static",
      }
    : { output: "standalone" }),
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
