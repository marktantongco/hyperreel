/**
 * HYPERREEL — keyframe sampling.
 *
 * Tracks are plain arrays of { frame, value, ease }. Sampling is a pure
 * function of (track, frame): the ease named on a key is the GSAP ease
 * used while APPROACHING that key. 'none' is GSAP's linear ease.
 *
 * Used identically by the landing renderer (progress * scrollFrames)
 * and the video renderer (progress * sceneDuration) — this is what
 * guarantees "frame N rendered twice is pixel-identical".
 */
import gsap from 'gsap';
import type { CameraPose, CameraTrack, HeroPose, HeroTrack, NumberKey, ParticleFieldPose, ParticleTrack, Vec3, Vec3Key } from '@/shared/choreography';

const easeCache = new Map<string, (t: number) => number>();

export function getEase(name?: string): (t: number) => number {
  const key = name ?? 'none';
  let fn = easeCache.get(key);
  if (!fn) {
    fn = gsap.parseEase(key) as (t: number) => number;
    easeCache.set(key, fn);
  }
  return fn;
}

export function sampleNumber(track: NumberKey[], frame: number): number {
  if (track.length === 0) return 0;
  if (frame <= track[0].frame) return track[0].value;
  for (let i = 1; i < track.length; i++) {
    const key = track[i];
    if (frame <= key.frame) {
      const prev = track[i - 1];
      const span = key.frame - prev.frame;
      const t = span <= 0 ? 1 : (frame - prev.frame) / span;
      const eased = getEase(key.ease)(t);
      return prev.value + (key.value - prev.value) * eased;
    }
  }
  return track[track.length - 1].value;
}

export function sampleVec3(track: Vec3Key[], frame: number): Vec3 {
  if (track.length === 0) return [0, 0, 0];
  if (frame <= track[0].frame) return [...track[0].value] as Vec3;
  for (let i = 1; i < track.length; i++) {
    const key = track[i];
    if (frame <= key.frame) {
      const prev = track[i - 1];
      const span = key.frame - prev.frame;
      const t = span <= 0 ? 1 : (frame - prev.frame) / span;
      const eased = getEase(key.ease)(t);
      return [
        prev.value[0] + (key.value[0] - prev.value[0]) * eased,
        prev.value[1] + (key.value[1] - prev.value[1]) * eased,
        prev.value[2] + (key.value[2] - prev.value[2]) * eased,
      ];
    }
  }
  return [...track[track.length - 1].value] as Vec3;
}

function sampleHeroPoseAt(track: HeroTrack, frame: number): HeroPose {
  if (track.length === 0) return { rotation: [0, 0, 0], scale: 1, wireMix: 0.5, pulse: 0, hue: 0 };
  if (frame <= track[0].frame) return track[0].value;
  for (let i = 1; i < track.length; i++) {
    const key = track[i];
    if (frame <= key.frame) {
      const prev = track[i - 1];
      const span = key.frame - prev.frame;
      const t = span <= 0 ? 1 : (frame - prev.frame) / span;
      const eased = getEase(key.ease)(t);
      const lerp = (a: number, b: number) => a + (b - a) * eased;
      const prevV = prev.value;
      const keyV = key.value;
      return {
        rotation: [
          lerp(prevV.rotation[0], keyV.rotation[0]),
          lerp(prevV.rotation[1], keyV.rotation[1]),
          lerp(prevV.rotation[2], keyV.rotation[2]),
        ],
        scale: lerp(prevV.scale, keyV.scale),
        wireMix: lerp(prevV.wireMix, keyV.wireMix),
        pulse: lerp(prevV.pulse, keyV.pulse),
        hue: lerp(prevV.hue, keyV.hue),
      };
    }
  }
  return track[track.length - 1].value;
}

function sampleCameraAt(track: CameraTrack, frame: number): CameraPose {
  if (track.length === 0) return { pos: [0, 0, 9], look: [0, 0, 0], fov: 42 };
  if (frame <= track[0].frame) return track[0].value;
  for (let i = 1; i < track.length; i++) {
    const key = track[i];
    if (frame <= key.frame) {
      const prev = track[i - 1];
      const span = key.frame - prev.frame;
      const t = span <= 0 ? 1 : (frame - prev.frame) / span;
      const eased = getEase(key.ease)(t);
      const lerp = (a: number, b: number) => a + (b - a) * eased;
      const prevV = prev.value;
      const keyV = key.value;
      return {
        pos: [
          lerp(prevV.pos[0], keyV.pos[0]),
          lerp(prevV.pos[1], keyV.pos[1]),
          lerp(prevV.pos[2], keyV.pos[2]),
        ],
        look: [
          lerp(prevV.look[0], keyV.look[0]),
          lerp(prevV.look[1], keyV.look[1]),
          lerp(prevV.look[2], keyV.look[2]),
        ],
        fov: lerp(prevV.fov, keyV.fov),
      };
    }
  }
  return track[track.length - 1].value;
}

export const sampleHeroPose = sampleHeroPoseAt;
export const sampleCameraPose = sampleCameraAt;

/**
 * Build pose samplers over NORMALIZED progress (0..1).
 * The same builder is handed to the landing canvas and the video scenes;
 * only the track and the frame-space differ.
 */
export function buildSceneSamplers(
  heroTrack: HeroTrack,
  cameraTrack: CameraTrack,
  durationInFrames: number,
): {
  hero: (progress: number) => HeroPose;
  camera: (progress: number) => CameraPose;
} {
  return {
    hero: (progress: number) => sampleHeroPoseAt(heroTrack, progress * durationInFrames),
    camera: (progress: number) => sampleCameraAt(cameraTrack, progress * durationInFrames),
  };
}

export function sampleParticleField(track: ParticleTrack, frame: number): ParticleFieldPose {
  if (track.length === 0) return { opacity: 0.5, spreadScale: 1 };
  if (frame <= track[0].frame) return track[0].value;
  for (let i = 1; i < track.length; i++) {
    const key = track[i];
    if (frame <= key.frame) {
      const prev = track[i - 1];
      const span = key.frame - prev.frame;
      const t = span <= 0 ? 1 : (frame - prev.frame) / span;
      const eased = getEase(key.ease)(t);
      const lerp = (a: number, b: number) => a + (b - a) * eased;
      return {
        opacity: lerp(prev.value.opacity, key.value.opacity),
        spreadScale: lerp(prev.value.spreadScale, key.value.spreadScale),
      };
    }
  }
  return track[track.length - 1].value;
}
