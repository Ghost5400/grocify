// src/effects/Brush.tsx
// Paint strokes: a line brushed under a heading, and a wipe that paints a new panel in.

import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { playSound } from './sound';

// Overlapping bristle tracks with ragged ends, drawn in a 100 x 20 box
const BRISTLES = [
  { d: 'M2 9 C 24 4, 62 6, 98 8', width: 7, opacity: 0.9 },
  { d: 'M0 12 C 30 9, 58 12, 95 11', width: 6, opacity: 0.75 },
  { d: 'M4 6 C 34 2, 70 5, 100 5', width: 3, opacity: 0.55 },
  { d: 'M1 15 C 26 13, 66 16, 91 14', width: 2.6, opacity: 0.5 },
];

export interface BrushUnderlineProps {
  color: string;
  width?: number;
  delay?: number;
}

export function BrushUnderline({ color, width = 150, delay = 150 }: BrushUnderlineProps) {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    drawn.value = withDelay(
      delay,
      withTiming(1, { duration: 480, easing: Easing.bezier(0.3, 0, 0.2, 1) })
    );
  }, [delay, drawn]);
  // Reveal by widening a window over the finished stroke
  const style = useAnimatedStyle(() => ({ width: width * drawn.value }));

  return (
    <View style={{ width, height: 12, marginTop: -4 }} pointerEvents="none">
      <Animated.View style={[styles.clip, style]}>
        <Svg width={width} height={12} viewBox="0 0 100 20" preserveAspectRatio="none">
          {BRISTLES.map((stroke) => (
            <Path
              key={stroke.d}
              d={stroke.d}
              stroke={color}
              strokeWidth={stroke.width}
              strokeOpacity={stroke.opacity}
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}

const STROKES = 6;
const STROKE_MS = 880;
const STAGGER = 0.045;

export interface BrushWipeProps {
  color: string;
  /** Start fully painted and only lift off, for a screen that is just arriving. */
  startCovered?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Mount (or change its key) to play. Never blocks touches. */
export function BrushWipe({ color, startCovered = false, style }: BrushWipeProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(startCovered ? 0.5 : 0);
  useEffect(() => {
    if (reduceMotion) return;
    playSound('brush');
    progress.value = withTiming(1, {
      duration: startCovered ? STROKE_MS * 0.65 : STROKE_MS,
      easing: Easing.linear,
    });
  }, [progress, reduceMotion, startCovered]);

  if (reduceMotion) return null;
  return (
    <View style={[styles.wipe, style]} pointerEvents="none" aria-hidden>
      {Array.from({ length: STROKES }, (_, index) => (
        <Stroke key={index} index={index} color={color} progress={progress} />
      ))}
    </View>
  );
}

// One loaded brush: many bristles, each starting and running dry in its own place
const HAIRS = Array.from({ length: 15 }, (_, index) => {
  const wobble = (seed: number) => Math.abs(Math.sin((index + 1) * seed) * 43758.5) % 1;
  return {
    y: 0.6 + index * 1.34,
    from: wobble(12.9) * 11,
    to: 100 - wobble(78.2) * 13,
    width: 1.5 + wobble(37.7) * 1.1,
    opacity: 0.72 + wobble(93.9) * 0.28,
  };
});

function Stroke({
  index,
  color,
  progress,
}: {
  index: number;
  color: string;
  progress: SharedValue<number>;
}) {
  const direction = index % 2 === 0 ? 1 : -1;
  const style = useAnimatedStyle(() => {
    // The whole stroke sweeps through: across the panel, a beat of cover, and off
    const span = 1 - STAGGER * (STROKES - 1);
    const t = Math.min(1, Math.max(0, (progress.value - index * STAGGER) / span));
    const eased = t < 0.5 ? 1 - (1 - 2 * t) ** 2.4 : 1 + (2 * t - 1) ** 2.4; // 0 to 2, resting at 1
    return { transform: [{ translateX: `${(eased - 1) * 100 * direction}%` }] };
  });
  return (
    <Animated.View
      style={[
        styles.stroke,
        { top: `${(index / STROKES) * 100 - 3}%`, height: `${100 / STROKES + 6}%` },
        style,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none">
        <Path d="M13 0.4 L86 0.2 L88 19.8 L12 19.6 Z" fill={color} />
        {HAIRS.map((hair) => (
          <Path
            key={hair.y}
            d={`M${hair.from} ${hair.y} C 30 ${hair.y - 0.5}, 65 ${hair.y + 0.5}, ${hair.to} ${hair.y}`}
            stroke={color}
            strokeWidth={hair.width}
            strokeOpacity={hair.opacity}
            strokeLinecap="round"
            fill="none"
          />
        ))}
        {HAIRS.filter((_, hairIndex) => hairIndex % 3 === 1).map((hair) => (
          <Path
            key={`shine-${hair.y}`}
            d={`M${hair.from + 6} ${hair.y} C 34 ${hair.y - 0.6}, 60 ${hair.y + 0.6}, ${hair.to - 9} ${hair.y}`}
            stroke="#FFFFFF"
            strokeWidth={0.45}
            strokeOpacity={0.24}
            fill="none"
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    height: '100%',
  },
  wipe: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    zIndex: 20,
  },
  stroke: {
    position: 'absolute',
    left: '-20%',
    width: '140%',
  },
});
