'use client';

/**
 * HYPERREEL — Scene 03: THE MESSAGE.
 * JSON-tuned hard cuts (video.kinetic.framesPerLine); background flips through
 * the palette; line 07 drops the director's name mid-burst. Pure function of frame.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { choreography, palette, pal, sceneById } from '@/shared/choreography';

const K = choreography.video.kinetic;
const DURATION = sceneById('kinetic')?.durationInFrames ?? 96;

export const KineticScene: React.FC<{ name: string }> = ({ name }) => {
  const frame = useCurrentFrame();

  const index = Math.min(K.lines.length - 1, Math.floor(frame / K.framesPerLine));
  const local = frame - index * K.framesPerLine;

  const line = (K.lines[index] ?? '').replace('{NAME}', name);
  const bg = pal(K.bgCycle[index] ?? 'bg');
  const ink = pal(K.inkCycle[index] ?? 'ink');

  // punch-in: 1.16 -> 1.0 over the first 4 frames of each cut
  const settle = interpolate(local, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (t) => 1 - Math.pow(1 - t, 4),
  });
  const scale = 1 + (1 - settle) * 0.16;
  const slamY = (1 - settle) * 44;

  const isLongLine = line.length > 11;
  const fontSize = isLongLine ? 150 : 210;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-display), sans-serif',
          fontWeight: 800,
          fontSize,
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
          color: ink,
          textTransform: 'uppercase',
          textAlign: 'center',
          transform: `scale(${scale}) translateY(${slamY}px)`,
          padding: '0 60px',
        }}
      >
        {line}
      </div>

      {/* segment ticks */}
      <div
        style={{
          position: 'absolute',
          bottom: '14%',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 10,
          fontFamily: 'var(--font-mono), monospace',
        }}
      >
        {K.lines.map((_, i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 5,
              background: i <= index ? ink : 'rgba(128,128,128,0.35)',
            }}
          />
        ))}
      </div>

      {/* cut counter */}
      <div
        style={{
          position: 'absolute',
          top: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: 18,
          letterSpacing: '0.3em',
          color: ink,
          opacity: 0.75,
        }}
      >
        CUT {String(index + 1).padStart(2, '0')}/{String(K.lines.length).padStart(2, '0')}
      </div>

      {/* edge registration marks */}
      <div
        style={{
          position: 'absolute',
          top: '12%',
          right: '6%',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: 16,
          letterSpacing: '0.2em',
          color: ink,
          opacity: 0.55,
        }}
      >
        {bg === palette.bg ? `ACID ${palette.acid}` : `INK ${palette.bg}`}
      </div>
    </AbsoluteFill>
  );
};
