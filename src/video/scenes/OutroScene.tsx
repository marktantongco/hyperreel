'use client';

/**
 * HYPERREEL — Scene 04: END CARD.
 * "Directed by {name}" credit over the giant outlined wordmark, then hold.
 */
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { choreography, palette, sceneById } from '@/shared/choreography';

const O = choreography.video.outro;
const DURATION = sceneById('outro')?.durationInFrames ?? 78;

export const OutroScene: React.FC<{ name: string }> = ({ name }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const directedOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const nameSpring = spring({
    frame: frame - 8,
    fps,
    config: { damping: 200, mass: 0.7 },
  });

  const brandSpring = spring({
    frame: frame - 26,
    fps,
    config: { damping: 200, mass: 0.9 },
  });

  const metaOpacity = interpolate(frame, [46, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ctaOpacity = interpolate(frame, [58, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const holdBreathe = interpolate(frame, [DURATION - 14, DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* soft radial glow behind the card */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 45% at 50% 52%, rgba(200,255,46,0.07), transparent 70%)`,
        }}
      />

      {/* giant outlined wordmark */}
      <div
        style={{
          position: 'absolute',
          fontFamily: 'var(--font-display), sans-serif',
          fontWeight: 800,
          fontSize: 360,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          color: 'transparent',
          WebkitTextStroke: `2px ${palette.acid}`,
          opacity: brandSpring * 0.5,
          transform: `scale(${0.94 + brandSpring * 0.06 + holdBreathe * 0.012})`,
        }}
      >
        {O.brand}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26,
          transform: `translateY(${(1 - nameSpring) * 60}px)`,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 24,
            letterSpacing: '0.45em',
            color: palette.acid,
            opacity: directedOpacity,
          }}
        >
          {O.directed}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800,
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: '-0.01em',
            color: palette.ink,
            textTransform: 'uppercase',
            opacity: nameSpring,
            textAlign: 'center',
            maxWidth: '84%',
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 19,
            letterSpacing: '0.3em',
            color: palette.dim,
            opacity: metaOpacity,
          }}
        >
          {O.meta}
        </div>
        <div
          style={{
            marginTop: 26,
            padding: '14px 30px',
            border: `1px solid ${palette.line}`,
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 19,
            letterSpacing: '0.28em',
            color: palette.ink,
            opacity: ctaOpacity,
          }}
        >
          {O.cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};
