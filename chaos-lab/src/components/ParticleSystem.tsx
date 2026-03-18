import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Particle } from '../store/gameStore';

interface ParticleSystemProps {
  particles: Particle[];
}

export const ParticleSystem: React.FC<ParticleSystemProps> = React.memo(
  ({ particles }) => {
    return (
      <>
        {particles.map((p) => (
          <View
            key={p.id}
            style={[
              styles.particle,
              {
                left: p.x - p.radius,
                top: p.y - p.radius,
                width: p.radius * 2,
                height: p.radius * 2,
                borderRadius: p.radius,
                backgroundColor: p.color,
                opacity: p.life,
                shadowColor: p.color,
              },
            ]}
          />
        ))}
      </>
    );
  }
);

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },
});
