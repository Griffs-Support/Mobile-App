import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import { MotiView } from 'moti';
import { ScientistReaction } from '../store/gameStore';
import { GAME_CONFIG } from '../constants/gameConfig';
import { COLORS } from '../constants/colors';

interface ScientistProps {
  reaction: ScientistReaction;
  speech: string | null;
}

export const Scientist: React.FC<ScientistProps> = React.memo(
  ({ reaction, speech }) => {
    // Idle bobbing
    const bobY = useSharedValue(0);
    const blinkScale = useSharedValue(1);
    const bodyRotate = useSharedValue(0);
    const armRotate = useSharedValue(0);
    const eyeScale = useSharedValue(1);
    const jumpY = useSharedValue(0);
    const shakeX = useSharedValue(0);
    const coatSway = useSharedValue(0);

    // Idle animations
    useEffect(() => {
      // Bobbing
      bobY.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 1500, easing: Easing.inOut(Easing.sine) }),
          withTiming(3, { duration: 1500, easing: Easing.inOut(Easing.sine) })
        ),
        -1,
        true
      );

      // Blinking every 3-4 seconds
      const blinkInterval = setInterval(() => {
        blinkScale.value = withSequence(
          withTiming(0.1, { duration: 80 }),
          withTiming(1, { duration: 80 })
        );
      }, 3000 + Math.random() * 1000);

      // Coat sway
      coatSway.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 2000, easing: Easing.inOut(Easing.sine) }),
          withTiming(-2, { duration: 2000, easing: Easing.inOut(Easing.sine) })
        ),
        -1,
        true
      );

      return () => clearInterval(blinkInterval);
    }, []);

    // Reaction animations
    useEffect(() => {
      switch (reaction) {
        case 'correct':
          armRotate.value = withSequence(
            withSpring(-30, { damping: 5 }),
            withSpring(0, { damping: 8 })
          );
          eyeScale.value = withSequence(
            withTiming(1.3, { duration: 150 }),
            withTiming(1, { duration: 200 })
          );
          break;

        case 'combo5':
          armRotate.value = withSequence(
            withSpring(-60, { damping: 4 }),
            withSpring(0, { damping: 6 })
          );
          jumpY.value = withSequence(
            withSpring(-8, { damping: 3 }),
            withSpring(0, { damping: 5 })
          );
          break;

        case 'combo10':
          jumpY.value = withSequence(
            withSpring(-15, { damping: 3 }),
            withSpring(0, { damping: 5 })
          );
          bodyRotate.value = withSequence(
            withTiming(10, { duration: 150 }),
            withTiming(-10, { duration: 150 }),
            withTiming(0, { duration: 200 })
          );
          break;

        case 'combo20':
          jumpY.value = withSequence(
            withSpring(-20, { damping: 2 }),
            withSpring(0, { damping: 4 })
          );
          bodyRotate.value = withRepeat(
            withSequence(
              withTiming(15, { duration: 100 }),
              withTiming(-15, { duration: 100 })
            ),
            3,
            true
          );
          setTimeout(() => {
            bodyRotate.value = withTiming(0, { duration: 200 });
          }, 800);
          break;

        case 'miss':
        case 'lifeLost':
          shakeX.value = withSequence(
            withTiming(-5, { duration: 50 }),
            withTiming(5, { duration: 50 }),
            withTiming(-5, { duration: 50 }),
            withTiming(0, { duration: 100 })
          );
          jumpY.value = withSequence(
            withTiming(5, { duration: 200 }),
            withSpring(0, { damping: 5 })
          );
          break;

        case 'freeze':
          shakeX.value = withRepeat(
            withSequence(
              withTiming(-2, { duration: 80 }),
              withTiming(2, { duration: 80 })
            ),
            5,
            true
          );
          break;

        case 'bomb':
          jumpY.value = withSequence(
            withTiming(10, { duration: 200 }),
            withDelay(500, withSpring(0, { damping: 5 }))
          );
          break;

        case 'lightning':
          shakeX.value = withRepeat(
            withSequence(
              withTiming(-1, { duration: 30 }),
              withTiming(1, { duration: 30 })
            ),
            8,
            true
          );
          break;

        case 'shield':
          armRotate.value = withSequence(
            withSpring(-90, { damping: 5 }),
            withDelay(500, withSpring(0, { damping: 8 }))
          );
          break;

        case 'gameOver':
          bodyRotate.value = withTiming(90, { duration: 500 });
          jumpY.value = withTiming(20, { duration: 500 });
          break;

        case 'newBest':
          jumpY.value = withRepeat(
            withSequence(
              withSpring(-15, { damping: 3 }),
              withSpring(0, { damping: 5 })
            ),
            3,
            false
          );
          armRotate.value = withRepeat(
            withSequence(
              withTiming(-90, { duration: 200 }),
              withTiming(0, { duration: 200 })
            ),
            3,
            false
          );
          break;

        case 'speedUp':
          shakeX.value = withSequence(
            withTiming(-8, { duration: 100 }),
            withTiming(8, { duration: 100 }),
            withTiming(-4, { duration: 100 }),
            withTiming(0, { duration: 150 })
          );
          break;

        case 'lastLife':
          // Constant nervous shaking
          shakeX.value = withRepeat(
            withSequence(
              withTiming(-1.5, { duration: 100 }),
              withTiming(1.5, { duration: 100 })
            ),
            -1,
            true
          );
          break;

        case 'idle':
        default:
          bodyRotate.value = withTiming(0, { duration: 300 });
          jumpY.value = withTiming(0, { duration: 300 });
          shakeX.value = withTiming(0, { duration: 200 });
          armRotate.value = withTiming(0, { duration: 300 });
          break;
      }
    }, [reaction]);

    const bodyStyle = useAnimatedStyle(() => ({
      transform: [
        { translateY: bobY.value + jumpY.value },
        { translateX: shakeX.value },
        { rotate: `${bodyRotate.value}deg` },
      ],
    }));

    const eyeBlinkStyle = useAnimatedStyle(() => ({
      transform: [{ scaleY: blinkScale.value }, { scale: eyeScale.value }],
    }));

    const armStyle = useAnimatedStyle(() => ({
      transform: [{ rotate: `${armRotate.value}deg` }],
    }));

    const coatStyle = useAnimatedStyle(() => ({
      transform: [{ rotate: `${coatSway.value}deg` }],
    }));

    const isLastLife = reaction === 'lastLife';
    const isGameOver = reaction === 'gameOver';

    return (
      <View
        style={[
          styles.container,
          {
            left: GAME_CONFIG.scientistX,
            top: GAME_CONFIG.scientistY,
          },
        ]}
      >
        {/* Speech bubble */}
        {speech && (
          <MotiView
            from={{ opacity: 0, scale: 0.5, translateY: 10 }}
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', damping: 12 }}
            style={styles.speechBubble}
          >
            <Text style={styles.speechText}>{speech}</Text>
            <View style={styles.speechArrow} />
          </MotiView>
        )}

        <Animated.View style={[styles.body, bodyStyle]}>
          {/* Lab coat */}
          <Animated.View style={[styles.labCoat, coatStyle]}>
            <View style={styles.coatBody} />
            <View style={styles.coatLapelLeft} />
            <View style={styles.coatLapelRight} />
          </Animated.View>

          {/* Head */}
          <View style={styles.head}>
            {/* Hair */}
            <View style={[styles.hair, reaction === 'lightning' && styles.hairStanding]} />

            {/* Goggles */}
            <View style={[styles.goggles, isGameOver && styles.gogglesCrooked]}>
              <View style={styles.goggleLens}>
                <Animated.View style={[styles.eye, eyeBlinkStyle]}>
                  <View
                    style={[
                      styles.pupil,
                      isLastLife && styles.pupilSmall,
                      reaction === 'doublePoints' && styles.pupilDollar,
                    ]}
                  />
                </Animated.View>
              </View>
              <View style={styles.goggleBridge} />
              <View style={styles.goggleLens}>
                <Animated.View style={[styles.eye, eyeBlinkStyle]}>
                  <View
                    style={[
                      styles.pupil,
                      isLastLife && styles.pupilSmall,
                      reaction === 'doublePoints' && styles.pupilDollar,
                    ]}
                  />
                </Animated.View>
              </View>
            </View>

            {/* Mouth */}
            <View
              style={[
                styles.mouth,
                reaction === 'correct' && styles.mouthHappy,
                reaction === 'miss' && styles.mouthSad,
                reaction === 'gameOver' && styles.mouthShocked,
                isLastLife && styles.mouthWorried,
              ]}
            />

            {/* Sweat drops for last life */}
            {isLastLife && (
              <>
                <MotiView
                  from={{ opacity: 0, translateY: 0 }}
                  animate={{ opacity: [0, 1, 0], translateY: 8 }}
                  transition={{
                    type: 'timing',
                    duration: 1000,
                    loop: true,
                  }}
                  style={[styles.sweatDrop, { right: -2, top: 5 }]}
                />
              </>
            )}
          </View>

          {/* Right arm (with clipboard) */}
          <Animated.View style={[styles.armRight, armStyle]}>
            <View style={styles.clipboard}>
              <View style={styles.clipboardPaper} />
            </View>
          </Animated.View>

          {/* Left arm */}
          <View style={styles.armLeft} />

          {/* Legs */}
          <View style={styles.legs}>
            <View style={styles.leg} />
            <View style={styles.leg} />
          </View>
        </Animated.View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: GAME_CONFIG.scientistSize,
    height: GAME_CONFIG.scientistSize * 1.4,
    zIndex: 5,
  },
  speechBubble: {
    position: 'absolute',
    top: -40,
    left: 10,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 10,
    minWidth: 60,
    alignItems: 'center',
  },
  speechText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 10,
    color: '#0a0a1a',
    textAlign: 'center',
  },
  speechArrow: {
    position: 'absolute',
    bottom: -6,
    left: 15,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ffffff',
  },
  body: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
  },
  head: {
    width: 36,
    height: 32,
    backgroundColor: '#ffcc99',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  hair: {
    position: 'absolute',
    top: -6,
    width: 30,
    height: 12,
    backgroundColor: '#666666',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  hairStanding: {
    top: -12,
    height: 18,
    backgroundColor: '#888888',
  },
  goggles: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: 6,
  },
  gogglesCrooked: {
    transform: [{ rotate: '15deg' }],
  },
  goggleLens: {
    width: 14,
    height: 12,
    backgroundColor: '#88ccff',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#444444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goggleBridge: {
    width: 4,
    height: 2,
    backgroundColor: '#444444',
  },
  eye: {
    width: 8,
    height: 8,
    backgroundColor: '#ffffff',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 4,
    height: 4,
    backgroundColor: '#222222',
    borderRadius: 2,
  },
  pupilSmall: {
    width: 2,
    height: 2,
  },
  pupilDollar: {
    backgroundColor: '#00aa00',
  },
  mouth: {
    position: 'absolute',
    bottom: 4,
    width: 8,
    height: 3,
    backgroundColor: '#cc6644',
    borderRadius: 2,
  },
  mouthHappy: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    height: 5,
    width: 10,
  },
  mouthSad: {
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  mouthShocked: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  mouthWorried: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    width: 10,
  },
  sweatDrop: {
    position: 'absolute',
    width: 4,
    height: 6,
    backgroundColor: '#88ccff',
    borderRadius: 3,
  },
  labCoat: {
    position: 'absolute',
    top: 28,
    width: 40,
    height: 45,
    alignItems: 'center',
  },
  coatBody: {
    width: 36,
    height: 40,
    backgroundColor: '#eeeeff',
    borderRadius: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  coatLapelLeft: {
    position: 'absolute',
    top: 0,
    left: 4,
    width: 10,
    height: 15,
    backgroundColor: '#ddddee',
    borderBottomRightRadius: 8,
  },
  coatLapelRight: {
    position: 'absolute',
    top: 0,
    right: 4,
    width: 10,
    height: 15,
    backgroundColor: '#ddddee',
    borderBottomLeftRadius: 8,
  },
  armRight: {
    position: 'absolute',
    top: 32,
    right: 2,
    width: 12,
    height: 30,
    backgroundColor: '#eeeeff',
    borderRadius: 6,
    transformOrigin: 'top',
    zIndex: 2,
  },
  armLeft: {
    position: 'absolute',
    top: 32,
    left: 2,
    width: 12,
    height: 28,
    backgroundColor: '#eeeeff',
    borderRadius: 6,
    zIndex: 2,
  },
  clipboard: {
    position: 'absolute',
    bottom: -2,
    left: -4,
    width: 14,
    height: 18,
    backgroundColor: '#996633',
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clipboardPaper: {
    width: 10,
    height: 12,
    backgroundColor: '#ffffff',
    borderRadius: 1,
  },
  legs: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    gap: 4,
  },
  leg: {
    width: 10,
    height: 18,
    backgroundColor: '#334455',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
});
