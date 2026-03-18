import { GAME_CONFIG, SCREEN } from '../constants/gameConfig';
import { BEAKER_COLORS, BeakerColor } from '../constants/colors';
import { Beaker, FallingItem, Ingredient, Particle } from '../store/gameStore';

let nextIngredientId = 0;

export function getActiveBeakerColors(score: number): BeakerColor[] {
  const colors: BeakerColor[] = ['red', 'blue', 'green'];
  if (score >= GAME_CONFIG.fourthBeakerScore) colors.push('yellow');
  if (score >= GAME_CONFIG.fifthBeakerScore) colors.push('purple');
  return colors;
}

export function calculateBeakerPositions(colors: BeakerColor[]): Beaker[] {
  const count = colors.length;
  const totalWidth =
    count * GAME_CONFIG.beakerWidth + (count - 1) * GAME_CONFIG.beakerSpacing;
  const startX = (SCREEN.width - totalWidth) / 2 + GAME_CONFIG.beakerWidth / 2;

  return colors.map((color, i) => ({
    color,
    x: startX + i * (GAME_CONFIG.beakerWidth + GAME_CONFIG.beakerSpacing),
    y: GAME_CONFIG.beakerY,
    width: GAME_CONFIG.beakerWidth,
    height: GAME_CONFIG.beakerHeight,
    isShaking: false,
    isFlashing: false,
  }));
}

export function createIngredient(
  availableColors: BeakerColor[],
  fallSpeed: number
): Ingredient {
  const color = availableColors[Math.floor(Math.random() * availableColors.length)];
  const x =
    GAME_CONFIG.ingredientRadius +
    Math.random() * (SCREEN.width - GAME_CONFIG.ingredientRadius * 2);

  nextIngredientId++;

  return {
    id: `ing_${nextIngredientId}_${Date.now()}`,
    color,
    x,
    y: GAME_CONFIG.ingredientStartY,
    vx: (Math.random() - 0.5) * GAME_CONFIG.maxDrift,
    vy: 0,
    radius: GAME_CONFIG.ingredientRadius,
    wobblePhase: Math.random() * Math.PI * 2,
    isPowerUp: false,
  };
}

export function calculateFallSpeed(gameTimeSec: number): number {
  return (
    GAME_CONFIG.initialFallSpeed +
    GAME_CONFIG.speedIncreaseRate * gameTimeSec
  );
}

export function calculateSpawnInterval(gameTimeSec: number): number {
  const interval =
    GAME_CONFIG.initialSpawnInterval -
    GAME_CONFIG.spawnIntervalDecreaseRate * gameTimeSec;
  return Math.max(GAME_CONFIG.minSpawnInterval, interval);
}

export function shouldDualSpawn(score: number): boolean {
  if (score < GAME_CONFIG.dualSpawnScoreThreshold) return false;
  return Math.random() < 0.3; // 30% chance at high speed
}

export function calculateSpeedTier(gameTimeSec: number): number {
  return Math.floor(gameTimeSec / 10);
}

export function createExplosionParticles(
  x: number,
  y: number,
  color: string,
  count: number = 12
): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 2 + Math.random() * 4;
    particles.push({
      id: `particle_${Date.now()}_${i}`,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      life: 1,
      maxLife: 1,
      radius: 2 + Math.random() * 3,
    });
  }
  return particles;
}

export function updateParticles(
  particles: Particle[],
  deltaTime: number
): Particle[] {
  return particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * deltaTime,
      y: p.y + p.vy * deltaTime,
      vy: p.vy + 0.15 * deltaTime,
      life: p.life - 0.02 * deltaTime,
    }))
    .filter((p) => p.life > 0);
}

export function calculateGemsEarned(score: number): number {
  return Math.floor(score / 100) * GAME_CONFIG.gemsPerHundredPoints;
}
