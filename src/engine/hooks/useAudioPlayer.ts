'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioPlayer(audioUrl?: string, enabled = false) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const isAvailable = Boolean(enabled && audioUrl && audioUrl.trim().length > 0);

  useEffect(() => {
    if (!isAvailable || !audioUrl) {
      audioRef.current = null;
      return;
    }
    const audio = new Audio(audioUrl);
    audio.loop = true;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [audioUrl, isAvailable]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  return { isPlaying, isAvailable, toggle };
}
