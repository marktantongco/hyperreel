'use client';

/**
 * HYPERREEL — manifesto: staircase-indented statement lines with
 * accent words pulled out in acid.
 */
import type { ReactNode } from 'react';
import { choreography } from '@/shared/choreography';

const ACCENTS = ['cinema', 'currency', 'three seconds', 'thumb', 'you'];

function accentify(line: string): ReactNode {
  let out: ReactNode = line;
  for (const word of ACCENTS) {
    if (!line.toLowerCase().includes(word)) continue;
    const parts = String(out).split(new RegExp(`(${word})`, 'i'));
    out = parts.map((part, i) =>
      part.toLowerCase() === word.toLowerCase() ? (
        <em key={i} className="not-italic text-acid">
          {part}
        </em>
      ) : (
        part
      ),
    );
  }
  return out;
}

export function Manifesto() {
  const m = choreography.copy.manifesto;
  const stagger = choreography.landing.timing.reveal.lineStagger;
  const indents = ['', 'sm:pl-[9vw]', 'sm:pl-[18vw]', 'sm:pl-[27vw]'];

  return (
    <section id="manifesto" className="relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <p data-reveal className="mb-12 font-mono text-[11px] tracking-[0.3em] text-dim">
        {m.eyebrow}
      </p>
      <div className="space-y-4">
        {m.lines.map((line, i) => (
          <p
            key={line}
            data-reveal
            data-reveal-delay={String(i * stagger)}
            className={`font-display text-[clamp(1.75rem,4.6vw,3.75rem)] font-bold leading-[1.05] tracking-tight ${indents[i] ?? ''}`}
          >
            {accentify(line)}
          </p>
        ))}
      </div>
      <p data-reveal className="mt-14 max-w-xl font-mono text-xs leading-relaxed tracking-wide text-dim sm:text-sm">
        {m.outro}
      </p>
    </section>
  );
}
