'use client';

/**
 * HYPERREEL — Scene 02: A FILM BY {NAME}.
 * The director's name takes the main title. Letter stagger, per-letter
 * jitter and the underline sweep are all pure functions of (frame, name).
 */
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { HeroRig } from '@/shared/three/HeroRig';
import { CameraRig } from '@/shared/three/CameraRig';
import { nameHero, nameCameraPose } from '@/drivers/heroDriver';
import { choreography, palette, sceneById } from '@/shared/choreography';

const V = choreography.video;
const DURATION = sceneById('name')?.durationInFrames ?? 90;

function nameFontSize(name: string): number {
  const len = name.length;
  if (len <= 8) return 230;
  if (len <= 12) return 175;
  if (len <= 18) return 138;
  return 112;
}

export const NameScene: React.FC<{ name: string }> = ({ name }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const getProgress = () => frame / DURATION;

  const letters = name.split('');
  const fontSize = nameFontSize(name);

  const bylineOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bylineTracking = interpolate(frame, [0, 12], [0.8, 0.42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const underlineScale = interpolate(frame, [44, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });

  const noteOpacity = interpolate(frame, [62, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // slow creep punch-in on the whole card, driven purely by frame
  const cardScale = 1 + interpolate(frame, [0, DURATION], [0, 0.05]);

  const stripesOffset = interpolate(frame, [0, DURATION], [0, -160]);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg }}>
      <AbsoluteFill>
        <ThreeCanvas
          width={V.width}
          height={V.height}
          camera={{ fov: 42, position: [0.35, 0.05, 10.2], near: 0.1, far: 100 }}
        >
          <CameraRig getProgress={getProgress} getCameraPose={nameCameraPose} />
          <HeroRig getProgress={getProgress} getHeroPose={nameHero} bob={0.05} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* drifting diagonal stripes */}
      <AbsoluteFill
        style={{
          opacity: 0.06,
          backgroundImage: `repeating-linear-gradient(-45deg, ${palette.ink} 0 2px, transparent 2px 26px)`,
          backgroundPositionY: stripesOffset,
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 36,
          transform: `scale(${cardScale})`,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 28,
            letterSpacing: `${bylineTracking}em`,
            color: palette.acid,
            opacity: bylineOpacity,
          }}
        >
          {V.name.byline}
        </div>

        <div style={{ position: 'relative', display: 'flex', maxWidth: '86vw' }}>
          <div
            style={{
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize,
              lineHeight: 1,
              letterSpacing: '-0.015em',
              color: palette.ink,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              textTransform: 'uppercase',
            }}
          >
            {letters.map((ch, i) => {
              const s = spring({
                frame: frame - (V.name.letterStart + i * V.name.letterStagger),
                fps,
                config: { damping: 14, stiffness: 130, mass: 0.9 },
              });
              const jitter = random(`${name}-jit-${i}`) * 26 - 13;
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    minWidth: ch === ' ' ? '0.32em' : undefined,
                    opacity: s,
                    transform: `translateY(${(1 - s) * 130}px) rotate(${(1 - s) * jitter}deg)`,
                  }}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              );
            })}
          </div>
          {/* underline sweep */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: -22,
              height: 6,
              background: palette.acid,
              transformOrigin: 'left center',
              transform: `scaleX(${underlineScale})`,
            }}
          />
        </div>

        <div
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 20,
            letterSpacing: '0.3em',
            color: palette.dim,
            opacity: noteOpacity,
          }}
        >
          {V.name.note}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
