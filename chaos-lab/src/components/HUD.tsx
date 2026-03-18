import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';
import { FloatingText as FloatingTextType } from '../store/gameStore';

interface HUDProps {
  score: number;
  combo: number;
  comboMultiplier: number;
  lives: number;
  maxLives: number;
  gems: number;
  fallSpeed: number;
  floatingTexts: FloatingTextType[];
  hasShield: boolean;
}

export const HUD: React.FC<HUDProps> = React.memo(
  ({
    score,
    combo,
    comboMultiplier,
    lives,
    maxLives,
    gems,
    fallSpeed,
    floatingTexts,
    hasShield,
  }) => {
    const speedPercent = Math.min(100, Math.round((fallSpeed / 10) * 100));

    return (
      <>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.topLeft}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>

          <View style={styles.topCenter}>
            {combo >= 5 && (
              <MotiView
                from={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 8 }}
              >
                <Text style={styles.comboText}>
                  {combo}x COMBO!
                </Text>
                <Text style={styles.multiplierText}>
                  {comboMultiplier}x Points
                </Text>
              </MotiView>
            )}
          </View>

          <View style={styles.topRight}>
            {/* Lives */}
            <View style={styles.livesRow}>
              {Array.from({ length: maxLives }).map((_, i) => (
                <Text
                  key={i}
                  style={[
                    styles.heart,
                    i >= lives && styles.heartEmpty,
                  ]}
                >
                  {i < lives ? '❤️' : '🖤'}
                </Text>
              ))}
            </View>

            {/* Gems */}
            <View style={styles.gemsRow}>
              <Text style={styles.gemIcon}>💎</Text>
              <Text style={styles.gemCount}>{gems}</Text>
            </View>
          </View>
        </View>

        {/* Speed indicator */}
        <View style={styles.speedBar}>
          <Text style={styles.speedLabel}>SPEED</Text>
          <View style={styles.speedTrack}>
            <View
              style={[
                styles.speedFill,
                {
                  width: `${speedPercent}%`,
                  backgroundColor:
                    speedPercent < 40
                      ? COLORS.green
                      : speedPercent < 70
                        ? COLORS.yellow
                        : COLORS.red,
                },
              ]}
            />
          </View>
        </View>

        {/* Shield indicator */}
        {hasShield && (
          <View style={styles.shieldIndicator}>
            <Text style={styles.shieldText}>🛡️ SHIELD ACTIVE</Text>
          </View>
        )}

        {/* Floating score texts */}
        {floatingTexts.map((ft) => {
          const age = Date.now() - ft.createdAt;
          const opacity = Math.max(0, 1 - age / 1000);
          const translateY = -(age / 1000) * 60;

          return (
            <Text
              key={ft.id}
              style={[
                styles.floatingText,
                {
                  left: ft.x - 30,
                  top: ft.y + translateY,
                  color: ft.color,
                  opacity,
                },
              ]}
            >
              {ft.text}
            </Text>
          );
        })}
      </>
    );
  }
);

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 50,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 20,
  },
  topLeft: {
    alignItems: 'flex-start',
  },
  scoreLabel: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
    letterSpacing: 2,
  },
  scoreValue: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 28,
    color: COLORS.textPrimary,
    textShadowColor: COLORS.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  topCenter: {
    alignItems: 'center',
    flex: 1,
  },
  comboText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.gold,
    textAlign: 'center',
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  multiplierText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 11,
    color: COLORS.accent,
    textAlign: 'center',
  },
  topRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  livesRow: {
    flexDirection: 'row',
    gap: 2,
  },
  heart: {
    fontSize: 16,
  },
  heartEmpty: {
    opacity: 0.3,
  },
  gemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gemIcon: {
    fontSize: 14,
  },
  gemCount: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.gem,
  },
  speedBar: {
    position: 'absolute',
    top: 90,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 20,
  },
  speedLabel: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 9,
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  speedTrack: {
    width: 60,
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  speedFill: {
    height: '100%',
    borderRadius: 3,
  },
  shieldIndicator: {
    position: 'absolute',
    top: 108,
    left: 10,
    backgroundColor: 'rgba(68, 221, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(68, 221, 255, 0.4)',
    zIndex: 20,
  },
  shieldText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 10,
    color: '#44ddff',
  },
  floatingText: {
    position: 'absolute',
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    width: 60,
    zIndex: 30,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});
