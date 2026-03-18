import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { ActivePowerUp } from '../store/gameStore';
import { POWER_UP_CONFIGS } from '../constants/powerups';
import { COLORS } from '../constants/colors';

interface PowerUpBarProps {
  activePowerUps: ActivePowerUp[];
}

const PowerUpTimer: React.FC<{ powerUp: ActivePowerUp }> = ({ powerUp }) => {
  const config = POWER_UP_CONFIGS[powerUp.type];
  const progress = powerUp.remainingMs / config.duration;
  const seconds = Math.ceil(powerUp.remainingMs / 1000);

  return (
    <View style={styles.timerContainer}>
      <Text style={styles.emoji}>{config.emoji}</Text>
      <View style={styles.barBackground}>
        <View
          style={[
            styles.barFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: config.color,
            },
          ]}
        />
      </View>
      <Text style={[styles.timerText, { color: config.color }]}>
        {seconds}s
      </Text>
    </View>
  );
};

export const PowerUpBar: React.FC<PowerUpBarProps> = React.memo(
  ({ activePowerUps }) => {
    if (activePowerUps.length === 0) return null;

    return (
      <View style={styles.container}>
        {activePowerUps.map((p) => (
          <PowerUpTimer key={`${p.type}_${p.expiresAt}`} powerUp={p} />
        ))}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 100,
    right: 10,
    gap: 4,
    zIndex: 20,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 3,
    gap: 4,
  },
  emoji: {
    fontSize: 14,
  },
  barBackground: {
    width: 50,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  timerText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 10,
    minWidth: 20,
    textAlign: 'right',
  },
});
