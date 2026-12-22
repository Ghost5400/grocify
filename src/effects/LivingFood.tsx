// src/effects/LivingFood.tsx
// Gives food on a shelf a life: it drops in, hops, dances, shivers, and wears a face.

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { daysLeft, getStatus } from '@/domain/status';
import { foodKey } from '@/domain/insights';
import { Item } from '@/domain/types';
import { colors, typography } from '@/theme/tokens';
import { FoodFace } from './FoodFace';
import { DANCE, SHIVER, SLUMP } from './motions';
import { playSound } from './sound';
import { takeDelivery } from './stage';
import { useFoodPlace } from './useFoodPlace';
import { FLY_MS } from './timing';

export interface LivingFoodProps {
  item: Item;
  size: number;
  children: React.ReactNode;
  /** When this food should drop onto its shelf. */
  dropDelay?: number;
  /** Position in the row, used to pitch its sound. */
  index?: number;
  /** Someone is paying attention: show the face. */
  isAwake?: boolean;
  isDancing?: boolean;
  /** Let effects find this food on screen. */
  isPlaced?: boolean;
}

function lastWords(item: Item): string | null {
  const days = daysLeft(item.expiryDate);
  if (days < 0) return 'Let me go…';
  if (getStatus(item) === 'fresh') return null;
  if (days === 0) return "Today's the day!";
  return days === 1 ? 'Eat me by tomorrow!' : 'Use me soon!';
}

export function LivingFood({
  item,
  size,
  children,
  dropDelay = 0,
  index = 0,
  isAwake = false,
  isDancing = false,
  isPlaced = false,
}: LivingFoodProps) {
  const reduceMotion = useReducedMotion();
  const status = getStatus(item);
  const { ref, isAway } = useFoodPlace(isPlaced ? item.id : null);
  const [isDelivered] = useState(() => isPlaced && takeDelivery(foodKey(item)));

  const fall = useSharedValue(reduceMotion ? 1 : 0); // 0 above the shelf, 1 standing
  const squash = useSharedValue(0);
  const hop = useSharedValue(0);

  // Arrive once, on mount
  useEffect(() => {
    if (reduceMotion) return;
    const delay = isDelivered ? FLY_MS : dropDelay;
    const fallMs = isDelivered ? 1 : 300;
    fall.value = withDelay(
      delay,
      withTiming(1, { duration: fallMs, easing: Easing.in(Easing.quad) })
    );
    squash.value = withDelay(
      delay + fallMs,
      withSequence(
        withTiming(1, { duration: 80 }),
        withTiming(-0.5, { duration: 110 }),
        withTiming(0.25, { duration: 90 }),
        withTiming(0, { duration: 90 })
      )
    );
    if (isDelivered || !isPlaced) return;
    const timer = setTimeout(() => playSound('land', index % 6), delay + fallMs);
    return () => clearTimeout(timer);
  }, []);

  // Hop when the amount changes or it is picked
  const previous = useRef({ quantity: item.quantity, isAwake });
  useEffect(() => {
    const changed =
      previous.current.quantity !== item.quantity || (isAwake && !previous.current.isAwake);
    previous.current = { quantity: item.quantity, isAwake };
    if (!changed || reduceMotion) return;
    hop.value = withSequence(
      withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) })
    );
    squash.value = withDelay(
      290,
      withSequence(withTiming(0.6, { duration: 70 }), withTiming(0, { duration: 130 }))
    );
  }, [hop, isAwake, item.quantity, reduceMotion, squash]);

  const bodyStyle = useAnimatedStyle(() => ({
    opacity: fall.value > 0.02 ? 1 : 0,
    transform: [
      { translateY: -(1 - fall.value) * size * 1.1 - hop.value * size * 0.24 },
      { scaleX: 1 + squash.value * 0.16 },
      { scaleY: 1 - squash.value * 0.2 },
    ],
  }));

  const mood = isDancing
    ? DANCE
    : status === 'expired'
      ? SLUMP
      : status === 'expiringSoon'
        ? SHIVER
        : null;
  const words = isAwake && isPlaced ? lastWords(item) : null;

  return (
    <View ref={ref} style={[styles.place, isAway && styles.away]} collapsable={false}>
      <Animated.View style={[styles.standing, bodyStyle]}>
        <Animated.View style={[styles.standing, !reduceMotion && mood]}>
          {children}
          {isAwake && (
            <View style={[styles.face, { top: size * 0.3 }]}>
              <FoodFace status={status} size={size} />
            </View>
          )}
        </Animated.View>
        {status === 'expired' && !reduceMotion && <Flies size={size} />}
      </Animated.View>
      {words && (
        <Animated.View
          entering={reduceMotion ? undefined : ZoomIn.duration(170)}
          style={[styles.bubble, { bottom: size * 1.02 }]}
          pointerEvents="none"
        >
          <Text style={[typography.label, styles.words]} numberOfLines={1}>
            {words}
          </Text>
          <View style={styles.bubbleTail} />
        </Animated.View>
      )}
    </View>
  );
}

function Flies({ size }: { size: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
      {[0, 1].map((fly) => (
        <Animated.View
          key={fly}
          style={[
            styles.fly,
            { top: size * (0.08 + fly * 0.2), left: size * 0.7 },
            {
              animationName: {
                '0%': { transform: [{ translateX: -size * 0.42 }, { translateY: 0 }] },
                '25%': { transform: [{ translateX: -size * 0.05 }, { translateY: -size * 0.2 }] },
                '50%': { transform: [{ translateX: size * 0.4 }, { translateY: size * 0.03 }] },
                '75%': { transform: [{ translateX: 0 }, { translateY: size * 0.16 }] },
                '100%': { transform: [{ translateX: -size * 0.42 }, { translateY: 0 }] },
              },
              animationDuration: fly === 0 ? '2.1s' : '2.9s',
              animationDirection: fly === 0 ? 'normal' : 'reverse',
              animationIterationCount: 'infinite',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  place: {
    alignItems: 'center',
  },
  away: {
    opacity: 0,
  },
  standing: {
    alignItems: 'center',
    transformOrigin: 'bottom center',
  },
  face: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bubble: {
    position: 'absolute',
    zIndex: 30,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(20, 40, 60, 0.22)',
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -4,
    left: '50%',
    marginLeft: -5,
    width: 10,
    height: 10,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
  words: {
    color: colors.ink.title,
  },
  fly: {
    position: 'absolute',
    width: 5,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#2B2B2B',
    boxShadow: '-2px -2px 0 -0.5px rgba(120,130,140,0.7), 2px -2px 0 -0.5px rgba(120,130,140,0.7)',
  },
});
