import { GAME_CONFIG, SCREEN } from '../constants/gameConfig';
import {
  PowerUpType,
  DROPPABLE_POWER_UPS,
  POWER_UP_CONFIGS,
} from '../constants/powerups';
import { ActivePowerUp, PowerUpDrop, FallingItem } from '../store/gameStore';

let nextPowerUpId = 0;

export function createPowerUpDrop(fallSpeed: number): PowerUpDrop {
  // Select random power-up type
  let type: PowerUpType;
  const rand = Math.random();

  // Extra life is half as frequent
  const normalTypes = DROPPABLE_POWER_UPS.filter((t) => t !== 'extraLife');
  const extraLifeWeight = 0.5;
  const totalWeight = normalTypes.length + extraLifeWeight;
  const extraLifeThreshold = extraLifeWeight / totalWeight;

  if (rand < extraLifeThreshold) {
    type = 'extraLife';
  } else {
    type = normalTypes[Math.floor(Math.random() * normalTypes.length)];
  }

  const x = GAME_CONFIG.ingredientRadius +
    Math.random() * (SCREEN.width - GAME_CONFIG.ingredientRadius * 2);

  nextPowerUpId++;

  return {
    id: `powerup_${nextPowerUpId}_${Date.now()}`,
    type,
    x,
    y: GAME_CONFIG.ingredientStartY,
    vx: (Math.random() - 0.5) * GAME_CONFIG.maxDrift,
    vy: 0,
    radius: GAME_CONFIG.ingredientRadius + 4,
    wobblePhase: Math.random() * Math.PI * 2,
    isPowerUp: true,
  };
}

export function activatePowerUp(
  type: PowerUpType,
  currentItems: FallingItem[],
  callbacks: {
    onClearAll: () => void;
    onAutoCatch: () => void;
    onAddLife: () => void;
    onActivateShield: () => void;
  }
): ActivePowerUp | null {
  const config = POWER_UP_CONFIGS[type];

  // Handle instant power-ups
  switch (type) {
    case 'bomb':
      callbacks.onClearAll();
      return null;
    case 'lightning':
      callbacks.onAutoCatch();
      return null;
    case 'extraLife':
      callbacks.onAddLife();
      return null;
    case 'shield':
      callbacks.onActivateShield();
      return null;
  }

  // Duration-based power-ups
  if (config.duration > 0) {
    return {
      type,
      expiresAt: Date.now() + config.duration,
      remainingMs: config.duration,
    };
  }

  return null;
}

export function updateActivePowerUps(
  powerUps: ActivePowerUp[],
  now: number
): ActivePowerUp[] {
  return powerUps
    .map((p) => ({
      ...p,
      remainingMs: Math.max(0, p.expiresAt - now),
    }))
    .filter((p) => p.remainingMs > 0);
}

export function isPowerUpActive(
  powerUps: ActivePowerUp[],
  type: PowerUpType
): boolean {
  return powerUps.some((p) => p.type === type && p.remainingMs > 0);
}

export function shouldSpawnPowerUp(lastSpawnTime: number, now: number): boolean {
  const elapsed = now - lastSpawnTime;
  const minInterval = GAME_CONFIG.powerUpSpawnMinInterval;
  const maxInterval = GAME_CONFIG.powerUpSpawnMaxInterval;

  if (elapsed < minInterval) return false;
  if (elapsed >= maxInterval) return true;

  // Random chance increases linearly between min and max
  const progress = (elapsed - minInterval) / (maxInterval - minInterval);
  return Math.random() < progress * 0.02; // check called each frame
}
