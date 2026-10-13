'use client';

/**
 * HYPERREEL — landing orchestrator.
 *
 * One scroll master: ScrollTrigger maps document scroll to progress 0..1
 * into a ref (never React state) — the fixed r3f canvas reads it every
 * frame. DOM sections reveal through their own ScrollTriggers; the hero
 * gets a load timeline. Framer Motion stays in the chrome components.
 */
import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LandingCanvas } from '@/web/components/LandingCanvas';
import { GrainOverlay } from '@/web/components/GrainOverlay';
import { Nav } from '@/web/components/Nav';
import { Hero } from '@/web/sections/Hero';
import { Marquee } from '@/web/sections/Marquee';
import { Manifesto } from '@/web/sections/Manifesto';
import { Work } from '@/web/sections/Work';
import { Studio } from '@/web/sections/Studio';
import { RenderStudio } from '@/web/sections/RenderStudio';
import { Footer } from '@/web/sections/Footer';
import { createProgressRef, type ProgressRef } from '@/drivers/heroDriver';
import { choreography } from '@/shared/choreography';

export default function LandingExperience() {
  const T = choreography.landing.timing;
  const progressRef = useMemo<ProgressRef>(() => createProgressRef(0), []);
  const mainRef = useRef<HTMLElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // --- the scroll master -------------------------------------------
    const master = ScrollTrigger.create({
      trigger: mainRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progressRef.current = self.progress;
        // direct DOM write — the readout is chrome, not choreography state
        if (readoutRef.current) {
          readoutRef.current.textContent = String(Math.round(self.progress * 100)).padStart(3, '0');
        }
      },
    });

    // --- hero load timeline (every value from landing.json timing.load) ---
    const intro = gsap.timeline({ delay: T.load.delay });
    intro
      .fromTo(
        '[data-hero-line]',
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: T.load.lineDuration,
          ease: T.load.lineEase,
          stagger: T.load.lineStagger,
        },
      )
      .fromTo(
        '[data-hero-fade]',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: T.load.fadeDuration,
          ease: 'power2.out',
          stagger: T.load.fadeStagger,
        },
        `-=${T.load.fadeOverlap}`,
      );

    // --- section reveals (timing.reveal) -------------------------------
    const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    const tweens = reveals.map((el) =>
      gsap.fromTo(
        el,
        { y: T.reveal.y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: T.reveal.duration,
          ease: T.reveal.ease,
          delay: parseFloat(el.dataset.revealDelay ?? '0'),
          scrollTrigger: { trigger: el, start: 'top 90%' },
        },
      ),
    );

    return () => {
      master.kill();
      intro.kill();
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [progressRef, T]);

  return (
    <div className="relative min-h-screen bg-bg">
      <LandingCanvas progressRef={progressRef} />
      <GrainOverlay />
      <Nav />
      {/* live scroll readout — written directly from the scroll master */}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-40 flex items-center gap-2 border border-hr bg-bg/60 px-3 py-2 font-mono text-[10px] tracking-[0.24em] text-dim backdrop-blur-sm"
        aria-hidden="true"
      >
        <span className="h-1.5 w-1.5 bg-acid" />
        SCROLL <span ref={readoutRef} className="text-acid">000</span>%
      </div>
      <main ref={mainRef} className="relative z-10 flex min-h-screen flex-col">
        <Hero />
        <Marquee />
        <Manifesto />
        <Work />
        <Studio />
        <RenderStudio />
        <Footer />
      </main>
    </div>
  );
}
