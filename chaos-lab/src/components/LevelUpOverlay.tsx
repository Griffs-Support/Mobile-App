import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';

interface LevelUpOverlayProps {
  visible: boolean;
  tier: number;
  description: string;
  onComplete: () => void;
}

export const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({
  visible,
  tier,
  description,
  onComplete,
}) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <MotiView
        from={{ opacity: 0, scale: 0.3, rotate: '-10deg' }}
        animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
        exit={{ opacity: 0, scale: 1.5 }}
        transition={{ type: 'spring', damping: 6 }}
        style={styles.content}
      >
        <Text style={styles.levelText}>LEVEL UP!</Text>
        <Text style={styles.tierText}>TIER {tier}</Text>
        <Text style={styles.descText}>{description}</Text>

        {/* Decorative particles */}
        {Array.from({ length: 12 }).map((_, i) => (
          <MotiView
            key={i}
            from={{
              opacity: 0,
              translateX: 0,
              translateY: 0,
            }}
            animate={{
              opacity: [0, 1, 0],
              translateX: Math.cos((i / 12) * Math.PI * 2) * 120,
              translateY: Math.sin((i / 12) * Math.PI * 2) * 120,
            }}
            transition={{
              type: 'timing',
              duration: 1500,
              delay: i * 50,
            }}
            style={[
              styles.decorParticle,
              {
                backgroundColor: [
                  COLORS.red,
                  COLORS.blue,
                  COLORS.green,
                  COLORS.yellow,
                  COLORS.purple,
                ][i % 5],
              },
            ]}
          />
        ))}
      </MotiView>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 200,
  },
  content: {
    alignItems: 'center',
  },
  levelText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 52,
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
    letterSpacing: 6,
  },
  tierText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 24,
    color: COLORS.textPrimary,
    marginTop: 8,
    letterSpacing: 4,
  },
  descText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 12,
    textAlign: 'center',
    maxWidth: 250,
  },
  decorParticle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
