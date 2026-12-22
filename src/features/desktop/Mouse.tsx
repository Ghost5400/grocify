// src/features/desktop/Mouse.tsx
// An empty fridge has one visitor.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { playSound } from '@/effects/sound';

export function Mouse() {
  const reduceMotion = useReducedMotion();
  const [jumps, setJumps] = useState(0);
  if (reduceMotion) return null;
  return (
    <Animated.View style={[styles.run, RUN]} aria-hidden>
      <Pressable
        focusable={false}
        onPress={() => {
          playSound('squeak');
          setJumps(jumps + 1);
        }}
      >
        <Animated.View key={jumps} style={jumps > 0 && JUMP}>
          <Text style={styles.mouse} selectable={false}>
            🐁
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// Emoji mouse faces left, so it runs right to left, pausing to sniff
const RUN = {
  animationName: {
    '0%': { left: '104%' },
    '25%': { left: '62%' },
    '40%': { left: '62%' },
    '65%': { left: '20%' },
    '72%': { left: '20%' },
    '85%': { left: '-8%' },
    '100%': { left: '-8%' },
  },
  animationDuration: '15s',
  animationDelay: '2s',
  animationIterationCount: 'infinite',
  animationFillMode: 'backwards',
  animationTimingFunction: 'ease-in-out',
} as const;

const JUMP = {
  animationName: {
    '0%': { transform: [{ translateY: 0 }, { rotate: '0deg' }] },
    '45%': { transform: [{ translateY: -46 }, { rotate: '-14deg' }] },
    '100%': { transform: [{ translateY: 0 }, { rotate: '0deg' }] },
  },
  animationDuration: '0.42s',
} as const;

const styles = StyleSheet.create({
  run: {
    position: 'absolute',
    bottom: 10,
    zIndex: 5,
  },
  mouse: {
    fontSize: 34,
    lineHeight: 42,
  },
});
