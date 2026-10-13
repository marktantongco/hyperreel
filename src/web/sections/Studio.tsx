'use client';

/**
 * HYPERREEL — studio process + animated stats. Stats count up on scroll
 * via GSAP (deterministic tween, not a clock).
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { choreography } from '@/shared/choreography';

function StatValue({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const T = choreography.landing.timing.statCount;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;
    const proxy = { v: 0 };
    const tween = gsap.to(proxy, {
      v: value,
      duration: T.duration,
      ease: T.ease,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(proxy.v));
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value, T]);

  return <span ref={ref}>0</span>;
}

export function Studio() {
  const s = choreography.copy.studio;

  return (
    <section id="studio" className="relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <div data-reveal className="mb-14">
        <p className="mb-4 font-mono text-[11px] tracking-[0.3em] text-dim">{s.eyebrow}</p>
        <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
          {s.title}
        </h2>
      </div>

      {/* hairline process grid */}
      <div data-reveal className="grid gap-px border border-hr bg-hr md:grid-cols-2 lg:grid-cols-4">
        {s.steps.map((step) => (
          <div key={step.n} className="group flex min-h-[220px] flex-col gap-4 bg-bg/95 p-6 transition-colors duration-300 hover:bg-panel">
            <span className="font-mono text-xs tracking-[0.24em] text-acid">{step.n}</span>
            <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight">
              {step.title}
            </h3>
            <p className="text-sm leading-relaxed text-ink/55">{step.body}</p>
          </div>
        ))}
      </div>

      {/* stats */}
      <div className="mt-20 grid grid-cols-1 gap-10 sm:grid-cols-3">
        {s.stats.map((stat) => (
          <div key={stat.unit} data-reveal className="flex flex-col gap-2">
            <p className="font-display text-6xl font-extrabold tracking-tight sm:text-7xl">
              <StatValue value={stat.value} />
              <span className="ml-2 align-top font-mono text-base tracking-[0.2em] text-acid">
                {stat.unit}
              </span>
            </p>
            <p className="font-mono text-[10px] tracking-[0.24em] text-dim">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
