'use client';

/**
 * HYPERREEL — the cut itself.
 *
 * One composition, four scenes, all timings derived from
 * /shared/theatre/landing.json. Played through <Player> with fully custom
 * chrome (see /src/web). Zero framer-motion in this layer.
 */
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { choreography, palette, timedScenes } from '@/shared/choreography';
import { IntroScene } from './scenes/IntroScene';
import { NameScene } from './scenes/NameScene';
import { KineticScene } from './scenes/KineticScene';
import { OutroScene } from './scenes/OutroScene';
import { GrainOverlay, Letterbox, TimecodeOverlay } from './overlays';

export interface CutProps {
  name?: string;
  cutId?: string;
}

function SceneRouter({ id, name }: { id: string; name: string }) {
  switch (id) {
    case 'intro':
      return <IntroScene />;
    case 'name':
      return <NameScene name={name} />;
    case 'kinetic':
      return <KineticScene name={name} />;
    case 'outro':
      return <OutroScene name={name} />;
    default:
      return null;
  }
}

export const HyperReelCut: React.FC<CutProps> = ({ name = 'YOU', cutId = 'LIVE' }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        color: palette.ink,
        fontFamily: 'var(--font-display), sans-serif',
      }}
    >
      {timedScenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.from}
          durationInFrames={scene.durationInFrames}
          name={scene.label}
        >
          <SceneRouter id={scene.id} name={name} />
        </Sequence>
      ))}

      <Letterbox />
      <TimecodeOverlay cutId={cutId} />
      <GrainOverlay opacity={0.08} />
      <div
        style={{
          position: 'absolute',
          bottom: '5.5%',
          left: 0,
          right: 0,
          height: 2,
          background: choreography.palette.acid,
          transformOrigin: 'left center',
        }}
      />
    </AbsoluteFill>
  );
};
