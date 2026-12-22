// src/effects/StageLayer.tsx
// Draws the running moments above every screen. Never takes touches.

import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ItemImage } from '@/components/ItemImage';
import { colors, compartmentTheme, typography } from '@/theme/tokens';
import { playSound } from './sound';
import { Effect, Rect, Sprite, useStage } from './stage';
import { FLY_MS } from './timing';

const CLAMP = Extrapolation.CLAMP;
const GLYPH_SCALE = 1.25; // emoji glyphs do not fill their box

export function StageLayer() {
  const effects = useStage((state) => state.effects);
  const finish = useStage((state) => state.finish);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) effects.forEach((effect) => finish(effect.id));
  }, [effects, finish, reduceMotion]);

  if (reduceMotion || effects.length === 0) return null;
  return (
    <View
      style={styles.layer}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      {effects.map((effect) => (
        <Moment key={effect.id} effect={effect} onDone={() => finish(effect.id)} />
      ))}
    </View>
  );
}

function Moment({ effect, onDone }: { effect: Effect; onDone: () => void }) {
  switch (effect.kind) {
    case 'eat':
      return <Eat sprite={effect.sprite} from={effect.from} onDone={onDone} />;
    case 'toss':
      return <Toss sprite={effect.sprite} from={effect.from} onDone={onDone} />;
    case 'fly':
      return <Fly sprite={effect.sprite} from={effect.from} to={effect.to} onDone={onDone} />;
    case 'confetti':
      return <Confetti onDone={onDone} />;
  }
}

/** Runs 0 to 1 once, then reports back. */
function useProgress(duration: number, onDone: () => void) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
    // Each moment plays exactly once
  }, []);
  return progress;
}

function FoodSprite({ sprite, size }: { sprite: Sprite; size: number }) {
  return (
    <ItemImage
      name={sprite.name}
      compartment={sprite.compartment}
      catalogId={sprite.catalogId ?? undefined}
      size={size}
    />
  );
}

function spriteBox(rect: Rect) {
  const size = Math.max(56, Math.min(rect.width, rect.height)) * GLYPH_SCALE;
  return {
    size,
    left: rect.x + rect.width / 2 - size / 2,
    top: rect.y + rect.height / 2 - size / 2,
  };
}

// ---------------------------------------------------------------- particles

interface Speck {
  startAt: number;
  life: number;
  vx: number;
  vy: number;
  gravity: number;
  spin: number;
  size: number;
  color: string;
  round: boolean;
}

function Particle({
  speck,
  progress,
  x,
  y,
}: {
  speck: Speck;
  progress: SharedValue<number>;
  x: number;
  y: number;
}) {
  const style = useAnimatedStyle(() => {
    const t = (progress.value - speck.startAt) / speck.life;
    if (t <= 0 || t >= 1) return { opacity: 0 };
    return {
      opacity: t > 0.7 ? (1 - t) / 0.3 : 1,
      transform: [
        { translateX: speck.vx * t },
        { translateY: speck.vy * t + speck.gravity * t * t },
        { rotate: `${speck.spin * t}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.absolute,
        {
          left: x,
          top: y,
          width: speck.size,
          height: speck.round ? speck.size : speck.size * 0.55,
          borderRadius: speck.round ? speck.size / 2 : 2,
          backgroundColor: speck.color,
        },
        style,
      ]}
    />
  );
}

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const between = (low: number, high: number) => low + Math.random() * (high - low);

// ---------------------------------------------------------------- eaten, bite by bite

const EAT_MS = 1500;
const BITES = [0.07, 0.23, 0.39]; // matches the three crunches in the munch sound
const PRAISE = ['Yum!', 'Nom nom!', 'Delicious!', 'Nothing wasted!'];

interface MomentProps {
  sprite: Sprite;
  from: Rect;
  onDone: () => void;
}

function Eat({ sprite, from, onDone }: MomentProps) {
  const progress = useProgress(EAT_MS, onDone);
  const { size, left, top } = spriteBox(from);
  const praise = useMemo(() => pick(PRAISE), []);
  const crumbs = useMemo<Speck[]>(() => {
    const theme = compartmentTheme[sprite.compartment];
    const palette = [theme.accent, theme.ink, '#E8C48A', '#F7E3B5'];
    return BITES.flatMap((startAt) =>
      Array.from({ length: 9 }, () => ({
        startAt,
        life: between(0.28, 0.42),
        vx: between(-95, 95),
        vy: between(-105, -25),
        gravity: between(130, 210),
        spin: between(-300, 300),
        size: between(4, 9),
        color: pick(palette),
        round: Math.random() > 0.4,
      }))
    );
  }, [sprite.compartment]);

  const foodStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      transform: [
        {
          translateY: interpolate(p, [0, 0.05, 0.1], [0, -14, -10], CLAMP),
        },
        {
          rotate: `${interpolate(
            p,
            [0.05, 0.08, 0.2, 0.24, 0.36, 0.4],
            [0, -13, -6, 14, 8, -20],
            CLAMP
          )}deg`,
        },
        {
          scale: interpolate(
            p,
            [0, 0.06, 0.08, 0.22, 0.24, 0.38, 0.42],
            [1, 1.18, 0.82, 0.86, 0.5, 0.54, 0],
            CLAMP
          ),
        },
      ],
    };
  });
  const praiseStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0.44, 0.48, 0.82, 1], [0, 1, 1, 0], CLAMP),
      transform: [
        { translateY: interpolate(p, [0.44, 0.56, 1], [16, -8, -46], CLAMP) },
        { scale: interpolate(p, [0.44, 0.52, 0.6], [0.4, 1.18, 1], CLAMP) },
        { rotate: '-5deg' },
      ],
    };
  });

  return (
    <>
      <Animated.View style={[styles.absolute, { left, top }, foodStyle]}>
        <FoodSprite sprite={sprite} size={size} />
      </Animated.View>
      {crumbs.map((speck, index) => (
        <Particle
          key={index}
          speck={speck}
          progress={progress}
          x={left + size / 2}
          y={top + size / 2}
        />
      ))}
      <Animated.View
        style={[
          styles.praise,
          { left: left + size / 2 - 110, top: top + size * 0.25 },
          praiseStyle,
        ]}
      >
        <Text style={[typography.titleMd, styles.praiseText]}>{praise}</Text>
      </Animated.View>
    </>
  );
}

// ---------------------------------------------------------------- into the bin

const TOSS_MS = 1500;
const LANDS_AT = 0.48; // the clang in the toss sound
const BIN_SIZE = 96;

function Toss({ sprite, from, onDone }: MomentProps) {
  const progress = useProgress(TOSS_MS, onDone);
  const { width, height } = useWindowDimensions();
  const { size, left, top } = spriteBox(from);

  const binX = Math.min(
    width - BIN_SIZE - 20,
    Math.max(20, left + (left < width / 2 ? 150 : -170))
  );
  const binTop = height - BIN_SIZE - 12;
  const dx = binX + BIN_SIZE / 2 - (left + size / 2);
  const dy = binTop + 18 - (top + size / 2);

  const foodStyle = useAnimatedStyle(() => {
    const t = Math.min(1, progress.value / LANDS_AT);
    const lift = -Math.max(90, 200 - dy * 0.2) * 4 * t * (1 - t);
    return {
      opacity: progress.value < LANDS_AT ? 1 : 0,
      transform: [
        { translateX: dx * t },
        { translateY: dy * t * t + lift },
        { rotate: `${t * (dx < 0 ? -520 : 520)}deg` },
        { scale: interpolate(t, [0, 0.12, 1], [1, 1.15, 0.5], CLAMP) },
      ],
    };
  });
  const binStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      transform: [
        {
          translateY: interpolate(p, [0, 0.16, 0.22, 0.84, 1], [150, -12, 0, 0, 150], CLAMP),
        },
        { rotate: `${interpolate(p, [0.5, 0.55, 0.61, 0.67, 0.73], [0, -9, 8, -4, 0], CLAMP)}deg` },
        {
          scaleY: interpolate(p, [LANDS_AT, 0.52, 0.58, 0.64], [1, 0.8, 1.1, 1], CLAMP),
        },
      ],
    };
  });

  return (
    <>
      <Animated.View style={[styles.absolute, { left, top }, foodStyle]}>
        <FoodSprite sprite={sprite} size={size} />
      </Animated.View>
      <Animated.View style={[styles.absolute, styles.bin, { left: binX, top: binTop }, binStyle]}>
        <Text style={styles.binGlyph}>🗑️</Text>
      </Animated.View>
    </>
  );
}

// ---------------------------------------------------------------- delivered to a shelf

function Fly({ sprite, from, to, onDone }: MomentProps & { to: Rect }) {
  const land = () => {
    playSound('land');
    onDone();
  };
  const progress = useProgress(FLY_MS, land);
  const start = spriteBox(from);
  const end = spriteBox(to);
  const dx = end.left + end.size / 2 - (start.left + start.size / 2);
  const dy = end.top + end.size / 2 - (start.top + start.size / 2);

  const sparkles = useMemo<Speck[]>(
    () =>
      Array.from({ length: 14 }, (_, index) => ({
        startAt: index * 0.05,
        life: 0.3,
        vx: between(-24, 24),
        vy: between(-24, 24),
        gravity: 20,
        spin: 180,
        size: between(4, 8),
        color: pick(['#FFFFFF', '#F6E5C0', compartmentTheme[sprite.compartment].accent]),
        round: true,
      })),
    [sprite.compartment]
  );

  const style = useAnimatedStyle(() => {
    const t = progress.value * progress.value * (3 - 2 * progress.value);
    return {
      transform: [
        { translateX: dx * t },
        { translateY: dy * t - 130 * 4 * t * (1 - t) },
        { rotate: `${-360 * t}deg` },
        { scale: interpolate(t, [0, 0.3, 1], [1, 1.25, end.size / start.size], CLAMP) },
      ],
    };
  });

  return (
    <>
      {sparkles.map((speck, index) => {
        const t = index / sparkles.length;
        return (
          <Particle
            key={index}
            speck={speck}
            progress={progress}
            x={start.left + start.size / 2 + dx * t}
            y={start.top + start.size / 2 + dy * t - 130 * 4 * t * (1 - t)}
          />
        );
      })}
      <Animated.View style={[styles.absolute, { left: start.left, top: start.top }, style]}>
        <FoodSprite sprite={sprite} size={start.size} />
      </Animated.View>
    </>
  );
}

// ---------------------------------------------------------------- all clear

const CONFETTI_MS = 2600;
const CONFETTI_COLORS = [
  compartmentTheme.freezer.accent,
  compartmentTheme.packed.accent,
  compartmentTheme.veggies.accent,
  '#F2C14E',
  '#E4572E',
  colors.white,
];

function Confetti({ onDone }: { onDone: () => void }) {
  const progress = useProgress(CONFETTI_MS, onDone);
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: 80 }, (_, index) => {
        const fromLeft = index % 2 === 0;
        return {
          x: fromLeft ? -10 : width + 10,
          speck: {
            startAt: between(0, 0.12),
            life: between(0.65, 0.88),
            vx: (fromLeft ? 1 : -1) * between(width * 0.08, width * 0.75),
            vy: -between(height * 0.7, height * 1.45),
            gravity: height * 1.5,
            spin: between(-1100, 1100),
            size: between(8, 16),
            color: pick(CONFETTI_COLORS),
            round: Math.random() > 0.75,
          },
        };
      }),
    [height, width]
  );
  const bannerStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0.05, 0.1, 0.78, 0.9], [0, 1, 1, 0], CLAMP),
      transform: [
        { translateY: interpolate(p, [0.78, 0.9], [0, -30], CLAMP) },
        { scale: interpolate(p, [0.05, 0.13, 0.18], [0.5, 1.1, 1], CLAMP) },
      ],
    };
  });

  return (
    <>
      {pieces.map(({ speck, x }, index) => (
        <Particle key={index} speck={speck} progress={progress} x={x} y={height * 0.8} />
      ))}
      <Animated.View style={[styles.banner, { top: height * 0.36 }, bannerStyle]}>
        <View style={styles.bannerCard}>
          <Text style={[typography.titleLg, styles.bannerTitle]}>All clear</Text>
          <Text style={[typography.body, styles.bannerText]}>
            Everything left in your fridge is fresh.
          </Text>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    zIndex: 1000,
  },
  absolute: {
    position: 'absolute',
  },
  praise: {
    position: 'absolute',
    width: 220,
    alignItems: 'center',
  },
  praiseText: {
    color: colors.white,
    backgroundColor: colors.brand.forest,
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  bin: {
    width: BIN_SIZE,
    height: BIN_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    transformOrigin: 'bottom center',
  },
  binGlyph: {
    fontSize: 78,
    lineHeight: 92,
  },
  banner: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bannerCard: {
    paddingHorizontal: 34,
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDFCF8',
    boxShadow: '0 18px 44px rgba(30, 50, 40, 0.28)',
  },
  bannerTitle: {
    color: colors.ink.title,
  },
  bannerText: {
    color: colors.ink.helper,
  },
});
