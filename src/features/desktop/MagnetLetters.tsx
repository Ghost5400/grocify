// src/features/desktop/MagnetLetters.tsx
// The name on the fridge is spelled in alphabet magnets, and they move.

import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { SproutLogo } from '@/components/common/SproutLogo';
import { playSound } from '@/effects/sound';
import { fontNames } from '@/theme/tokens';

const LETTERS = [
  { letter: 'G', color: '#3F8A5A', tilt: -7 },
  { letter: 'R', color: '#D8503F', tilt: 4 },
  { letter: 'O', color: '#E9A82A', tilt: -3 },
  { letter: 'C', color: '#3D7DB3', tilt: 6 },
  { letter: 'I', color: '#D8503F', tilt: -5 },
  { letter: 'F', color: '#3F8A5A', tilt: 5 },
  { letter: 'Y', color: '#E9A82A', tilt: -6 },
];

export interface MagnetLettersProps {
  /** Half the door, so letters cannot be dragged off it. */
  reach: { x: number; y: number };
}

export function MagnetLetters({ reach }: MagnetLettersProps) {
  return (
    <View style={styles.word} accessible accessibilityRole="image" accessibilityLabel="GROCIFY">
      {LETTERS.map((magnet, index) => (
        <Magnet key={index} index={index} reach={reach} {...magnet} />
      ))}
    </View>
  );
}

interface MagnetProps {
  letter: string;
  color: string;
  tilt: number;
  index: number;
  reach: { x: number; y: number };
}

function Magnet({ letter, color, tilt, index, reach }: MagnetProps) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const lift = useSharedValue(0);
  const turn = useSharedValue(tilt);
  const landed = useSharedValue(reduceMotion ? 1 : 0);

  React.useEffect(() => {
    landed.value = withDelay(250 + index * 80, withSpring(1, { damping: 9, stiffness: 190 }));
  }, [index, landed]);

  const homeX = (index - 3) * 66;
  const click = () => playSound('magnet');

  const drag = Gesture.Pan()
    .onBegin(() => {
      startX.value = x.value;
      startY.value = y.value;
      lift.value = withSpring(1);
      runOnJS(click)();
    })
    .onUpdate((event) => {
      x.value = Math.min(
        reach.x - homeX,
        Math.max(-reach.x - homeX, startX.value + event.translationX)
      );
      y.value = Math.min(reach.y, Math.max(-reach.y, startY.value + event.translationY));
      turn.value = tilt + Math.max(-24, Math.min(24, event.velocityX / 45));
    })
    .onFinalize(() => {
      lift.value = withSpring(0, { damping: 11, stiffness: 260 });
      turn.value = withSpring(tilt * -1, { damping: 6, stiffness: 160 });
      runOnJS(click)();
    });

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, landed.value * 1.4),
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: `${turn.value}deg` },
      { scale: (1 + lift.value * 0.16) * (1.7 - landed.value * 0.7) },
    ],
  }));

  return (
    <GestureDetector gesture={drag}>
      <Animated.View style={[styles.magnet, GRAB, style]}>
        {letter === 'O' && <SproutLogo width={34} height={28} style={styles.sprout} />}
        <Text style={[styles.letter, styles.depth]} selectable={false}>
          {letter}
        </Text>
        <Text style={[styles.letter, { color }]} selectable={false}>
          {letter}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

const GRAB = { cursor: 'grab', userSelect: 'none', touchAction: 'none' } as unknown as ViewStyle;

const styles = StyleSheet.create({
  word: {
    flexDirection: 'row',
  },
  magnet: {
    width: 66,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    position: 'absolute',
    fontFamily: fontNames.extraBold,
    fontSize: 84,
    lineHeight: 92,
    textShadowColor: 'rgba(255, 255, 255, 0.55)',
    textShadowOffset: { width: -1.5, height: -1.5 },
    textShadowRadius: 1,
  },
  // A darker copy underneath reads as the thickness of the plastic
  depth: {
    color: 'rgba(28, 43, 51, 0.62)',
    transform: [{ translateX: 3 }, { translateY: 4 }],
    textShadowColor: 'rgba(28, 43, 51, 0.35)',
    textShadowOffset: { width: 2, height: 4 },
    textShadowRadius: 6,
  },
  sprout: {
    position: 'absolute',
    top: -14,
    zIndex: 2,
  },
});
