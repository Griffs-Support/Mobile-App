import { Beaker, FallingItem } from '../store/gameStore';

export interface CollisionResult {
  item: FallingItem;
  beaker: Beaker;
  isCorrect: boolean;
}

export function checkBeakerCollision(
  item: FallingItem,
  beakers: Beaker[]
): CollisionResult | null {
  for (const beaker of beakers) {
    const itemCenterX = item.x;
    const itemBottom = item.y + item.radius;

    // Check if item is within beaker horizontal bounds
    const withinX =
      itemCenterX >= beaker.x - beaker.width / 2 - 5 &&
      itemCenterX <= beaker.x + beaker.width / 2 + 5;

    // Check if item has reached beaker top
    const reachedBeaker =
      itemBottom >= beaker.y && itemBottom <= beaker.y + beaker.height;

    if (withinX && reachedBeaker) {
      if (item.isPowerUp) {
        // Power-ups are always "correct" when caught
        return { item, beaker, isCorrect: true };
      }

      const isCorrect = item.color === beaker.color;
      return { item, beaker, isCorrect };
    }
  }
  return null;
}

export function checkFloorCollision(item: FallingItem, screenHeight: number): boolean {
  return item.y - item.radius > screenHeight;
}

export function isItemInBeakerZone(
  itemX: number,
  itemY: number,
  beaker: Beaker
): boolean {
  return (
    itemX >= beaker.x - beaker.width / 2 - 10 &&
    itemX <= beaker.x + beaker.width / 2 + 10 &&
    itemY >= beaker.y - 20 &&
    itemY <= beaker.y + beaker.height
  );
}
