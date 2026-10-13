'use client';

/**
 * HYPERREEL — PlaybackProvider (web chrome layer).
 *
 * Subscribes to the Remotion <Player> ref events and exposes
 * { frame, isPlaying, volume, muted, togglePlay, seekTo, setVolume, … }
 * to the custom chrome. Framer Motion is allowed HERE (and only here —
 * never inside /src/video).
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PlayerRef } from '@remotion/player';

interface PlaybackState {
  frame: number;
  isPlaying: boolean;
  hasEnded: boolean;
  volume: number;
  muted: boolean;
  playerRef: React.RefObject<PlayerRef | null>;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  seekTo: (frame: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  replay: () => void;
}

const PlaybackContext = createContext<PlaybackState | null>(null);

export function usePlayback(): PlaybackState {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error('usePlayback must be used inside <PlaybackProvider>');
  return ctx;
}

export function PlaybackProvider({ children }: { children: React.ReactNode }) {
  const playerRef = useRef<PlayerRef | null>(null);
  const [frame, setFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [volume, setVolumeState] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Attach listeners once the Player has mounted and the ref is populated.
  // The Player is a direct child in practice, but retry via rAF keeps this
  // correct even if it mounts a tick later (or conditionally).
  useEffect(() => {
    let tries = 0;
    let raf = 0;
    const poll = () => {
      if (playerRef.current) {
        setMounted(true);
        return;
      }
      if (tries++ < 120) raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      setFrame(e.detail.frame);
      if (e.detail.frame > 0) setHasEnded(false);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setHasEnded(true);
    };
    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, [mounted]);

  const play = useCallback(() => {
    playerRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    playerRef.current?.pause();
  }, []);

  const togglePlay = useCallback(() => {
    playerRef.current?.toggle();
  }, []);

  const seekTo = useCallback((f: number) => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(Math.max(0, Math.round(f)));
    setHasEnded(false);
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
    if (v > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const replay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(0);
    setHasEnded(false);
    player.play();
  }, []);

  const value: PlaybackState = {
    frame,
    isPlaying,
    hasEnded,
    volume,
    muted,
    playerRef,
    togglePlay,
    play,
    pause,
    seekTo,
    setVolume,
    toggleMute,
    replay,
  };

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
}
