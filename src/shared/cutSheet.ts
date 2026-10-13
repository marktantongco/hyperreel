/**
 * HYPERREEL — the cut sheet: what /api/render returns and the chrome
 * consumes. Shared contract between server and client.
 *
 * buildCutSheet() is fully deterministic and dependency-free: the API route
 * calls it (then persists to the ledger), and the client calls the exact same
 * function as a fallback when the API is absent — e.g. on the static GitHub
 * Pages deployment, where there are no route handlers. Same name in, same
 * renderId/checksum out, on every plane the site ships to.
 */
import {
  choreography,
  timedScenes,
  totalVideoFrames,
  videoDurationSeconds,
} from '@/shared/choreography';

export interface CutSheetScene {
  id: string;
  label: string;
  from: number;
  durationInFrames: number;
}

export interface CutSheet {
  director: string;
  renderId: string;
  fps: number;
  totalFrames: number;
  durationSeconds: number;
  width: number;
  height: number;
  scenes: CutSheetScene[];
  checksum: string;
  choreographyVersion: number;
  generatedAt: string;
  renderCount?: number;
}

/** FNV-1a 32-bit — deterministic content hash for render ids + checksums. */
export function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function sanitizeDirectorName(raw: string): string {
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
}

/** The deterministic cut sheet for a director — identical on server and client. */
export function buildCutSheet(rawDirector: string): CutSheet {
  const v = choreography.video;
  const director = sanitizeDirectorName(rawDirector);
  const renderId = fnv1a(`${director.toUpperCase()}::v${choreography.version}::${totalVideoFrames}`);
  const checksum = fnv1a(
    `${renderId}::${timedScenes.map((s) => `${s.id}${s.from}${s.durationInFrames}`).join('|')}`,
  );
  return {
    director,
    renderId,
    fps: v.fps,
    totalFrames: totalVideoFrames,
    durationSeconds: videoDurationSeconds,
    width: v.width,
    height: v.height,
    scenes: timedScenes.map((s) => ({
      id: s.id,
      label: s.label,
      from: s.from,
      durationInFrames: s.durationInFrames,
    })),
    checksum,
    choreographyVersion: choreography.version,
    generatedAt: new Date().toISOString(),
  };
}
