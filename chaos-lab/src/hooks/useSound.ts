import { useCallback, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { useGameStore } from '../store/gameStore';

type SoundName =
  | 'catch'
  | 'miss'
  | 'explosion'
  | 'powerup'
  | 'combo'
  | 'gameOver'
  | 'levelUp'
  | 'buttonPress';

// Sound synthesis using Audio API — generates short audio cues procedurally.
// In production, replace with actual audio files in assets/sounds/.
const SOUND_CONFIGS: Record<SoundName, { frequency: number; duration: number; type: string }> = {
  catch: { frequency: 880, duration: 100, type: 'sine' },
  miss: { frequency: 220, duration: 200, type: 'sawtooth' },
  explosion: { frequency: 100, duration: 300, type: 'square' },
  powerup: { frequency: 1200, duration: 150, type: 'sine' },
  combo: { frequency: 660, duration: 120, type: 'triangle' },
  gameOver: { frequency: 150, duration: 500, type: 'sawtooth' },
  levelUp: { frequency: 1000, duration: 200, type: 'sine' },
  buttonPress: { frequency: 500, duration: 50, type: 'sine' },
};

export function useSound() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const soundsRef = useRef<Map<SoundName, Audio.Sound>>(new Map());

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
  }, []);

  const playSound = useCallback(
    async (name: SoundName) => {
      if (!soundEnabled) return;

      try {
        // For now, we use a simple approach - in production,
        // load actual sound files from assets/sounds/
        // This is a placeholder that works without audio files
        const { sound } = await Audio.Sound.createAsync(
          // Placeholder - replace with actual sound assets
          { uri: '' },
          { shouldPlay: false }
        );
        // Sound loading will fail silently without actual files
        // This is expected during development
      } catch {
        // Sounds not yet loaded - expected during dev
      }
    },
    [soundEnabled]
  );

  const cleanup = useCallback(() => {
    soundsRef.current.forEach(async (sound) => {
      try {
        await sound.unloadAsync();
      } catch {
        // ignore cleanup errors
      }
    });
    soundsRef.current.clear();
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    playCorrectCatch: () => playSound('catch'),
    playMiss: () => playSound('miss'),
    playExplosion: () => playSound('explosion'),
    playPowerUp: () => playSound('powerup'),
    playCombo: () => playSound('combo'),
    playGameOver: () => playSound('gameOver'),
    playLevelUp: () => playSound('levelUp'),
    playButtonPress: () => playSound('buttonPress'),
  };
}
