import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import {
  Canvas,
  Circle,
  BlurMask,
  Group,
  RoundedRect,
} from '@shopify/react-native-skia';
import { Beaker, FallingItem } from '../store/gameStore';
import { BEAKER_HEX } from '../constants/colors';
import { POWER_UP_CONFIGS } from '../constants/powerups';

const { width, height } = Dimensions.get('window');

interface SkiaGlowProps {
  beakers: Beaker[];
  fallingItems: FallingItem[];
}

export const SkiaGlow: React.FC<SkiaGlowProps> = React.memo(
  ({ beakers, fallingItems }) => {
    return (
      <Canvas style={styles.canvas} pointerEvents="none">
        <Group>
          {/* Beaker glows */}
          {beakers.map((beaker) => {
            const color = BEAKER_HEX[beaker.color];
            return (
              <React.Fragment key={`beaker_glow_${beaker.color}`}>
                <RoundedRect
                  x={beaker.x - beaker.width / 2 - 10}
                  y={beaker.y - 10}
                  width={beaker.width + 20}
                  height={beaker.height + 20}
                  r={12}
                  color={color}
                  opacity={0.15}
                >
                  <BlurMask blur={15} style="normal" />
                </RoundedRect>
              </React.Fragment>
            );
          })}

          {/* Ingredient glows */}
          {fallingItems.map((item) => {
            const color = item.isPowerUp
              ? POWER_UP_CONFIGS[item.type]?.color || '#ffffff'
              : BEAKER_HEX[item.color];

            return (
              <Circle
                key={`glow_${item.id}`}
                cx={item.x}
                cy={item.y}
                r={item.radius * 2}
                color={color}
                opacity={0.2}
              >
                <BlurMask blur={12} style="normal" />
              </Circle>
            );
          })}
        </Group>
      </Canvas>
    );
  }
);

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height,
    zIndex: 1,
  },
});
