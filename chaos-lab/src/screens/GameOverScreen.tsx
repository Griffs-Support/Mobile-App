import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';
import { GAME_CONFIG } from '../constants/gameConfig';
import { useGameStore } from '../store/gameStore';
import { calculateGemsEarned } from '../game/gameLoop';
import { setBestScore, setGems as saveGems, getBestScore } from '../utils/storage';
import { submitScore, getPlayerRank } from '../firebase/leaderboard';

interface GameOverScreenProps {
  onPlayAgain: () => void;
  onHome: () => void;
  onShop: () => void;
  onRevive: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  onPlayAgain,
  onHome,
  onShop,
  onRevive,
}) => {
  const store = useGameStore();
  const [isNewBest, setIsNewBest] = useState(false);
  const [globalRank, setGlobalRank] = useState<number | null>(null);
  const [reviveCountdown, setReviveCountdown] = useState(GAME_CONFIG.reviveCountdownSeconds);
  const [showRevive, setShowRevive] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval>>();

  const gemsEarned = calculateGemsEarned(store.score);
  const canRevive = store.revivesUsed < GAME_CONFIG.maxRevivesPerSession;

  useEffect(() => {
    handleGameOver();
  }, []);

  useEffect(() => {
    if (showRevive && reviveCountdown > 0) {
      countdownRef.current = setInterval(() => {
        setReviveCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownRef.current);
            setShowRevive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countdownRef.current);
    }
  }, [showRevive]);

  const handleGameOver = async () => {
    // Award gems
    if (gemsEarned > 0) {
      store.addGems(gemsEarned);
      await saveGems(store.gems + gemsEarned);
    }

    // Check personal best
    const previousBest = await getBestScore();
    if (store.score > previousBest) {
      setIsNewBest(true);
      await setBestScore(store.score);
      store.setBestScore(store.score);
      store.setScientistReaction('newBest');
      store.setScientistSpeech('NEW RECORD!');
    }

    // Submit to leaderboard
    if (store.username && store.score > previousBest) {
      try {
        await submitScore(store.username, store.score, store.hasLabPass);
        const rank = await getPlayerRank(store.username);
        setGlobalRank(rank);
      } catch {
        // Firebase not configured
      }
    }

    // Show revive option if eligible
    if (canRevive) {
      setShowRevive(true);
    }

    // Track game over count
    store.incrementGameOverCount();
  };

  return (
    <View style={styles.container}>
      {/* Game Over text */}
      <MotiView
        from={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 8, delay: 200 }}
      >
        <Text style={styles.gameOverText}>GAME OVER</Text>
      </MotiView>

      {/* Score */}
      <MotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 400 }}
        style={styles.scoreContainer}
      >
        <Text style={styles.scoreLabel}>FINAL SCORE</Text>
        <Text style={styles.scoreValue}>{store.score}</Text>

        {isNewBest && (
          <MotiView
            from={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 5, delay: 600 }}
          >
            <Text style={styles.newBestText}>🏆 NEW PERSONAL BEST!</Text>
          </MotiView>
        )}

        <Text style={styles.bestScoreText}>
          Best: {Math.max(store.bestScore, store.score)}
        </Text>

        {globalRank && (
          <Text style={styles.rankText}>Global Rank: #{globalRank}</Text>
        )}
      </MotiView>

      {/* Gems earned */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 600 }}
      >
        <View style={styles.gemsEarned}>
          <Text style={styles.gemsText}>💎 +{gemsEarned} gems earned</Text>
        </View>
      </MotiView>

      {/* Revive section */}
      {showRevive && canRevive && (
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', delay: 300 }}
          style={styles.reviveSection}
        >
          <Text style={styles.reviveTitle}>CONTINUE?</Text>
          <Text style={styles.reviveCountdown}>{reviveCountdown}</Text>

          <TouchableOpacity style={styles.reviveButton} onPress={onRevive}>
            <Text style={styles.reviveButtonText}>❤️ Revive - $0.99</Text>
          </TouchableOpacity>

          {!store.isAdFree && (
            <TouchableOpacity style={styles.adReviveButton} onPress={onRevive}>
              <Text style={styles.adReviveText}>📺 Watch Ad to Revive</Text>
            </TouchableOpacity>
          )}
        </MotiView>
      )}

      {/* Buttons */}
      <MotiView
        from={{ opacity: 0, translateY: 30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 800 }}
        style={styles.buttonsContainer}
      >
        <TouchableOpacity style={styles.playAgainButton} onPress={onPlayAgain}>
          <Text style={styles.playAgainText}>▶ PLAY AGAIN</Text>
        </TouchableOpacity>

        <View style={styles.secondaryRow}>
          <TouchableOpacity style={styles.secondaryButton} onPress={onShop}>
            <Text style={styles.secondaryText}>💎 Shop</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={onHome}>
            <Text style={styles.secondaryText}>🏠 Home</Text>
          </TouchableOpacity>
        </View>
      </MotiView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  gameOverText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 48,
    color: COLORS.red,
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    letterSpacing: 6,
    marginBottom: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreLabel: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    letterSpacing: 3,
  },
  scoreValue: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 52,
    color: COLORS.textPrimary,
    textShadowColor: COLORS.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  newBestText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.gold,
    marginTop: 8,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  bestScoreText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  rankText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.blue,
    marginTop: 4,
  },
  gemsEarned: {
    backgroundColor: 'rgba(0, 255, 204, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 204, 0.2)',
    marginBottom: 20,
  },
  gemsText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.gem,
  },
  reviveSection: {
    backgroundColor: 'rgba(255, 68, 102, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 102, 0.3)',
    marginBottom: 20,
    width: '100%',
  },
  reviveTitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 20,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  reviveCountdown: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 36,
    color: COLORS.red,
    marginBottom: 12,
  },
  reviveButton: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 8,
  },
  reviveButtonText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: '#ffffff',
  },
  adReviveButton: {
    paddingVertical: 8,
  },
  adReviveText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  buttonsContainer: {
    alignItems: 'center',
    width: '100%',
  },
  playAgainButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 50,
    paddingVertical: 14,
    borderRadius: 25,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 16,
  },
  playAgainText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 20,
    color: COLORS.background,
    letterSpacing: 3,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  secondaryText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
});
