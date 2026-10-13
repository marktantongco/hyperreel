/**
 * HYPERREEL — typed loader for /shared/theatre/landing.json.
 *
 * The JSON file is the single source of truth for BOTH renderers
 * (landing scroll + video cut). This module gives it types, derives
 * scene timings, and exposes palette/copy accessors. Nothing in here
 * may depend on React or the DOM — it is imported by drivers, video
 * scenes, web chrome and the API route alike.
 */
import landingJson from '@shared/theatre/landing.json';

export type Vec3 = [number, number, number];

export interface NumberKey {
  frame: number;
  value: number;
  ease?: string;
}

export interface Vec3Key {
  frame: number;
  value: Vec3;
  ease?: string;
}

export interface HeroPose {
  rotation: Vec3;
  scale: number;
  wireMix: number;
  pulse: number;
  hue: number;
}

export type HeroTrack = {
  frame: number;
  value: HeroPose;
  ease?: string;
}[];

export interface CameraPose {
  pos: Vec3;
  look: Vec3;
  fov: number;
}

export type CameraTrack = {
  frame: number;
  value: CameraPose;
  ease?: string;
}[];

export interface ParticleFieldPose {
  opacity: number;
  spreadScale: number;
}

export type ParticleTrack = {
  frame: number;
  value: ParticleFieldPose;
  ease?: string;
}[];

export interface SceneDef {
  id: string;
  label: string;
  durationInFrames: number;
}

export interface TimedScene extends SceneDef {
  from: number;
}

export interface Project {
  index: string;
  title: string;
  client: string;
  kind: string;
  year: string;
  tags: string[];
  hue: number;
  /** Flagship in-house card — renders full-width with its blurb. */
  featured?: boolean;
  blurb?: string;
}

/** Every DOM move timing — one home, landing.json. */
export interface LandingTiming {
  load: {
    delay: number;
    lineDuration: number;
    lineStagger: number;
    lineEase: string;
    fadeDuration: number;
    fadeStagger: number;
    fadeOverlap: number;
  };
  reveal: {
    y: number;
    duration: number;
    ease: string;
    lineStagger: number;
    cardStagger: number;
  };
  statCount: { duration: number; ease: string };
  scrollHint: { bounceSeconds: number };
  marqueeSeconds: number;
  marqueeReverseSeconds: number;
  pipeline: {
    stageMs: number;
    finalMs: number;
    autoplayDelayMs: number;
    phaseFade: number;
  };
}

export interface Choreography {
  project: string;
  version: number;
  palette: Record<'bg' | 'panel' | 'ink' | 'dim' | 'acid' | 'violet' | 'pink' | 'line', string>;
  landing: {
    scrollFrames: number;
    timing: LandingTiming;
    camera: { track: CameraTrack };
    hero: { track: HeroTrack };
    particles: {
      count: number;
      spread: number;
      size: number;
      seed: string;
      spinTurns: number;
      track: ParticleTrack;
    };
  };
  video: {
    fps: number;
    width: number;
    height: number;
    scenes: SceneDef[];
    introRig: { track: HeroTrack };
    introCamera: { track: CameraTrack };
    nameRig: { track: HeroTrack };
    nameCamera: { track: CameraTrack };
    kinetic: {
      framesPerLine: number;
      lines: string[];
      bgCycle: string[];
      inkCycle: string[];
    };
    intro: {
      wordmark: string;
      presents: string;
      letterStart: number;
      letterStagger: number;
    };
    name: {
      byline: string;
      note: string;
      letterStagger: number;
      letterStart: number;
    };
    outro: {
      directed: string;
      brand: string;
      meta: string;
      cta: string;
    };
  };
  copy: {
    nav: {
      brand: string;
      links: { label: string; href: string }[];
      cta: string;
    };
    hero: {
      eyebrow: string;
      lines: string[];
      tagline: string;
      cta: string;
      scrollHint: string;
    };
    marquee: string[];
    marqueeReverse: string[];
    manifesto: {
      eyebrow: string;
      lines: string[];
      outro: string;
    };
    work: {
      eyebrow: string;
      title: string;
      projects: Project[];
    };
    studio: {
      eyebrow: string;
      title: string;
      steps: { n: string; title: string; body: string }[];
      stats: { value: number; unit: string; label: string }[];
    };
    render: {
      eyebrow: string;
      title: string;
      sub: string;
      inputPlaceholder: string;
      button: string;
      hint: string;
    };
    footer: {
      ecosystem: string;
      tagline: string;
      social: string;
      rights: string;
      signoff: string;
    };
  };
}

export const choreography = landingJson as unknown as Choreography;

export const palette = choreography.palette;

/** Scenes enriched with their absolute `from` frame inside the cut. */
export const timedScenes: TimedScene[] = (() => {
  let cursor = 0;
  return choreography.video.scenes.map((scene) => {
    const timed = { ...scene, from: cursor };
    cursor += scene.durationInFrames;
    return timed;
  });
})();

export const totalVideoFrames = timedScenes.reduce((sum, s) => sum + s.durationInFrames, 0);

export const videoDurationSeconds = totalVideoFrames / choreography.video.fps;

export const sceneById = (id: string): TimedScene | undefined =>
  timedScenes.find((s) => s.id === id);

/** Palette key -> hex, with a safe fallback for JSON typos. */
export const pal = (key: string): string =>
  (palette as Record<string, string>)[key] ?? palette.bg;
