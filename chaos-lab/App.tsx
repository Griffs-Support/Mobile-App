import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar, View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, FredokaOne_400Regular } from '@expo-google-fonts/fredoka-one';
import { useGameStore } from './src/store/gameStore';
import { COLORS } from './src/constants/colors';
import {
  getSettings,
  getGems,
  getBestScore,
  getUsername,
  incrementSessionCount,
} from './src/utils/storage';
import { setHapticsEnabled } from './src/utils/haptics';
import { initSentry, setUserContext } from './src/utils/sentry';

// Screens
import { HomeScreen } from './src/screens/HomeScreen';
import { GameScreen } from './src/screens/GameScreen';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { LeaderboardScreen } from './src/screens/LeaderboardScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type Screen = 'home' | 'game' | 'gameOver' | 'leaderboard' | 'shop' | 'settings';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [appReady, setAppReady] = useState(false);
  const store = useGameStore();

  const [fontsLoaded] = useFonts({
    FredokaOne_400Regular,
  });

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize Sentry crash reporting
      initSentry();

      // Load saved data
      const [settings, gems, bestScore, username] = await Promise.all([
        getSettings(),
        getGems(),
        getBestScore(),
        getUsername(),
      ]);

      store.setSoundEnabled(settings.soundEnabled);
      store.setHapticsEnabled(settings.hapticsEnabled);
      setHapticsEnabled(settings.hapticsEnabled);
      store.setGems(gems);
      store.setBestScore(bestScore);
      if (username) {
        store.setUsername(username);
        setUserContext(username);
      }

      // Track session
      const sessionCount = await incrementSessionCount();
      store.setSessionCount(sessionCount);

      setAppReady(true);
    } catch {
      setAppReady(true);
    }
  };

  const handlePlay = useCallback(() => {
    setCurrentScreen('game');
  }, []);

  const handleGameOver = useCallback(() => {
    setCurrentScreen('gameOver');
  }, []);

  const handlePlayAgain = useCallback(() => {
    setCurrentScreen('game');
  }, []);

  const handleHome = useCallback(() => {
    setCurrentScreen('home');
  }, []);

  const handleLeaderboard = useCallback(() => {
    setCurrentScreen('leaderboard');
  }, []);

  const handleShop = useCallback(() => {
    setCurrentScreen('shop');
  }, []);

  const handleSettings = useCallback(() => {
    setCurrentScreen('settings');
  }, []);

  const handleRevive = useCallback(() => {
    store.setLives(1);
    store.incrementRevivesUsed();
    store.setPhase('playing');
    setCurrentScreen('game');
  }, []);

  if (!fontsLoaded || !appReady) {
    return <View style={styles.loading} />;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

        {currentScreen === 'home' && (
          <HomeScreen
            onPlay={handlePlay}
            onLeaderboard={handleLeaderboard}
            onShop={handleShop}
            onSettings={handleSettings}
          />
        )}

        {currentScreen === 'game' && (
          <GameScreen onGameOver={handleGameOver} />
        )}

        {currentScreen === 'gameOver' && (
          <GameOverScreen
            onPlayAgain={handlePlayAgain}
            onHome={handleHome}
            onShop={handleShop}
            onRevive={handleRevive}
          />
        )}

        {currentScreen === 'leaderboard' && (
          <LeaderboardScreen onBack={handleHome} />
        )}

        {currentScreen === 'shop' && (
          <ShopScreen onBack={handleHome} />
        )}

        {currentScreen === 'settings' && (
          <SettingsScreen onBack={handleHome} />
        )}
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loading: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
