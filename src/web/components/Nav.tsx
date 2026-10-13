'use client';

/**
 * HYPERREEL — top navigation (web chrome, framer-motion territory).
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clapperboard } from 'lucide-react';
import { choreography } from '@/shared/choreography';

export function Nav() {
  const nav = choreography.copy.nav;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-hr bg-bg/70 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#top"
          className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight"
          aria-label="HYPERREEL — back to top"
        >
          <Clapperboard className="h-5 w-5 text-acid" strokeWidth={2.2} />
          {nav.brand}
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {nav.links.map((link) => (
            <motion.a
              key={link.href}
              href={link.href}
              whileHover={{ y: -2 }}
              className="group relative font-mono text-[11px] font-medium tracking-[0.22em] text-dim transition-colors hover:text-ink"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-acid transition-all duration-200 group-hover:w-full" />
            </motion.a>
          ))}
        </div>

        <motion.a
          href="#render"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-full bg-acid px-4 py-2 font-mono text-[11px] font-bold tracking-[0.14em] text-black sm:px-5 sm:py-2.5"
        >
          {nav.cta}
        </motion.a>
      </nav>
    </header>
  );
}
