import { useRef, useCallback } from 'react';
import { useSoundSettings } from '@/store/editorStore';
import type { SoundTriggerType } from '@/types/chat';

export function useSoundPlayer() {
  const sound = useSoundSettings();
  const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map());

  const getAudioElement = useCallback((soundData: string | null): HTMLAudioElement | null => {
    if (!soundData || !sound.enabled) return null;

    // Check if we already have this audio cached
    const cached = audioRefs.current.get(soundData);
    if (cached) {
      cached.volume = sound.volume;
      return cached;
    }

    // Create new audio element
    const audio = new Audio(soundData);
    audio.volume = sound.volume;
    audioRefs.current.set(soundData, audio);
    return audio;
  }, [sound.enabled, sound.volume]);

  const playSound = useCallback((trigger: SoundTriggerType) => {
    if (!sound.enabled) return;

    let soundData: string | null = null;

    switch (trigger) {
      case 'typing':
        soundData = sound.typingSound;
        break;
      case 'send':
        soundData = sound.sendSound;
        break;
      case 'reaction':
        soundData = sound.reactionSound;
        break;
    }

    const audio = getAudioElement(soundData);
    if (audio) {
      try { audio.currentTime = 0; } catch { /* audio not loaded yet */ }
      audio.play().catch((err) => {
        console.warn('Sound playback failed:', err);
      });
    }
  }, [sound.enabled, sound.typingSound, sound.sendSound, sound.reactionSound, getAudioElement]);

  const stopAllSounds = useCallback(() => {
    audioRefs.current.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
  }, []);

  return {
    playSound,
    stopAllSounds,
    isEnabled: sound.enabled,
    volume: sound.volume,
  };
}