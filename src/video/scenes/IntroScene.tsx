'use client';

/**
 * HYPERREEL — Scene 01: OPENING TITLES.
 * The shared rig assembles from pure wireframe into full iridescence while
 * the wordmark types itself on. Everything is a pure function of `frame`.
 */
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { HeroRig } from '@/shared/three/HeroRig';
import { CameraRig } from '@/shared/three/CameraRig';
import { introHero, introCameraPose } from '@/drivers/heroDriver';
import { choreography, palette, sceneById } from '@/shared/choreography';

const V = choreography.video;
const DURATION = sceneById('intro')?.durationInFrames ?? 84;

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // progress is a pure closure over the CURRENT frame — applied inside
  // useFrame, so every rendered frame maps 1:1 to its pose.
  const getProgress = () => frame / DURATION;

  const wordmark = V.intro.wordmark;
  const letters = wordmark.split('');

  const presentsOpacity = interpolate(frame, [42, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const presentsTracking = interpolate(frame, [42, 56], [0.9, 0.32], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const viewfinderOpacity = interpolate(frame, [4, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg }}>
      <AbsoluteFill>
        <ThreeCanvas
          width={V.width}
          height={V.height}
          camera={{ fov: 42, position: [0, 0.5, 11.5], near: 0.1, far: 100 }}
        >
          <CameraRig getProgress={getProgress} getCameraPose={introCameraPose} />
          <HeroRig getProgress={getProgress} getHeroPose={introHero} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* viewfinder grid */}
      <AbsoluteFill style={{ opacity: viewfinderOpacity * 0.5, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: 1, background: palette.line }} />
        <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: 1, background: palette.line }} />
        <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: 1, background: palette.line }} />
        <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: 1, background: palette.line }} />
      </AbsoluteFill>

      {/* wordmark */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800,
            fontSize: 190,
            lineHeight: 1,
            letterSpacing: '-0.02em',
            color: palette.ink,
            display: 'flex',
          }}
        >
          {letters.map((ch, i) => {
            const s = spring({
              frame: frame - (V.intro.letterStart + i * V.intro.letterStagger),
              fps,
              config: { damping: 200, mass: 0.6 },
            });
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: s,
                  transform: `translateY(${(1 - s) * 160}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: 26,
            letterSpacing: `${presentsTracking}em`,
            color: palette.dim,
            opacity: presentsOpacity,
            textTransform: 'uppercase',
          }}
        >
          {V.intro.presents}
        </div>
      </AbsoluteFill>

      {/* meta strip */}
      <div
        style={{
          position: 'absolute',
          bottom: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: 16,
          letterSpacing: '0.2em',
          color: palette.dim,
          opacity: presentsOpacity,
        }}
      >
        {V.width}×{V.height} — {V.fps}FPS — CHOREOGRAPHY v{choreography.version}
      </div>
    </AbsoluteFill>
  );
};
