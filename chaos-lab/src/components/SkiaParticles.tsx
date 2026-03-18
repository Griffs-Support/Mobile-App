import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import {
  Canvas,
  Circle,
  BlurMask,
  vec,
  Group,
} from '@shopify/react-native-skia';
import { Particle } from '../store/gameStore';

const { width, height } = Dimensions.get('window');

interface SkiaParticlesProps {
  particles: Particle[];
}

export const SkiaParticles: React.FC<SkiaParticlesProps> = React.memo(
  ({ particles }) => {
    if (particles.length === 0) return null;

    return (
      <Canvas style={styles.canvas} pointerEvents="none">
        <Group>
          {particles.map((p) => (
            <React.Fragment key={p.id}>
              {/* Outer glow */}
              <Circle
                cx={p.x}
                cy={p.y}
                r={p.radius * 2.5}
                color={p.color}
                opacity={p.life * 0.3}
              >
                <BlurMask blur={8} style="normal" />
              </Circle>
              {/* Inner bright core */}
              <Circle
                cx={p.x}
                cy={p.y}
                r={p.radius}
                color={p.color}
                opacity={p.life}
              >
                <BlurMask blur={2} style="normal" />
              </Circle>
            </React.Fragment>
          ))}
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
    zIndex: 50,
  },
});
