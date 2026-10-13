/**
 * HYPERREEL — the cut sheet: what /api/render returns and the chrome
 * consumes. Shared contract between server and client.
 */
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
