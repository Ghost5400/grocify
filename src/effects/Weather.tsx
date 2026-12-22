// src/effects/Weather.tsx
// Cold air: snow drifting in the freezer, and the mist that rolls out with the door.

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

export function Snow() {
  const reduceMotion = useReducedMotion();
  const flakes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => ({
        left: `${(index * 6.3 + Math.random() * 4) % 100}%` as const,
        size: 3 + Math.random() * 4,
        duration: 6 + Math.random() * 6,
        delay: -Math.random() * 12,
        drift: (Math.random() - 0.5) * 60,
      })),
    []
  );
  if (reduceMotion) return null;
  return (
    <View style={styles.snow} pointerEvents="none" aria-hidden>
      {flakes.map((flake, index) => (
        <Animated.View
          key={index}
          style={[
            styles.flake,
            { left: flake.left, width: flake.size, height: flake.size },
            {
              animationName: {
                '0%': { opacity: 0, transform: [{ translateY: -10 }, { translateX: 0 }] },
                '15%': { opacity: 0.95 },
                '80%': { opacity: 0.8 },
                '100%': {
                  opacity: 0,
                  transform: [{ translateY: 210 }, { translateX: flake.drift }],
                },
              },
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              animationIterationCount: 'infinite',
              animationTimingFunction: 'linear',
            },
          ]}
        />
      ))}
    </View>
  );
}

/** Mount while the door opens. */
export function Mist() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;
  return (
    <View style={styles.mist} pointerEvents="none" aria-hidden>
      {Array.from({ length: 11 }, (_, index) => {
        const size = 150 + ((index * 53) % 130);
        return (
          <Animated.View
            key={index}
            style={[
              styles.puff,
              { left: `${index * 9 - 4}%`, width: size, height: size * 0.62 },
              {
                animationName: {
                  '0%': { opacity: 0, transform: [{ translateY: -70 }, { scale: 0.4 }] },
                  '30%': { opacity: 0.85 },
                  '100%': {
                    opacity: 0,
                    transform: [
                      { translateY: 130 },
                      { translateX: (index - 5) * 22 },
                      { scale: 1.8 },
                    ],
                  },
                },
                animationDuration: `${1.7 + (index % 4) * 0.25}s`,
                animationDelay: `${0.3 + (index % 5) * 0.07}s`,
                animationFillMode: 'both',
                animationTimingFunction: 'ease-out',
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  snow: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderRadius: 18,
  },
  flake: {
    position: 'absolute',
    top: 0,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
  },
  mist: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 170,
    zIndex: 12,
  },
  puff: {
    position: 'absolute',
    bottom: 0,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    filter: 'blur(26px)',
  },
});
