'use client';

/**
 * HYPERREEL — acid marquee strip + violet reverse strip (footer bookend).
 * CSS-keyframe chrome — the choreography (speed + copy) lives in landing.json.
 */
import { choreography } from '@/shared/choreography';

function MarqueeRow({
  items,
  className,
  innerClassName,
  seconds,
}: {
  items: string[];
  className?: string;
  innerClassName?: string;
  seconds: number;
}) {
  const strip = [...items, ...items, ...items, ...items];
  return (
    <div className={`overflow-hidden py-3.5 ${className ?? ''}`} aria-hidden="true">
      <div
        className={`flex w-max items-center gap-10 whitespace-nowrap ${innerClassName ?? ''}`}
        style={{ animationDuration: `${seconds}s` }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-10">
            {strip.map((item, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-10">
                <span className="font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
                  {item}
                </span>
                <span className="font-display text-lg" aria-hidden>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  const T = choreography.landing.timing;
  return (
    <section className="relative z-10 my-16 -rotate-[1.4deg] scale-[1.02] border-y-2 border-black bg-acid text-black">
      <MarqueeRow
        items={choreography.copy.marquee}
        innerClassName="animate-hr-marquee"
        seconds={T.marqueeSeconds}
      />
    </section>
  );
}

export function ReverseMarquee() {
  const T = choreography.landing.timing;
  return (
    <div className="relative z-10 rotate-[1deg] border-y border-ink/20 bg-violet/95 text-black">
      <MarqueeRow
        items={choreography.copy.marqueeReverse}
        innerClassName="animate-hr-marquee-rev"
        seconds={T.marqueeReverseSeconds}
      />
    </div>
  );
}
