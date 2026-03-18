import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Modal,
} from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';
import { useGameStore } from '../store/gameStore';
import { getUsername, setUsername as saveUsername, getBestScore } from '../utils/storage';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
  onPlay: () => void;
  onLeaderboard: () => void;
  onShop: () => void;
  onSettings: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onPlay,
  onLeaderboard,
  onShop,
  onSettings,
}) => {
  const { bestScore, gems, username, setUsername, setBestScore, isAdFree, sessionCount } =
    useGameStore();
  const [showNameModal, setShowNameModal] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const showLowGems = gems < 20 && !isAdFree;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const savedName = await getUsername();
    if (!savedName) {
      setShowNameModal(true);
    } else {
      setUsername(savedName);
    }
    const saved = await getBestScore();
    setBestScore(saved);
  };

  const handleSaveName = async () => {
    const name = nameInput.trim();
    if (name.length < 2) return;
    await saveUsername(name);
    setUsername(name);
    setShowNameModal(false);
  };

  return (
    <View style={styles.container}>
      {/* Neon grid background */}
      <View style={styles.gridContainer}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View
            key={`h${i}`}
            style={[
              styles.gridLine,
              { top: i * (height / 20), width: '100%', height: 1 },
            ]}
          />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={`v${i}`}
            style={[
              styles.gridLine,
              { left: i * (width / 12), height: '100%', width: 1 },
            ]}
          />
        ))}
      </View>

      {/* Title */}
      <MotiView
        from={{ opacity: 0, translateY: -30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'spring', damping: 10, delay: 200 }}
        style={styles.titleContainer}
      >
        <Text style={styles.title}>CHAOS</Text>
        <Text style={styles.titleAccent}>LAB!</Text>
      </MotiView>

      {/* Best Score */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 400 }}
      >
        <Text style={styles.bestScore}>🏆 BEST: {bestScore}</Text>
      </MotiView>

      {/* Username */}
      {username && (
        <Text style={styles.usernameText}>Playing as: {username}</Text>
      )}

      {/* Gems display */}
      <View style={styles.gemsDisplay}>
        <Text style={styles.gemIcon}>💎</Text>
        <Text style={styles.gemCount}>{gems}</Text>
      </View>

      {showLowGems && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 600 }}
        >
          <TouchableOpacity onPress={onShop} style={styles.lowGemsNudge}>
            <Text style={styles.lowGemsText}>Low on gems? Visit the shop!</Text>
          </TouchableOpacity>
        </MotiView>
      )}

      {/* Buttons */}
      <MotiView
        from={{ opacity: 0, translateY: 30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'spring', damping: 10, delay: 500 }}
        style={styles.buttonsContainer}
      >
        <TouchableOpacity style={styles.playButton} onPress={onPlay}>
          <Text style={styles.playButtonText}>▶ PLAY</Text>
        </TouchableOpacity>

        <View style={styles.secondaryButtons}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onLeaderboard}
          >
            <Text style={styles.secondaryButtonText}>🏆 Leaderboard</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={onShop}>
            <Text style={styles.secondaryButtonText}>💎 Shop</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.settingsButton} onPress={onSettings}>
          <Text style={styles.settingsText}>⚙️ Settings</Text>
        </TouchableOpacity>
      </MotiView>

      {/* Username Modal */}
      <Modal visible={showNameModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Welcome to Chaos Lab!</Text>
            <Text style={styles.modalSubtitle}>Enter your username</Text>
            <TextInput
              style={styles.nameInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Your name..."
              placeholderTextColor="#666"
              maxLength={16}
              autoFocus
            />
            <TouchableOpacity
              style={[
                styles.modalButton,
                nameInput.trim().length < 2 && styles.modalButtonDisabled,
              ]}
              onPress={handleSaveName}
              disabled={nameInput.trim().length < 2}
            >
              <Text style={styles.modalButtonText}>LET'S GO!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: COLORS.gridLine,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 56,
    color: COLORS.textPrimary,
    textShadowColor: COLORS.blue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    letterSpacing: 8,
  },
  titleAccent: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 48,
    color: COLORS.green,
    textShadowColor: COLORS.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginTop: -10,
  },
  bestScore: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 20,
    color: COLORS.gold,
    marginTop: 10,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  usernameText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  gemsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  gemIcon: {
    fontSize: 18,
  },
  gemCount: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.gem,
  },
  lowGemsNudge: {
    marginTop: 8,
    backgroundColor: 'rgba(255,170,0,0.15)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,170,0,0.3)',
  },
  lowGemsText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 12,
    color: COLORS.doublePoints,
  },
  buttonsContainer: {
    marginTop: 40,
    alignItems: 'center',
    width: '100%',
  },
  playButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 60,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 20,
  },
  playButtonText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 24,
    color: COLORS.background,
    letterSpacing: 4,
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  secondaryButtonText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  settingsButton: {
    paddingVertical: 8,
  },
  settingsText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 20,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 22,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  nameInput: {
    width: '100%',
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingHorizontal: 16,
    color: COLORS.textPrimary,
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 20,
  },
  modalButtonDisabled: {
    opacity: 0.4,
  },
  modalButtonText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.background,
    letterSpacing: 2,
  },
});
