'use client';

/**
 * HYPERREEL — RenderStudio: type your name, hit RENDER MY CUT.
 *
 * Flow: POST /api/render returns a deterministic cut sheet (scene timings,
 * render id, checksum, persisted in the studio ledger). The client runs the
 * pipeline stages against the REAL sheet data, then plays the personalized
 * cut through <Player> with fully custom chrome.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Player, type PlayerRef } from '@remotion/player';
import { Download, Film, Loader2, RotateCcw } from 'lucide-react';
import { HyperReelCut } from '@/video/HyperReelCut';
import { PlaybackProvider, usePlayback } from '@/web/contexts/PlaybackProvider';
import { PlayerChrome } from '@/web/components/PlayerChrome';
import { choreography, palette } from '@/shared/choreography';
import { buildCutSheet, type CutSheet } from '@/shared/cutSheet';

type Phase = 'idle' | 'rendering' | 'ready' | 'error';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Pipeline pacing — module-level: choreography.json is immutable at runtime. */
const P = choreography.landing.timing.pipeline;

interface StudioStats {
  count: number;
  recent: string[];
}

function sanitize(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, 24);
}

/** The <Player> itself — lives inside PlaybackProvider, ref owned by context. */
function CutPlayer({ cut }: { cut: CutSheet }) {
  const { playerRef, volume, muted } = usePlayback();
  return (
    <Player
      ref={playerRef as React.Ref<PlayerRef>}
      component={HyperReelCut}
      inputProps={{ name: cut.director, cutId: cut.renderId }}
      durationInFrames={cut.totalFrames}
      fps={cut.fps}
      compositionWidth={cut.width}
      compositionHeight={cut.height}
      controls={false}
      acknowledgeRemotionLicense
      volume={muted ? 0 : volume}
      style={{ width: '100%', height: '100%' }}
    />
  );
}

/** Fires playback once the player has mounted (delay from landing.json). */
function AutoPlay() {
  const { playerRef } = usePlayback();
  const delay = choreography.landing.timing.pipeline.autoplayDelayMs;
  useEffect(() => {
    const t = setTimeout(() => {
      playerRef.current?.seekTo(0);
      playerRef.current?.play();
    }, delay);
    return () => clearTimeout(t);
  }, [playerRef, delay]);
  return null;
}

export function RenderStudio() {
  const c = choreography.copy.render;
  const [phase, setPhase] = useState<Phase>('idle');
  const [name, setName] = useState('');
  const [cut, setCut] = useState<CutSheet | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<StudioStats | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const t0 = useRef(0);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/render');
      if (!res.ok) return;
      const data = (await res.json()) as StudioStats;
      setStats({ count: data.count ?? 0, recent: data.recent ?? [] });
    } catch {
      /* stats are decorative — never block the render flow */
    }
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [logs]);

  const stamp = () => `${((performance.now() - t0.current) / 1000).toFixed(2)}s`;

  const runPipeline = useCallback(async (sheet: CutSheet) => {
    const stages: string[] = [
      `PARSING DIRECTOR — "${sheet.director}"`,
      ...sheet.scenes.map(
        (s, i) =>
          `CHOREOGRAPHING SCENE ${String(i + 1).padStart(2, '0')} — ${s.label} · ${s.durationInFrames}F`,
      ),
      `COMPOSITING GRAIN + LETTERBOX — ${sheet.totalFrames}F TOTAL`,
      `CUT READY — ID ${sheet.renderId.slice(0, 8).toUpperCase()}`,
    ];
    for (let i = 0; i < stages.length; i++) {
      setLogs((prev) => [...prev, `[${stamp()}] ${stages[i]}`]);
      setProgress(Math.round(((i + 1) / stages.length) * 100));
      await sleep(i === stages.length - 1 ? P.finalMs : P.stageMs);
    }
  }, []);

  const renderCut = useCallback(async () => {
    const director = name.trim();
    if (!director || phase === 'rendering') return;
    setPhase('rendering');
    setProgress(0);
    setLogs([]);
    setError('');
    t0.current = performance.now();

    try {
      setLogs([`[${stamp()}] CONTACTING THE STUDIO…`]);

      // Dynamic lane: the render desk (ledger-backed). Static lane (GitHub
      // Pages has no route handlers): the SAME deterministic buildCutSheet()
      // runs in the browser — identical sheet, just no ledger stamp.
      let sheet: CutSheet | null = null;
      try {
        const res = await fetch('/api/render', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: director }),
        });
        if (res.ok) {
          const data = (await res.json()) as CutSheet & { error?: string };
          if (data.error) {
            throw new Error(data.error);
          }
          sheet = data;
        } else if (res.status === 400) {
          // the render desk answered and rejected the name — surface it
          let msg = `Studio returned ${res.status}`;
          try {
            const data = (await res.json()) as { error?: string };
            if (data.error) msg = data.error;
          } catch {
            /* keep the status message */
          }
          throw new Error(msg);
        } else {
          // 404 / 405 / 501 / … — static hosts have no render desk.
          // GitHub Pages answers 405, python http.server 501, CDNs vary:
          // any non-OK, non-400 response means "static lane".
          setLogs((prev) => [...prev, `[${stamp()}] RENDER DESK OFFLINE — STATIC LANE`]);
        }
      } catch (netOrServer) {
        // network-level failure (offline, DNS, static host) -> static lane;
        // anything the server actually said bubbles up as a user error
        if (netOrServer instanceof TypeError) {
          setLogs((prev) => [...prev, `[${stamp()}] RENDER DESK UNREACHABLE — STATIC LANE`]);
        } else {
          throw netOrServer;
        }
      }

      if (!sheet) {
        sheet = buildCutSheet(director);
        await sleep(P.stageMs);
      }

      setCut(sheet);
      await runPipeline(sheet);
      setPhase('ready');
      refreshStats();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Render failed');
      setPhase('error');
    }
  }, [name, phase, runPipeline, refreshStats]);

  const downloadSheet = useCallback(() => {
    if (!cut) return;
    const blob = new Blob([JSON.stringify(cut, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hyperreel-cut-${cut.renderId.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [cut]);

  const valid = name.trim().length > 0;

  return (
    <section id="render" className="relative z-10 mx-auto max-w-5xl px-5 py-24 sm:px-8 sm:py-32">
      <div data-reveal className="mb-10 text-center">
        <p className="mb-4 font-mono text-[11px] tracking-[0.3em] text-acid">{c.eyebrow}</p>
        <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
          {c.title}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink/55 sm:text-base">
          {c.sub}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* ------------------------------------------------ IDLE: the form */}
        {phase === 'idle' ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: P.phaseFade }}
            className="mx-auto max-w-3xl"
          >
            <div className="flex flex-col gap-3 border border-hr bg-panel/70 p-5 backdrop-blur-sm sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <label htmlFor="director-name" className="sr-only">
                  Your name — the director credit on your cut
                </label>
                <input
                  id="director-name"
                  value={name}
                  onChange={(e) => setName(sanitize(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') renderCut();
                  }}
                  placeholder={c.inputPlaceholder}
                  maxLength={24}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-none border border-hr bg-bg px-5 py-4 font-mono text-base uppercase tracking-[0.14em] text-ink placeholder:text-dim/70 focus:border-acid focus:outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-[0.2em] text-dim">
                  {name.length}/24
                </span>
              </div>
              <motion.button
                type="button"
                onClick={renderCut}
                disabled={!valid}
                whileHover={valid ? { scale: 1.04 } : undefined}
                whileTap={valid ? { scale: 0.95 } : undefined}
                className="flex items-center justify-center gap-2 rounded-none bg-acid px-7 py-4 font-mono text-xs font-bold tracking-[0.18em] text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Film className="h-4 w-4" /> {c.button}
              </motion.button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] text-dim">
              <span>{c.hint}</span>
              {stats && stats.count > 0 ? (
                <span>
                  {stats.count} CUT{stats.count === 1 ? '' : 'S'} RENDERED
                  {stats.recent.length > 0 ? (
                    <span className="text-ink/60"> — RECENT: {stats.recent.slice(0, 5).join(', ')}</span>
                  ) : null}
                </span>
              ) : null}
            </div>
          </motion.div>
        ) : null}

        {/* ------------------------------------------ RENDERING: pipeline */}
        {phase === 'rendering' ? (
          <motion.div
            key="pipeline"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: P.phaseFade }}
            className="mx-auto max-w-3xl border border-hr bg-panel/80 p-6 backdrop-blur-sm"
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-acid">
                <Loader2 className="h-4 w-4 animate-spin" /> RENDERING CUT FOR “{name.toUpperCase()}”
              </span>
              <span className="font-mono text-xs tracking-[0.22em] text-dim">{progress}%</span>
            </div>

            <div className="mb-5 h-1.5 w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full"
                style={{ background: palette.acid }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>

            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              className="max-h-44 overflow-y-auto border border-hr bg-bg p-4 font-mono text-[11px] leading-relaxed tracking-wide text-ink/70"
            >
              {logs.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className={line.includes('READY') ? 'text-acid' : undefined}
                >
                  {line}
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : null}

        {/* --------------------------------------------- READY: the player */}
        {phase === 'ready' && cut ? (
          <motion.div
            key="player"
            initial={{ opacity: 0, y: 32, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: P.phaseFade + 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-4xl"
          >
            <div className="relative aspect-video w-full overflow-hidden border border-hr bg-black">
              <PlaybackProvider>
                <CutPlayer cut={cut} />
                <AutoPlay />
                <PlayerChrome cut={cut} onRenderAnother={() => setPhase('idle')} />
              </PlaybackProvider>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border border-hr bg-panel/70 px-5 py-4 backdrop-blur-sm">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] tracking-[0.2em] text-dim">
                <span className="text-ink">
                  DIRECTOR: <span className="text-acid">{cut.director.toUpperCase()}</span>
                </span>
                <span>ID {cut.renderId.slice(0, 8).toUpperCase()}</span>
                <span>{cut.totalFrames}F · {cut.fps}FPS · {cut.durationSeconds.toFixed(1)}S</span>
                <span className="hidden sm:inline">CHK {cut.checksum.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={downloadSheet}
                  className="flex items-center gap-2 border border-hr px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] text-ink transition-colors hover:border-acid hover:text-acid"
                >
                  <Download className="h-3.5 w-3.5" /> CUT SHEET
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setPhase('idle')}
                  className="flex items-center gap-2 bg-acid px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-black"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> NEW CUT
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* ------------------------------------------------------ ERROR */}
        {phase === 'error' ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-3xl border border-pink/50 bg-panel/80 p-8 text-center"
          >
            <p className="font-mono text-xs tracking-[0.24em] text-pink">RENDER FAILED</p>
            <p className="mt-3 font-mono text-sm text-ink/70">{error}</p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setPhase('idle')}
              className="mt-6 border border-hr px-6 py-3 font-mono text-xs tracking-[0.2em] hover:border-acid hover:text-acid"
            >
              BACK TO THE FORM
            </motion.button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
