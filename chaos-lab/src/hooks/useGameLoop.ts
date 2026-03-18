import { useCallback, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { GAME_CONFIG, SCREEN } from '../constants/gameConfig';
import { BEAKER_HEX } from '../constants/colors';
import { updateItemPhysics } from '../game/physics';
import { checkBeakerCollision, checkFloorCollision } from '../game/collision';
import {
  createPowerUpDrop,
  activatePowerUp,
  updateActivePowerUps,
  isPowerUpActive,
  shouldSpawnPowerUp,
} from '../game/powerups';
import {
  getActiveBeakerColors,
  calculateBeakerPositions,
  createIngredient,
  calculateFallSpeed,
  calculateSpawnInterval,
  shouldDualSpawn,
  calculateSpeedTier,
  createExplosionParticles,
  updateParticles,
} from '../game/gameLoop';
import { lightTap, heavyImpact, mediumTap } from '../utils/haptics';

export function useGameLoop() {
  const store = useGameStore();
  const frameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const lastSpawnRef = useRef<number>(0);
  const lastPowerUpSpawnRef = useRef<number>(0);
  const gameStartRef = useRef<number>(0);

  const update = useCallback(
    (timestamp: number) => {
      const state = useGameStore.getState();
      if (state.phase !== 'playing') return;

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp;
        gameStartRef.current = timestamp;
        lastSpawnRef.current = timestamp;
        lastPowerUpSpawnRef.current = timestamp;
      }

      const deltaMs = Math.min(timestamp - lastTimeRef.current, 33); // Cap at ~30fps min
      const deltaTime = deltaMs / 16.67; // Normalize to 60fps
      lastTimeRef.current = timestamp;

      const gameTimeSec = (timestamp - gameStartRef.current) / 1000;
      const newFallSpeed = calculateFallSpeed(gameTimeSec);
      const newSpawnInterval = calculateSpawnInterval(gameTimeSec);
      const newSpeedTier = calculateSpeedTier(gameTimeSec);

      // Check for speed tier change
      if (newSpeedTier > state.speedTier) {
        state.setScientistReaction('speedUp');
        state.setScientistSpeech('TOO FAST!');
        setTimeout(() => {
          useGameStore.getState().setScientistReaction('idle');
          useGameStore.getState().setScientistSpeech(null);
        }, 2000);
      }

      state.setGameTime(gameTimeSec);
      state.setFallSpeed(newFallSpeed);
      state.setSpawnInterval(newSpawnInterval);
      state.setSpeedTier(newSpeedTier);

      // Update beakers based on score
      const activeColors = getActiveBeakerColors(state.score);
      if (activeColors.length !== state.beakers.length) {
        state.setBeakers(calculateBeakerPositions(activeColors));
      }

      // Check power-up states
      const isFrozen = isPowerUpActive(state.activePowerUps, 'freeze');
      const isSlowMo = isPowerUpActive(state.activePowerUps, 'slowmo');
      const isMagnet = isPowerUpActive(state.activePowerUps, 'magnet');
      const isGhost = isPowerUpActive(state.activePowerUps, 'ghost');

      // Update active power-ups
      const updatedPowerUps = updateActivePowerUps(
        state.activePowerUps,
        Date.now()
      );
      state.setActivePowerUps(updatedPowerUps);

      // Spawn ingredients
      if (!isFrozen && timestamp - lastSpawnRef.current > newSpawnInterval) {
        lastSpawnRef.current = timestamp;
        const ingredient = createIngredient(activeColors, newFallSpeed);
        state.addFallingItem(ingredient);

        if (shouldDualSpawn(state.score)) {
          const second = createIngredient(activeColors, newFallSpeed);
          state.addFallingItem(second);
        }
      }

      // Spawn power-ups
      if (shouldSpawnPowerUp(lastPowerUpSpawnRef.current, Date.now())) {
        lastPowerUpSpawnRef.current = Date.now();
        const powerUp = createPowerUpDrop(newFallSpeed);
        state.addFallingItem(powerUp);
      }

      // Update falling items physics
      const beakerPositions = state.beakers.map((b) => ({
        color: b.color,
        x: b.x,
      }));

      const updatedItems: typeof state.fallingItems = [];
      const itemsToRemove: string[] = [];

      for (const item of state.fallingItems) {
        // Skip dragged items
        if (item.id === state.draggingItemId) {
          updatedItems.push(item);
          continue;
        }

        const updated = updateItemPhysics(
          item,
          newFallSpeed,
          deltaTime,
          isFrozen,
          isSlowMo,
          isMagnet,
          beakerPositions
        );

        // Check beaker collision
        const collision = checkBeakerCollision(updated, state.beakers);
        if (collision) {
          itemsToRemove.push(item.id);

          if (item.isPowerUp) {
            // Handle power-up collection
            const powerUp = activatePowerUp(item.type, state.fallingItems, {
              onClearAll: () => {
                state.setFallingItems([]);
                state.setScientistReaction('bomb');
                state.setScientistSpeech('TAKE COVER!');
              },
              onAutoCatch: () => {
                const currentItems = useGameStore.getState().fallingItems;
                const ingredients = currentItems.filter((i) => !i.isPowerUp);
                const points = ingredients.length * GAME_CONFIG.pointsPerCatch;
                state.addScore(points);
                ingredients.forEach(() => state.incrementCombo());
                state.setFallingItems(
                  currentItems.filter((i) => i.isPowerUp)
                );
                state.setScientistReaction('lightning');
                state.setScientistSpeech('EUREKA!');
              },
              onAddLife: () => {
                state.addLife();
                state.setScientistReaction('extraLife');
                state.setScientistSpeech('SAVED!');
              },
              onActivateShield: () => {
                state.setHasShield(true);
                state.setScientistReaction('shield');
                state.setScientistSpeech('PROTECTED!');
              },
            });

            if (powerUp) {
              state.addActivePowerUp(powerUp);
            }
            mediumTap();

            // Set scientist reaction based on power-up type
            setTimeout(() => {
              useGameStore.getState().setScientistReaction('idle');
              useGameStore.getState().setScientistSpeech(null);
            }, 2000);

            // Add collection particles
            const color = BEAKER_HEX[collision.beaker.color] || '#ffffff';
            state.addParticles(
              createExplosionParticles(updated.x, updated.y, color, 8)
            );
            continue;
          }

          if (collision.isCorrect || isGhost) {
            // Correct catch (or ghost mode - pass through wrong)
            if (!collision.isCorrect && isGhost) {
              // Ghost mode: ingredient passes through wrong beaker
              updatedItems.push(updated);
              continue;
            }

            state.addScore(GAME_CONFIG.pointsPerCatch);
            state.incrementCombo();
            lightTap();

            const newCombo = useGameStore.getState().combo;
            const multiplier = useGameStore.getState().comboMultiplier;

            // Floating score text
            state.addFloatingText({
              id: `text_${Date.now()}`,
              text: `+${GAME_CONFIG.pointsPerCatch * multiplier}`,
              x: updated.x,
              y: updated.y,
              color: BEAKER_HEX[collision.beaker.color],
              createdAt: Date.now(),
            });

            // Scientist reactions based on combo
            if (newCombo >= 20) {
              state.setScientistReaction('combo20');
              state.setScientistSpeech('MAGNIFICENT!');
            } else if (newCombo >= 10) {
              state.setScientistReaction('combo10');
              state.setScientistSpeech('EUREKA!');
            } else if (newCombo >= 5) {
              state.setScientistReaction('combo5');
              state.setScientistSpeech('EXCELLENT!');
            } else {
              state.setScientistReaction('correct');
            }

            setTimeout(() => {
              useGameStore.getState().setScientistReaction(
                useGameStore.getState().lives === 1 ? 'lastLife' : 'idle'
              );
              useGameStore.getState().setScientistSpeech(null);
            }, 800);

            // Splash particles
            state.addParticles(
              createExplosionParticles(
                updated.x,
                updated.y,
                BEAKER_HEX[collision.beaker.color],
                8
              )
            );
          } else {
            // Wrong beaker
            if (state.hasShield) {
              state.setHasShield(false);
              state.addFloatingText({
                id: `text_${Date.now()}`,
                text: '🛡️ BLOCKED!',
                x: updated.x,
                y: updated.y,
                color: '#44ddff',
                createdAt: Date.now(),
              });
            } else {
              state.loseLife();
              state.resetCombo();
              heavyImpact();

              state.setScreenShake(true);
              state.setScreenFlash('#ff0000');
              setTimeout(() => {
                useGameStore.getState().setScreenShake(false);
                useGameStore.getState().setScreenFlash(null);
              }, 300);

              const livesLeft = useGameStore.getState().lives;
              if (livesLeft <= 0) {
                state.setScientistReaction('gameOver');
                state.setScientistSpeech('NOOOOO!');
                state.setPhase('gameOver');
                return;
              } else if (livesLeft === 1) {
                state.setScientistReaction('lastLife');
                state.setScientistSpeech('OH NO!');
              } else {
                state.setScientistReaction('lifeLost');
                state.setScientistSpeech('MY CALCULATIONS!');
              }

              setTimeout(() => {
                const s = useGameStore.getState();
                if (s.phase === 'playing') {
                  s.setScientistReaction(s.lives === 1 ? 'lastLife' : 'idle');
                  s.setScientistSpeech(null);
                }
              }, 1500);
            }

            // Explosion particles
            state.addParticles(
              createExplosionParticles(updated.x, updated.y, '#ff4444', 16)
            );
          }
          continue;
        }

        // Check floor collision
        if (checkFloorCollision(updated, SCREEN.height)) {
          itemsToRemove.push(item.id);

          if (!item.isPowerUp) {
            if (state.hasShield) {
              state.setHasShield(false);
            } else {
              state.loseLife();
              state.resetCombo();
              heavyImpact();

              state.setScreenFlash('#ff0000');
              setTimeout(() => {
                useGameStore.getState().setScreenFlash(null);
              }, 200);

              const livesLeft = useGameStore.getState().lives;
              if (livesLeft <= 0) {
                state.setScientistReaction('gameOver');
                state.setScientistSpeech('NOOOOO!');
                state.setPhase('gameOver');
                return;
              } else if (livesLeft === 1) {
                state.setScientistReaction('lastLife');
                state.setScientistSpeech('OH NO!');
              } else {
                state.setScientistReaction('miss');
                state.setScientistSpeech('OH NO!');
              }

              setTimeout(() => {
                const s = useGameStore.getState();
                if (s.phase === 'playing') {
                  s.setScientistReaction(s.lives === 1 ? 'lastLife' : 'idle');
                  s.setScientistSpeech(null);
                }
              }, 1500);
            }
          }
          continue;
        }

        updatedItems.push(updated);
      }

      // Remove collected/fallen items
      const remaining = updatedItems.filter(
        (item) => !itemsToRemove.includes(item.id)
      );
      state.setFallingItems(remaining);

      // Update particles
      const updatedParticlesArr = updateParticles(state.particles, deltaTime);
      state.setParticles(updatedParticlesArr);

      // Clean up old floating texts (after 1 second)
      const now = Date.now();
      const activeTexts = state.floatingTexts.filter(
        (t) => now - t.createdAt < 1000
      );
      state.setFloatingTexts(activeTexts);

      // Schedule next frame
      frameRef.current = requestAnimationFrame(update);
    },
    []
  );

  const startLoop = useCallback(() => {
    lastTimeRef.current = 0;
    lastSpawnRef.current = 0;
    lastPowerUpSpawnRef.current = Date.now();
    gameStartRef.current = 0;

    const state = useGameStore.getState();
    const colors = getActiveBeakerColors(0);
    state.setBeakers(calculateBeakerPositions(colors));

    frameRef.current = requestAnimationFrame(update);
  }, [update]);

  const stopLoop = useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  return { startLoop, stopLoop };
}
