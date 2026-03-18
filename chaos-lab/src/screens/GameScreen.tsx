import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import {
  GestureDetector,
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useGameStore } from '../store/gameStore';
import { useGameLoop } from '../hooks/useGameLoop';
import { COLORS } from '../constants/colors';
import { GAME_CONFIG, SCREEN } from '../constants/gameConfig';
import { isPowerUpActive } from '../game/powerups';
import { isItemInBeakerZone } from '../game/collision';

import { BeakerComponent } from '../components/Beaker';
import { IngredientComponent } from '../components/Ingredient';
import { Scientist } from '../components/Scientist';
import { PowerUpBar } from '../components/PowerUpBar';
import { SkiaParticles } from '../components/SkiaParticles';
import { SkiaGlow } from '../components/SkiaGlow';
import { NeonGrid } from '../components/NeonGrid';
import { LevelUpOverlay } from '../components/LevelUpOverlay';
import { HUD } from '../components/HUD';

const { width, height } = Dimensions.get('window');

interface GameScreenProps {
  onGameOver: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ onGameOver }) => {
  const store = useGameStore();
  const { startLoop, stopLoop } = useGameLoop();
  const shakeX = useSharedValue(0);
  const flashOpacity = useSharedValue(0);
  const flashColor = useSharedValue('rgba(255,0,0,0)');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpTier, setLevelUpTier] = useState(0);
  const prevSpeedTierRef = useRef(0);

  useEffect(() => {
    store.resetGame();
    startLoop();

    return () => stopLoop();
  }, []);

  // Watch for game over
  useEffect(() => {
    if (store.phase === 'gameOver') {
      stopLoop();
      onGameOver();
    }
  }, [store.phase]);

  // Watch for level up (every 10 speed tiers)
  useEffect(() => {
    const currentTier = store.speedTier;
    if (
      currentTier > 0 &&
      currentTier !== prevSpeedTierRef.current &&
      currentTier % GAME_CONFIG.levelUpInterval === 0
    ) {
      setLevelUpTier(currentTier / GAME_CONFIG.levelUpInterval);
      setShowLevelUp(true);
    }
    prevSpeedTierRef.current = currentTier;
  }, [store.speedTier]);

  // Screen shake effect
  useEffect(() => {
    if (store.screenShake) {
      shakeX.value = withSequence(
        withTiming(-6, { duration: 40 }),
        withTiming(6, { duration: 40 }),
        withTiming(-4, { duration: 40 }),
        withTiming(4, { duration: 40 }),
        withTiming(0, { duration: 40 })
      );
    }
  }, [store.screenShake]);

  // Screen flash effect
  useEffect(() => {
    if (store.screenFlash) {
      flashColor.value = store.screenFlash;
      flashOpacity.value = withSequence(
        withTiming(0.4, { duration: 50 }),
        withTiming(0, { duration: 250 })
      );
    }
  }, [store.screenFlash]);

  const handleDragEnd = useCallback(
    (itemId: string, x: number, y: number) => {
      const state = useGameStore.getState();
      const item = state.fallingItems.find((i) => i.id === itemId);
      if (!item) return;

      // Find which beaker the item was dropped on
      const beaker = state.beakers.find((b) => isItemInBeakerZone(x, y, b));

      if (beaker) {
        const updatedItems = state.fallingItems.map((i) =>
          i.id === itemId ? { ...i, x: beaker.x, y: beaker.y } : i
        );
        state.setFallingItems(updatedItems);
      }

      state.setDraggingItemId(null);
    },
    []
  );

  const panGesture = Gesture.Pan()
    .onBegin((e) => {
      const state = useGameStore.getState();
      const touchRadius = 40;
      const item = state.fallingItems.find(
        (i) =>
          Math.abs(i.x - e.x) < touchRadius &&
          Math.abs(i.y - e.y) < touchRadius
      );
      if (item) {
        runOnJS(useGameStore.getState().setDraggingItemId)(item.id);
      }
    })
    .onUpdate((e) => {
      const state = useGameStore.getState();
      if (!state.draggingItemId) return;

      const updatedItems = state.fallingItems.map((i) =>
        i.id === state.draggingItemId ? { ...i, x: e.x, y: e.y } : i
      );
      runOnJS(state.setFallingItems)(updatedItems);
    })
    .onEnd((e) => {
      const state = useGameStore.getState();
      if (state.draggingItemId) {
        runOnJS(handleDragEnd)(state.draggingItemId, e.x, e.y);
      }
    });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
    backgroundColor: flashColor.value,
  }));

  const isGhost = isPowerUpActive(store.activePowerUps, 'ghost');

  const levelUpDescriptions: Record<number, string> = {
    1: 'Speed increasing! Stay focused!',
    2: 'Getting faster! Watch those beakers!',
    3: 'New beaker colors incoming!',
    4: 'Dual ingredients spawning!',
    5: 'Maximum chaos mode!',
  };

  return (
    <GestureHandlerRootView style={styles.rootContainer}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.container, containerStyle]}>
          {/* Neon grid background */}
          <NeonGrid />

          {/* Skia glow layer for beakers and ingredients */}
          <SkiaGlow
            beakers={store.beakers}
            fallingItems={store.fallingItems}
          />

          {/* Beakers */}
          {store.beakers.map((beaker) => (
            <BeakerComponent
              key={beaker.color}
              color={beaker.color}
              x={beaker.x}
              y={beaker.y}
              width={beaker.width}
              height={beaker.height}
              isShaking={beaker.isShaking}
              isFlashing={beaker.isFlashing}
            />
          ))}

          {/* Falling items */}
          {store.fallingItems.map((item) => (
            <IngredientComponent
              key={item.id}
              x={item.x}
              y={item.y}
              radius={item.radius}
              color={item.isPowerUp ? undefined : item.color}
              isPowerUp={item.isPowerUp}
              powerUpType={item.isPowerUp ? item.type : undefined}
              isGhost={isGhost && !item.isPowerUp}
            />
          ))}

          {/* Skia Particles (glow effect) */}
          <SkiaParticles particles={store.particles} />

          {/* Scientist */}
          <Scientist
            reaction={store.scientistReaction}
            speech={store.scientistSpeech}
          />

          {/* HUD */}
          <HUD
            score={store.score}
            combo={store.combo}
            comboMultiplier={store.comboMultiplier}
            lives={store.lives}
            maxLives={GAME_CONFIG.maxLives}
            gems={store.gems}
            fallSpeed={store.fallSpeed}
            floatingTexts={store.floatingTexts}
            hasShield={store.hasShield}
          />

          {/* Power-up timers */}
          <PowerUpBar activePowerUps={store.activePowerUps} />

          {/* Screen flash overlay */}
          <Animated.View
            style={[styles.flashOverlay, flashStyle]}
            pointerEvents="none"
          />

          {/* Level Up overlay */}
          <LevelUpOverlay
            visible={showLevelUp}
            tier={levelUpTier}
            description={
              levelUpDescriptions[levelUpTier] || 'Speed increasing! Hang on!'
            }
            onComplete={() => setShowLevelUp(false)}
          />
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
});
