import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { COLORS } from '../constants/colors';

const { width, height } = Dimensions.get('window');
const H_LINES = 20;
const V_LINES = 12;

export const NeonGrid: React.FC = React.memo(() => {
  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: H_LINES }).map((_, i) => (
        <View
          key={`h${i}`}
          style={[
            styles.line,
            {
              top: i * (height / H_LINES),
              width: '100%',
              height: 1,
            },
          ]}
        />
      ))}
      {Array.from({ length: V_LINES }).map((_, i) => (
        <View
          key={`v${i}`}
          style={[
            styles.line,
            {
              left: i * (width / V_LINES),
              height: '100%',
              width: 1,
            },
          ]}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.12,
  },
  line: {
    position: 'absolute',
    backgroundColor: COLORS.gridLine,
  },
});
