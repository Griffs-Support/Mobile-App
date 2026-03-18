import { create } from 'zustand';
import { BeakerColor } from '../constants/colors';
import { PowerUpType } from '../constants/powerups';
import { GAME_CONFIG } from '../constants/gameConfig';

export interface Ingredient {
  id: string;
  color: BeakerColor;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  isPowerUp: false;
}

export interface PowerUpDrop {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  isPowerUp: true;
}

export type FallingItem = Ingredient | PowerUpDrop;

export interface ActivePowerUp {
  type: PowerUpType;
  expiresAt: number; // timestamp
  remainingMs: number;
}

export interface Beaker {
  color: BeakerColor;
  x: number;
  y: number;
  width: number;
  height: number;
  isShaking: boolean;
  isFlashing: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  createdAt: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  radius: number;
}

export type ScientistReaction =
  | 'idle'
  | 'correct'
  | 'combo5'
  | 'combo10'
  | 'combo20'
  | 'miss'
  | 'lifeLost'
  | 'freeze'
  | 'bomb'
  | 'lightning'
  | 'magnet'
  | 'slowmo'
  | 'extraLife'
  | 'shield'
  | 'doublePoints'
  | 'rainbow'
  | 'ghost'
  | 'lastLife'
  | 'gameOver'
  | 'newBest'
  | 'speedUp';

export type GamePhase = 'menu' | 'playing' | 'paused' | 'revive' | 'gameOver' | 'levelUp';

interface GameState {
  // Game phase
  phase: GamePhase;
  setPhase: (phase: GamePhase) => void;

  // Score
  score: number;
  bestScore: number;
  combo: number;
  comboMultiplier: number;
  addScore: (points: number) => void;
  resetCombo: () => void;
  incrementCombo: () => void;
  setBestScore: (score: number) => void;

  // Lives
  lives: number;
  loseLife: () => void;
  addLife: () => void;
  setLives: (lives: number) => void;

  // Gems
  gems: number;
  addGems: (amount: number) => void;
  spendGems: (amount: number) => boolean;
  setGems: (gems: number) => void;

  // Game objects
  fallingItems: FallingItem[];
  setFallingItems: (items: FallingItem[]) => void;
  addFallingItem: (item: FallingItem) => void;
  removeFallingItem: (id: string) => void;

  beakers: Beaker[];
  setBeakers: (beakers: Beaker[]) => void;

  // Particles & effects
  particles: Particle[];
  setParticles: (particles: Particle[]) => void;
  addParticles: (particles: Particle[]) => void;

  floatingTexts: FloatingText[];
  addFloatingText: (text: FloatingText) => void;
  setFloatingTexts: (texts: FloatingText[]) => void;

  // Power-ups
  activePowerUps: ActivePowerUp[];
  setActivePowerUps: (powerUps: ActivePowerUp[]) => void;
  addActivePowerUp: (powerUp: ActivePowerUp) => void;
  hasShield: boolean;
  setHasShield: (has: boolean) => void;

  // Game speed & timing
  gameTime: number;
  setGameTime: (time: number) => void;
  fallSpeed: number;
  setFallSpeed: (speed: number) => void;
  spawnInterval: number;
  setSpawnInterval: (interval: number) => void;
  speedTier: number;
  setSpeedTier: (tier: number) => void;

  // Scientist
  scientistReaction: ScientistReaction;
  scientistSpeech: string | null;
  setScientistReaction: (reaction: ScientistReaction) => void;
  setScientistSpeech: (speech: string | null) => void;

  // Screen effects
  screenShake: boolean;
  setScreenShake: (shake: boolean) => void;
  screenFlash: string | null;
  setScreenFlash: (flash: string | null) => void;

  // Revives
  revivesUsed: number;
  incrementRevivesUsed: () => void;

  // Subscriptions & purchases
  hasLabPass: boolean;
  hasMadScientist: boolean;
  isAdFree: boolean;
  setHasLabPass: (has: boolean) => void;
  setHasMadScientist: (has: boolean) => void;
  setIsAdFree: (adFree: boolean) => void;

  // Settings
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;

  // Username
  username: string | null;
  setUsername: (name: string) => void;

  // Session
  sessionCount: number;
  setSessionCount: (count: number) => void;
  gameOverCount: number;
  incrementGameOverCount: () => void;

  // Dragging
  draggingItemId: string | null;
  setDraggingItemId: (id: string | null) => void;

  // Reset
  resetGame: () => void;
}

const getComboMultiplier = (combo: number): number => {
  const thresholds = GAME_CONFIG.comboThresholds;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (combo >= thresholds[i].streak) return thresholds[i].multiplier;
  }
  return 1;
};

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'menu',
  setPhase: (phase) => set({ phase }),

  score: 0,
  bestScore: 0,
  combo: 0,
  comboMultiplier: 1,
  addScore: (points) => {
    const state = get();
    const doubleActive = state.activePowerUps.some((p) => p.type === 'doublePoints');
    const multiplier = state.comboMultiplier * (doubleActive ? 2 : 1);
    set({ score: state.score + points * multiplier });
  },
  resetCombo: () => set({ combo: 0, comboMultiplier: 1 }),
  incrementCombo: () => {
    const newCombo = get().combo + 1;
    set({ combo: newCombo, comboMultiplier: getComboMultiplier(newCombo) });
  },
  setBestScore: (bestScore) => set({ bestScore }),

  lives: GAME_CONFIG.initialLives,
  loseLife: () => {
    const lives = get().lives - 1;
    set({ lives: Math.max(0, lives) });
  },
  addLife: () => {
    const lives = get().lives + 1;
    set({ lives: Math.min(GAME_CONFIG.maxLives, lives) });
  },
  setLives: (lives) => set({ lives }),

  gems: 0,
  addGems: (amount) => {
    const state = get();
    let multiplier = 1;
    if (state.hasLabPass) multiplier *= GAME_CONFIG.labPassGemMultiplier;
    if (state.hasMadScientist) multiplier *= GAME_CONFIG.madScientistGemMultiplier;
    set({ gems: state.gems + Math.floor(amount * multiplier) });
  },
  spendGems: (amount) => {
    const state = get();
    if (state.gems < amount) return false;
    set({ gems: state.gems - amount });
    return true;
  },
  setGems: (gems) => set({ gems }),

  fallingItems: [],
  setFallingItems: (fallingItems) => set({ fallingItems }),
  addFallingItem: (item) => set({ fallingItems: [...get().fallingItems, item] }),
  removeFallingItem: (id) =>
    set({ fallingItems: get().fallingItems.filter((i) => i.id !== id) }),

  beakers: [],
  setBeakers: (beakers) => set({ beakers }),

  particles: [],
  setParticles: (particles) => set({ particles }),
  addParticles: (newParticles) =>
    set({ particles: [...get().particles, ...newParticles] }),

  floatingTexts: [],
  addFloatingText: (text) =>
    set({ floatingTexts: [...get().floatingTexts, text] }),
  setFloatingTexts: (floatingTexts) => set({ floatingTexts }),

  activePowerUps: [],
  setActivePowerUps: (activePowerUps) => set({ activePowerUps }),
  addActivePowerUp: (powerUp) =>
    set({ activePowerUps: [...get().activePowerUps, powerUp] }),
  hasShield: false,
  setHasShield: (hasShield) => set({ hasShield }),

  gameTime: 0,
  setGameTime: (gameTime) => set({ gameTime }),
  fallSpeed: GAME_CONFIG.initialFallSpeed,
  setFallSpeed: (fallSpeed) => set({ fallSpeed }),
  spawnInterval: GAME_CONFIG.initialSpawnInterval,
  setSpawnInterval: (spawnInterval) => set({ spawnInterval }),
  speedTier: 0,
  setSpeedTier: (speedTier) => set({ speedTier }),

  scientistReaction: 'idle',
  scientistSpeech: null,
  setScientistReaction: (scientistReaction) => set({ scientistReaction }),
  setScientistSpeech: (scientistSpeech) => set({ scientistSpeech }),

  screenShake: false,
  setScreenShake: (screenShake) => set({ screenShake }),
  screenFlash: null,
  setScreenFlash: (screenFlash) => set({ screenFlash }),

  revivesUsed: 0,
  incrementRevivesUsed: () => set({ revivesUsed: get().revivesUsed + 1 }),

  hasLabPass: false,
  hasMadScientist: false,
  isAdFree: false,
  setHasLabPass: (hasLabPass) => set({ hasLabPass, isAdFree: hasLabPass || get().hasMadScientist }),
  setHasMadScientist: (hasMadScientist) =>
    set({ hasMadScientist, isAdFree: hasMadScientist || get().hasLabPass }),
  setIsAdFree: (isAdFree) => set({ isAdFree }),

  soundEnabled: true,
  hapticsEnabled: true,
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),

  username: null,
  setUsername: (username) => set({ username }),

  sessionCount: 0,
  setSessionCount: (sessionCount) => set({ sessionCount }),
  gameOverCount: 0,
  incrementGameOverCount: () => set({ gameOverCount: get().gameOverCount + 1 }),

  draggingItemId: null,
  setDraggingItemId: (draggingItemId) => set({ draggingItemId }),

  resetGame: () =>
    set({
      phase: 'playing',
      score: 0,
      combo: 0,
      comboMultiplier: 1,
      lives: GAME_CONFIG.initialLives,
      fallingItems: [],
      particles: [],
      floatingTexts: [],
      activePowerUps: [],
      hasShield: false,
      gameTime: 0,
      fallSpeed: GAME_CONFIG.initialFallSpeed,
      spawnInterval: GAME_CONFIG.initialSpawnInterval,
      speedTier: 0,
      scientistReaction: 'idle',
      scientistSpeech: null,
      screenShake: false,
      screenFlash: null,
      revivesUsed: 0,
      draggingItemId: null,
    }),
}));
