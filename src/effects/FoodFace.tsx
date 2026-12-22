// src/effects/FoodFace.tsx
// Food wakes up when you pay attention to it, and its mood follows its expiry date.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { ItemStatus } from '@/domain/types';

const INK = '#2B2320';

export function FoodFace({ status, size }: { status: ItemStatus; size: number }) {
  const reduceMotion = useReducedMotion();
  const eye = Math.max(9, size * 0.17);
  const pupil = eye * 0.5;

  return (
    <Animated.View
      entering={reduceMotion ? undefined : ZoomIn.duration(180)}
      style={[styles.face, { width: size * 0.62, gap: size * 0.045 }]}
      pointerEvents="none"
      aria-hidden
    >
      <View style={[styles.eyes, { gap: size * 0.07 }]}>
        {[0, 1].map((side) =>
          status === 'expired' ? (
            <View key={side} style={{ width: eye, height: eye }}>
              <View
                style={[styles.cross, { top: eye / 2 - 1.2, transform: [{ rotate: '45deg' }] }]}
              />
              <View
                style={[styles.cross, { top: eye / 2 - 1.2, transform: [{ rotate: '-45deg' }] }]}
              />
            </View>
          ) : (
            <Animated.View
              key={side}
              style={[
                styles.eye,
                { width: eye, height: eye, borderRadius: eye },
                !reduceMotion && BLINK,
              ]}
            >
              <Animated.View
                style={[
                  { width: pupil, height: pupil, borderRadius: pupil, backgroundColor: INK },
                  !reduceMotion && (status === 'expiringSoon' ? DART : GLANCE),
                ]}
              />
            </Animated.View>
          )
        )}
      </View>
      {status === 'fresh' ? (
        <View
          style={[
            styles.smile,
            {
              width: size * 0.2,
              height: size * 0.11,
              borderBottomLeftRadius: size * 0.12,
              borderBottomRightRadius: size * 0.12,
            },
          ]}
        />
      ) : (
        <View
          style={[
            status === 'expiringSoon' ? styles.gasp : styles.flat,
            status === 'expiringSoon'
              ? { width: size * 0.1, height: size * 0.12, borderRadius: size * 0.06 }
              : { width: size * 0.18 },
          ]}
        />
      )}
    </Animated.View>
  );
}

const BLINK = {
  animationName: {
    '0%': { transform: [{ scaleY: 1 }] },
    '92%': { transform: [{ scaleY: 1 }] },
    '96%': { transform: [{ scaleY: 0.1 }] },
    '100%': { transform: [{ scaleY: 1 }] },
  },
  animationDuration: '2.6s',
  animationIterationCount: 'infinite',
} as const;

const GLANCE = {
  animationName: {
    '0%': { transform: [{ translateX: -1.5 }] },
    '45%': { transform: [{ translateX: -1.5 }] },
    '55%': { transform: [{ translateX: 1.5 }] },
    '100%': { transform: [{ translateX: 1.5 }] },
  },
  animationDuration: '2.2s',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
} as const;

// Nervous: eyes keep darting
const DART = {
  animationName: {
    '0%': { transform: [{ translateX: -2 }] },
    '50%': { transform: [{ translateX: 2 }] },
    '100%': { transform: [{ translateX: -2 }] },
  },
  animationDuration: '0.5s',
  animationIterationCount: 'infinite',
} as const;

const styles = StyleSheet.create({
  face: {
    position: 'absolute',
    alignItems: 'center',
    alignSelf: 'center',
  },
  eyes: {
    flexDirection: 'row',
  },
  eye: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.4,
    borderColor: INK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cross: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2.4,
    borderRadius: 2,
    backgroundColor: INK,
  },
  smile: {
    backgroundColor: '#C8443A',
    borderWidth: 1.4,
    borderColor: INK,
  },
  gasp: {
    backgroundColor: INK,
  },
  flat: {
    height: 2.4,
    borderRadius: 2,
    backgroundColor: INK,
  },
});
