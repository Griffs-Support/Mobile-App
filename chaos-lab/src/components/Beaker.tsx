import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  withRepeat,
  withSpring,
} from 'react-native-reanimated';
import { BEAKER_HEX, BEAKER_GLOW, BeakerColor } from '../constants/colors';

interface BeakerProps {
  color: BeakerColor;
  x: number;
  y: number;
  width: number;
  height: number;
  isShaking: boolean;
  isFlashing: boolean;
}

export const BeakerComponent: React.FC<BeakerProps> = React.memo(
  ({ color, x, y, width, height, isShaking, isFlashing }) => {
    const shakeX = useSharedValue(0);
    const flashOpacity = useSharedValue(0);
    const glowPulse = useSharedValue(0.6);

    useEffect(() => {
      // Subtle glow pulse
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500 }),
          withTiming(0.6, { duration: 1500 })
        ),
        -1,
        true
      );
    }, []);

    useEffect(() => {
      if (isShaking) {
        shakeX.value = withSequence(
          withTiming(-4, { duration: 50 }),
          withTiming(4, { duration: 50 }),
          withTiming(-3, { duration: 50 }),
          withTiming(3, { duration: 50 }),
          withTiming(0, { duration: 50 })
        );
      }
    }, [isShaking]);

    useEffect(() => {
      if (isFlashing) {
        flashOpacity.value = withSequence(
          withTiming(1, { duration: 100 }),
          withTiming(0, { duration: 200 })
        );
      }
    }, [isFlashing]);

    const containerStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: shakeX.value }],
    }));

    const glowStyle = useAnimatedStyle(() => ({
      opacity: glowPulse.value,
    }));

    const flashStyle = useAnimatedStyle(() => ({
      opacity: flashOpacity.value,
    }));

    const hexColor = BEAKER_HEX[color];
    const glowColor = BEAKER_GLOW[color];

    return (
      <Animated.View
        style={[
          styles.container,
          containerStyle,
          {
            left: x - width / 2,
            top: y,
            width,
            height,
          },
        ]}
      >
        {/* Glow effect */}
        <Animated.View
          style={[
            styles.glow,
            glowStyle,
            {
              backgroundColor: glowColor,
              shadowColor: hexColor,
            },
          ]}
        />

        {/* Beaker body */}
        <View
          style={[
            styles.body,
            {
              borderColor: hexColor,
              backgroundColor: `${hexColor}22`,
            },
          ]}
        >
          {/* Liquid fill */}
          <View
            style={[
              styles.liquid,
              {
                backgroundColor: `${hexColor}44`,
                height: '40%',
              },
            ]}
          />

          {/* Beaker rim */}
          <View style={[styles.rim, { backgroundColor: hexColor }]} />
        </View>

        {/* Flash overlay */}
        <Animated.View
          style={[
            styles.flash,
            flashStyle,
            { backgroundColor: hexColor },
          ]}
        />
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
    width: '140%',
    height: '140%',
    borderRadius: 30,
    top: '-20%',
    left: '-20%',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  body: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderRadius: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  liquid: {
    width: '100%',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  rim: {
    position: 'absolute',
    top: 0,
    left: -4,
    right: -4,
    height: 4,
    borderRadius: 2,
  },
  flash: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
});
