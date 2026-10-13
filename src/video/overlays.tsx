'use client';

/**
 * HYPERREEL — video overlays.
 *
 * Composition-space chrome shared by every scene: film grain (deterministic,
 * seeded by frame — never Math.random), cinema letterbox bars, and a
 * studio timecode. VIDEO LAYER: framer-motion is banned here (CI greps).
 */
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { palette, timedScenes, totalVideoFrames, choreography } from '@/shared/choreography';

const NOISE_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

export function GrainOverlay({ opacity = 0.08 }: { opacity?: number }) {
  const frame = useCurrentFrame();
  const x = Math.floor(random(`grain-x-${frame}`) * 240);
  const y = Math.floor(random(`grain-y-${frame}`) * 240);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: NOISE_URI,
        backgroundPosition: `${-x}px ${-y}px`,
        opacity,
        mixBlendMode: 'overlay',
        pointerEvents: 'none',
      }}
    />
  );
}

export function Letterbox() {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '5.5%',
          background: '#000',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '5.5%',
          background: '#000',
        }}
      />
    </>
  );
}

export function sceneAtFrame(frame: number) {
  const scene = timedScenes.find(
    (s) => frame >= s.from && frame < s.from + s.durationInFrames,
  );
  return scene ?? timedScenes[timedScenes.length - 1];
}

export function TimecodeOverlay({ cutId }: { cutId: string }) {
  const frame = useCurrentFrame();
  const fps = choreography.video.fps;
  const scene = sceneAtFrame(frame);
  const totalSeconds = Math.floor(totalVideoFrames / fps);
  const mm = String(Math.floor(frame / fps / 60)).padStart(2, '0');
  const ss = String(Math.floor(frame / fps) % 60).padStart(2, '0');
  const ff = String(frame % fps).padStart(2, '0');
  const totalMm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const totalSs = String(totalSeconds % 60).padStart(2, '0');

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily: 'var(--font-mono), monospace' }}>
      {/* top-left: cut identity */}
      <div
        style={{
          position: 'absolute',
          top: '7.5%',
          left: '3.5%',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontSize: 22,
          letterSpacing: '0.14em',
          color: palette.dim,
        }}
      >
        <span style={{ color: palette.acid }}>■</span>
        <span>HYPERREEL CUT</span>
        <span style={{ color: palette.ink, opacity: 0.8 }}>{cutId.slice(0, 8).toUpperCase()}</span>
      </div>
      {/* top-right: timecode */}
      <div
        style={{
          position: 'absolute',
          top: '7.5%',
          right: '3.5%',
          fontSize: 22,
          letterSpacing: '0.14em',
          color: palette.ink,
        }}
      >
        TC {mm}:{ss}:{ff} <span style={{ color: palette.dim }}>/ {totalMm}:{totalSs} @ {fps}FPS</span>
      </div>
      {/* bottom-left: active chapter */}
      <div
        style={{
          position: 'absolute',
          bottom: '7.5%',
          left: '3.5%',
          fontSize: 22,
          letterSpacing: '0.14em',
          color: palette.acid,
        }}
      >
        CH.{String(timedScenes.indexOf(scene) + 1).padStart(2, '0')} — {scene.label}
      </div>
      {/* bottom-right: frame counter */}
      <div
        style={{
          position: 'absolute',
          bottom: '7.5%',
          right: '3.5%',
          fontSize: 22,
          letterSpacing: '0.14em',
          color: palette.dim,
        }}
      >
        F{String(frame).padStart(3, '0')}/{totalVideoFrames}
      </div>
    </AbsoluteFill>
  );
}
