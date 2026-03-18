import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BEAKER_HEX, BEAKER_GLOW, BeakerColor } from '../constants/colors';
import { POWER_UP_CONFIGS, PowerUpType } from '../constants/powerups';

interface IngredientProps {
  x: number;
  y: number;
  radius: number;
  color?: BeakerColor;
  isPowerUp: boolean;
  powerUpType?: PowerUpType;
  isGhost?: boolean;
}

export const IngredientComponent: React.FC<IngredientProps> = React.memo(
  ({ x, y, radius, color, isPowerUp, powerUpType, isGhost }) => {
    const scale = useSharedValue(1);

    React.useEffect(() => {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );
    }, []);

    const animStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    if (isPowerUp && powerUpType) {
      const config = POWER_UP_CONFIGS[powerUpType];
      return (
        <Animated.View
          style={[
            styles.container,
            animStyle,
            {
              left: x - radius,
              top: y - radius,
              width: radius * 2,
              height: radius * 2,
            },
          ]}
        >
          <View
            style={[
              styles.powerUpBubble,
              {
                backgroundColor: `${config.color}33`,
                borderColor: config.color,
                shadowColor: config.color,
                width: radius * 2,
                height: radius * 2,
                borderRadius: radius,
              },
            ]}
          >
            <Text style={styles.powerUpEmoji}>{config.emoji}</Text>
          </View>
        </Animated.View>
      );
    }

    const hexColor = color ? BEAKER_HEX[color] : '#ffffff';
    const glowColor = color ? BEAKER_GLOW[color] : 'rgba(255,255,255,0.5)';

    return (
      <Animated.View
        style={[
          styles.container,
          animStyle,
          {
            left: x - radius,
            top: y - radius,
            width: radius * 2,
            height: radius * 2,
            opacity: isGhost ? 0.4 : 1,
          },
        ]}
      >
        {/* Glow */}
        <View
          style={[
            styles.glow,
            {
              backgroundColor: glowColor,
              shadowColor: hexColor,
              width: radius * 2.4,
              height: radius * 2.4,
              borderRadius: radius * 1.2,
            },
          ]}
        />
        {/* Bubble */}
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: `${hexColor}88`,
              borderColor: hexColor,
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              shadowColor: hexColor,
            },
          ]}
        >
          {/* Highlight */}
          <View
            style={[
              styles.highlight,
              {
                width: radius * 0.6,
                height: radius * 0.6,
                borderRadius: radius * 0.3,
              },
            ]}
          />
        </View>
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 8,
  },
  bubble: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  highlight: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    position: 'absolute',
    top: '15%',
    left: '15%',
  },
  powerUpBubble: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 8,
  },
  powerUpEmoji: {
    fontSize: 20,
  },
});
