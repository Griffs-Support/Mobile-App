import { GAME_CONFIG, SCREEN } from '../constants/gameConfig';
import { FallingItem } from '../store/gameStore';

export function updateItemPhysics(
  item: FallingItem,
  fallSpeed: number,
  deltaTime: number,
  isFrozen: boolean,
  isSlowMo: boolean,
  isMagnet: boolean,
  beakerPositions: { color: string; x: number }[]
): FallingItem {
  if (isFrozen) return item;

  const speedMultiplier = isSlowMo ? 0.5 : 1;
  const dt = deltaTime * speedMultiplier;

  // Apply wobble
  const wobble =
    Math.sin(item.wobblePhase + item.y * 0.05) * GAME_CONFIG.wobbleAmount;

  // Magnet effect - drift toward correct beaker
  let magnetDrift = 0;
  if (isMagnet && !item.isPowerUp) {
    const targetBeaker = beakerPositions.find((b) => b.color === item.color);
    if (targetBeaker) {
      const dx = targetBeaker.x - item.x;
      magnetDrift = Math.sign(dx) * Math.min(Math.abs(dx) * 0.03, 2);
    }
  }

  const newVy = fallSpeed * dt;
  const newX = item.x + (item.vx + wobble + magnetDrift) * dt;
  const newY = item.y + newVy;

  // Clamp X to screen bounds
  const clampedX = Math.max(
    item.radius,
    Math.min(SCREEN.width - item.radius, newX)
  );

  return {
    ...item,
    x: clampedX,
    y: newY,
    wobblePhase: item.wobblePhase + 0.1 * dt,
  };
}

export function isOffScreen(item: FallingItem): boolean {
  return item.y > SCREEN.height + item.radius;
}

export function isAtBeakerLevel(item: FallingItem): boolean {
  return item.y >= GAME_CONFIG.beakerY - 10;
}
