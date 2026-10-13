'use client';

/**
 * HYPERREEL — footer: giant wordmark, links, violet reverse marquee.
 */
import { choreography } from '@/shared/choreography';
import { ReverseMarquee } from './Marquee';

export function Footer() {
  const f = choreography.copy.footer;
  return (
    <footer className="relative z-10 mt-10 border-t border-hr">
      <ReverseMarquee />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8">
        <p
          data-reveal
          className="font-display text-[clamp(3rem,13.5vw,11rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.03em]"
        >
          HYPERREEL
          <span className="align-top font-mono text-[0.22em] tracking-normal text-acid">®</span>
        </p>

        <div className="mt-12 flex flex-col gap-6 border-t border-hr pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] tracking-[0.26em] text-violet">{f.ecosystem}</span>
            <span className="font-mono text-[11px] tracking-[0.26em] text-dim">{f.tagline}</span>
            <a
              href="#top"
              className="w-fit font-mono text-[11px] tracking-[0.26em] text-acid underline-offset-4 hover:underline"
            >
              {f.social}
            </a>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <span className="font-mono text-[10px] tracking-[0.24em] text-dim">{f.rights}</span>
            <span className="font-mono text-[10px] tracking-[0.24em] text-dim">{f.signoff}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
