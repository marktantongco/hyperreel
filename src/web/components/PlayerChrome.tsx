'use client';

/**
 * HYPERREEL — custom Player chrome (web layer, framer-motion allowed).
 * Play/pause, draggable scrubber with chapter segments, chapter jumps,
 * volume popup, timecode, and the "cut complete" end overlay.
 */
import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { usePlayback } from '@/web/contexts/PlaybackProvider';
import type { CutSheet } from '@/shared/cutSheet';
import { palette } from '@/shared/choreography';

function timecode(frame: number, fps: number): string {
  const mm = String(Math.floor(frame / fps / 60)).padStart(2, '0');
  const ss = String(Math.floor(frame / fps) % 60).padStart(2, '0');
  const ff = String(frame % fps).padStart(2, '0');
  return `${mm}:${ss}:${ff}`;
}

export function PlayerChrome({
  cut,
  onRenderAnother,
}: {
  cut: CutSheet;
  onRenderAnother: () => void;
}) {
  const { frame, isPlaying, hasEnded, volume, muted, togglePlay, seekTo, setVolume, toggleMute, replay } =
    usePlayback();
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const total = cut.totalFrames;
  const progress = total > 0 ? Math.min(1, frame / total) : 0;
  const activeScene =
    cut.scenes.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ??
    cut.scenes[cut.scenes.length - 1];

  const seekFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    seekTo(ratio * total);
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-none">
      {/* top scrim + identity */}
      <div className="bg-gradient-to-b from-black/70 to-transparent px-4 pt-3 pb-8 sm:px-5">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-white/60 sm:text-xs">
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2" style={{ background: palette.acid }} />
            HYPERREEL CUT — {cut.renderId.slice(0, 8).toUpperCase()}
          </span>
          <span>
            {timecode(frame, cut.fps)} / {timecode(total, cut.fps)} · {cut.fps}FPS
          </span>
        </div>
      </div>

      {/* bottom controls */}
      <div className="pointer-events-auto bg-gradient-to-t from-black/85 via-black/60 to-transparent px-4 pb-3 pt-10 sm:px-5">
        {/* scrubber */}
        <div
          ref={trackRef}
          role="slider"
          aria-label="Cut timeline"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={frame}
          tabIndex={0}
          className="group relative mb-3 h-8 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-acid)] rounded-sm"
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            seekFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            const el = trackRef.current;
            if (el) {
              const rect = el.getBoundingClientRect();
              setHoverRatio(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
            }
            if (dragging.current) seekFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
          onPointerLeave={() => setHoverRatio(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              seekTo(frame - 5);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              seekTo(frame + 5);
            } else if (e.key === 'Home') {
              e.preventDefault();
              seekTo(0);
            } else if (e.key === 'End') {
              e.preventDefault();
              seekTo(total - 1);
            }
          }}
        >
          {/* chapter segments */}
          <div className="absolute inset-x-0 top-1/2 flex h-1.5 -translate-y-1/2 gap-[2px] overflow-hidden rounded-full bg-white/15">
            {cut.scenes.map((s) => {
              const local =
                Math.min(1, Math.max(0, (frame - s.from) / s.durationInFrames)) *
                (s.durationInFrames / total) *
                100;
              const base = (s.durationInFrames / total) * 100;
              return (
                <div
                  key={s.id}
                  className="relative h-full"
                  style={{ width: `${base}%` }}
                  aria-hidden
                >
                  <div
                    className="h-full transition-[width] duration-75"
                    style={{ width: `${(local / base) * 100}%`, background: palette.acid }}
                  />
                </div>
              );
            })}
          </div>
          {/* playhead */}
          <div
            className="absolute top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full"
            style={{ left: `calc(${progress * 100}% - 1.5px)`, background: palette.ink }}
          />
          {/* hover timecode */}
          {hoverRatio !== null ? (
            <div
              className="pointer-events-none absolute -top-1 -translate-x-1/2 -translate-y-full font-mono text-[10px] tracking-widest text-white/80"
              style={{ left: `${hoverRatio * 100}%` }}
            >
              {timecode(Math.round(hoverRatio * total), cut.fps)}
            </div>
          ) : null}
        </div>

        {/* buttons row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              aria-label={isPlaying ? 'Pause cut' : 'Play cut'}
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.06 }}
              onClick={togglePlay}
              className="flex h-10 w-10 items-center justify-center rounded-full text-black"
              style={{ background: palette.acid }}
            >
              {isPlaying ? <Pause className="h-4 w-4" strokeWidth={2.5} /> : <Play className="ml-0.5 h-4 w-4" strokeWidth={2.5} />}
            </motion.button>

            {/* chapter jumps */}
            <div className="hidden items-center gap-1 sm:flex">
              {cut.scenes.map((s, i) => {
                const active = activeScene?.id === s.id;
                return (
                  <motion.button
                    key={s.id}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => seekTo(s.from)}
                    className="rounded-sm px-2 py-1 font-mono text-[10px] tracking-[0.14em] transition-colors"
                    style={{
                      color: active ? '#000' : 'rgba(255,255,255,0.6)',
                      background: active ? palette.acid : 'rgba(255,255,255,0.08)',
                    }}
                    aria-label={`Jump to chapter ${i + 1}: ${s.label}`}
                  >
                    {String(i + 1).padStart(2, '0')} {s.label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <motion.button
                type="button"
                aria-label={muted ? 'Unmute' : 'Mute'}
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.06 }}
                onClick={() => setVolumeOpen((v) => !v)}
                onMouseEnter={() => setVolumeOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
              >
                {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </motion.button>
              <AnimatePresence>
                {volumeOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.14 }}
                    onMouseLeave={() => setVolumeOpen(false)}
                    className="absolute bottom-11 right-0 flex w-36 flex-col gap-2 rounded-md border border-white/10 bg-black/85 p-3 backdrop-blur"
                  >
                    <span className="font-mono text-[10px] tracking-[0.18em] text-white/60">
                      VOLUME {Math.round((muted ? 0 : volume) * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={muted ? 0 : volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="w-full accent-[#c8ff2e]"
                      aria-label="Volume"
                    />
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="self-start font-mono text-[10px] tracking-[0.18em] text-white/70 underline-offset-2 hover:underline"
                    >
                      {muted ? 'UNMUTE' : 'MUTE'}
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
            <span className="hidden font-mono text-[10px] tracking-[0.18em] text-white/50 md:inline">
              CH.{String(cut.scenes.findIndex((s) => s.id === activeScene?.id) + 1).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* end overlay */}
      <AnimatePresence>
        {hasEnded ? (
          <motion.div
            key="ended"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', damping: 18, stiffness: 220 }}
              className="flex flex-col items-center gap-5 border border-white/10 bg-[#0a0a0e]/90 px-10 py-8 text-center"
            >
              <span className="font-mono text-[11px] tracking-[0.3em]" style={{ color: palette.acid }}>
                CUT COMPLETE
              </span>
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-white">
                A film by {cut.director}
              </p>
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/50">
                {cut.durationSeconds.toFixed(1)}s · {cut.totalFrames} frames · {cut.fps}fps
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  whileHover={{ scale: 1.04 }}
                  onClick={replay}
                  className="flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-[0.14em] text-black"
                  style={{ background: palette.acid }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> REPLAY
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  whileHover={{ scale: 1.04 }}
                  onClick={onRenderAnother}
                  className="rounded-full border border-white/20 px-5 py-2.5 font-mono text-xs tracking-[0.14em] text-white hover:border-white/50"
                >
                  RENDER ANOTHER
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
