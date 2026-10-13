'use client';

/**
 * HYPERREEL — fixed DOM grain/scanline overlay (web chrome layer).
 */
export function GrainOverlay() {
  const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{ backgroundImage: NOISE, mixBlendMode: 'soft-light' }}
      />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(244,244,239,0.6) 0 1px, transparent 1px 4px)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(5,5,8,0.55) 100%)',
        }}
      />
    </div>
  );
}
