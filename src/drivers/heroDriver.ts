/**
 * HYPERREEL — progress drivers.
 *
 * Landing: ScrollTrigger writes normalized scroll progress into a ref;
 * drivers map progress -> transforms every rendered frame.
 * Video:   Remotion frame / durationInFrames is the same progress.
 *
 * Zero-overlap doctrine: this file is shared by BOTH renderers and must
 * never import framer-motion, React, or read a clock. Pure functions only.
 */
import { choreography } from '@/shared/choreography';
import { buildSceneSamplers, sampleHeroPose, sampleCameraPose, sampleParticleField } from './sample';
import type { CameraPose, HeroPose, ParticleFieldPose } from '@/shared/choreography';

const L = choreography.landing;
const V = choreography.video;

/** A mutable progress cell shared between the scroll driver and the r3f loop. */
export interface ProgressRef {
  current: number;
}

export function createProgressRef(initial = 0): ProgressRef {
  return { current: initial };
}

// ---------------------------------------------------------------------------
// Landing (scroll space: progress * scrollFrames -> tracks)
// ---------------------------------------------------------------------------

export const landingHero = (progress: number): HeroPose =>
  sampleHeroPose(L.hero.track, progress * L.scrollFrames);

export const landingCamera = (progress: number): CameraPose =>
  sampleCameraPose(L.camera.track, progress * L.scrollFrames);

export const landingParticles = (progress: number): ParticleFieldPose =>
  sampleParticleField(L.particles.track, progress * L.scrollFrames);

// ---------------------------------------------------------------------------
// Video scenes (scene space: progress * sceneDuration -> tracks)
// ---------------------------------------------------------------------------

const intro = buildSceneSamplers(V.introRig.track, V.introCamera.track, V.scenes[0].durationInFrames);
const name = buildSceneSamplers(V.nameRig.track, V.nameCamera.track, V.scenes[1].durationInFrames);

export const introHero = intro.hero;
export const introCameraPose = intro.camera;
export const nameHero = name.hero;
export const nameCameraPose = name.camera;
