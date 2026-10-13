'use client';

/**
 * HYPERREEL — hero. Giant stacked display type over the live 3D rig.
 * Line reveal is a GSAP load timeline (see LandingExperience); scroll
 * reveals use data-reveal attributes.
 */
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { choreography } from '@/shared/choreography';

export function Hero() {
  const hero = choreography.copy.hero;
  const bounce = choreography.landing.timing.scrollHint.bounceSeconds;

  return (
    <section id="top" className="relative flex min-h-svh flex-col justify-center px-5 pt-24 sm:px-8">
      <p
        data-hero-fade
        className="mb-6 font-mono text-[11px] tracking-[0.3em] text-acid sm:text-xs"
      >
        {hero.eyebrow}
      </p>

      <h1 className="relative z-10 font-display font-extrabold uppercase leading-[0.9] tracking-[-0.03em]">
        {hero.lines.map((line, i) => (
          <span key={line} className="block overflow-hidden pb-[0.06em]">
            <span
              data-hero-line
              className={`block text-[clamp(3.4rem,13vw,10.5rem)] ${
                i === 1 ? 'text-outline' : ''
              }`}
              style={i === 2 ? { color: 'var(--color-acid)' } : undefined}
            >
              {line}
            </span>
          </span>
        ))}
      </h1>

      <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <p
          data-hero-fade
          className="max-w-md text-base leading-relaxed text-ink/60 sm:text-lg"
        >
          {hero.tagline}
        </p>

        <div data-hero-fade className="flex flex-col items-start gap-4 sm:items-end">
          <motion.a
            href="#render"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-full bg-acid px-7 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-black"
          >
            {hero.cta} <span aria-hidden>→</span>
          </motion.a>
        </div>
      </div>

      <div
        data-hero-fade
        className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] tracking-[0.32em] text-dim">
          {hero.scrollHint}
        </span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: bounce, repeat: Infinity, ease: 'easeInOut' }}
          className="text-acid"
        >
          <ArrowDown className="h-4 w-4" />
        </motion.span>
      </div>
    </section>
  );
}
