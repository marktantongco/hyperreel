'use client';

/**
 * HYPERREEL — selected work. Four fictional cuts, each with a
 * deterministic gradient "keyframe plate" derived from its hue in
 * landing.json (same ramp the shader uses: acid -> violet -> pink).
 */
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { choreography, palette, type Project } from '@/shared/choreography';

function mix(a: [number, number, number], b: [number, number, number], t: number) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

const ACID: [number, number, number] = [200, 255, 46];
const VIOLET: [number, number, number] = [157, 123, 255];
const PINK: [number, number, number] = [255, 77, 141];

/** Mirrors the shader ramp in HeroRig — hue 0 = acid, 1 = violet, 2 = pink. */
function hueColor(hue: number): string {
  const t = Math.min(2, Math.max(0, hue));
  const c = t <= 1 ? mix(ACID, VIOLET, t) : mix(VIOLET, PINK, t - 1);
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function ProjectCard({ project, i }: { project: Project; i: number }) {
  const accent = hueColor(project.hue);
  const featured = project.featured === true;
  return (
    <motion.article
      data-reveal
      data-reveal-delay={String((i % 2) * choreography.landing.timing.reveal.cardStagger)}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`group relative overflow-hidden border bg-panel/70 backdrop-blur-sm ${
        featured ? 'border-violet/40 md:col-span-2' : 'border-hr'
      }`}
    >
      {/* keyframe plate */}
      <div className={`relative overflow-hidden ${featured ? 'aspect-[21/9]' : 'aspect-[16/9]'}`}>
        <div
          className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]"
          style={{
            background: `
              radial-gradient(ellipse 70% 90% at 25% 30%, ${accent}38, transparent 60%),
              radial-gradient(ellipse 55% 70% at 78% 68%, ${accent}26, transparent 62%),
              conic-gradient(from 210deg at 60% 40%, ${accent}1f, #0a0a0e 40%, ${accent}14 75%, #0a0a0e)
            `,
          }}
        />
        {/* ghost index */}
        <span
          className="absolute -bottom-5 right-3 font-display text-[7rem] font-extrabold leading-none opacity-[0.14] transition-opacity duration-300 group-hover:opacity-25"
          style={{ WebkitTextStroke: `1.5px ${accent}`, color: 'transparent' }}
          aria-hidden
        >
          {project.index}
        </span>
        {/* scan lines */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(244,244,239,0.5) 0 1px, transparent 1px 5px)',
          }}
          aria-hidden
        />
        {/* play chip — the in-house card links to the gateway, not a reel */}
        <span className="absolute left-4 top-4 flex items-center gap-2 border border-ink/20 bg-black/45 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] backdrop-blur-sm">
          {featured ? (
            <span
              className="inline-block h-1.5 w-1.5 animate-pulse"
              style={{ background: accent }}
              aria-hidden
            />
          ) : (
            <Play className="h-3 w-3" style={{ color: accent }} fill={accent} />
          )}
          {featured ? 'LIVE IN THIS REPO' : `00:0${(i + 4) * 3}`}
        </span>
        <span
          className="absolute bottom-4 right-4 font-mono text-[10px] tracking-[0.22em]"
          style={{ color: accent }}
        >
          {project.year}
        </span>
      </div>

      {/* meta */}
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
            {project.title}
          </h3>
          <span className="font-mono text-[10px] tracking-[0.2em] text-dim">{project.index}</span>
        </div>
        <p className="font-mono text-[11px] tracking-[0.22em] text-dim">
          {project.client} — {project.kind}
        </p>
        {featured && project.blurb ? (
          <p className="max-w-3xl border-l-2 pl-4 text-sm leading-relaxed text-ink/60" style={{ borderColor: accent }}>
            {project.blurb}
          </p>
        ) : null}
        <div className="mt-1 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="border border-hr px-2 py-1 font-mono text-[10px] tracking-[0.16em] text-ink/70 transition-colors group-hover:border-ink/30"
              style={{ borderColor: undefined }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* hover frame line */}
      <span
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
        style={{ background: accent }}
        aria-hidden
      />
    </motion.article>
  );
}

export function Work() {
  const w = choreography.copy.work;
  return (
    <section id="work" className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <div data-reveal className="mb-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-4 font-mono text-[11px] tracking-[0.3em] text-dim">{w.eyebrow}</p>
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
            {w.title}
          </h2>
        </div>
        <span className="font-mono text-xs tracking-[0.24em]" style={{ color: palette.acid }}>
          ({String(w.projects.length).padStart(2, '0')})
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {w.projects.map((p, i) => (
          <ProjectCard key={p.title} project={p} i={i} />
        ))}
      </div>
    </section>
  );
}
