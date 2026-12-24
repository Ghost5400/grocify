// src/features/recipes/MixPan.tsx
// A frying pan that deals out dishes: every toss is another combination of the food
// that is in the fridge right now.

import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { ChevronRight, Shuffle } from 'lucide-react-native';
import { buildMix, countMixes, MixGroup, shuffleMix } from '@/domain/recipes';
import { Recipe } from '@/domain/types';
import { playSound } from '@/effects/sound';
import { webState } from '@/features/desktop/webState';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { FoodIcon } from './FoodIcon';

const FOOD_SIZE = 64;

export interface MixPanProps {
  groups: MixGroup[];
  onOpen: (recipeId: string) => void;
}

export function MixPan({ groups, onOpen }: MixPanProps) {
  const first = groups[0];
  const [mix, setMix] = useState<Recipe | null>(() =>
    first ? buildMix(first.template, first.picks[0]!) : null
  );
  const [tosses, setTosses] = useState(0);
  if (!mix) return null;

  const count = countMixes(groups);
  const foods = Object.keys(mix.uses);

  const handleShuffle = () => {
    playSound('whoosh');
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    setMix(shuffleMix(groups, mix.id) ?? mix);
    setTosses(tosses + 1);
  };

  return (
    <View style={styles.card} testID="mix-pan">
      <Text style={[typography.caption, styles.count]} testID="mix-count">
        {count === 1 ? '1 mix' : `${count} mixes`} from what you have right now
      </Text>

      <Pressable
        testID="mix-open"
        onPress={() => {
          playSound('tap');
          onOpen(mix.id);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${mix.name}, ${mix.minutes} minutes. See the recipe`}
        style={webState(({ hovered, focused }) => [
          styles.open,
          (hovered || focused) && styles.openActive,
        ])}
      >
        <Pan toss={tosses}>
          {foods.map((foodId, index) => (
            <TossedFood key={`${mix.id}-${foodId}`} index={index} total={foods.length}>
              <FoodIcon foodId={foodId} size={FOOD_SIZE} />
            </TossedFood>
          ))}
        </Pan>
        <View style={styles.titleRow}>
          <Text
            style={[typography.bodyLg, styles.title]}
            numberOfLines={2}
            accessibilityLiveRegion="polite"
          >
            {mix.name}
          </Text>
          <ChevronRight size={20} color={colors.ink.title} strokeWidth={2.2} />
        </View>
      </Pressable>

      {count > 1 && (
        <Pressable
          testID="mix-shuffle"
          onPress={handleShuffle}
          accessibilityRole="button"
          accessibilityLabel="Toss the pan for another mix"
          style={webState(({ hovered, focused, pressed }) => [
            styles.shuffle,
            (hovered || focused) && styles.shuffleActive,
            pressed && styles.shufflePressed,
          ])}
        >
          <Shuffle size={18} color={colors.white} strokeWidth={2.4} />
          <Text style={[typography.label, styles.shuffleText]}>Toss again</Text>
        </Pressable>
      )}
    </View>
  );
}

function Pan({ toss, children }: { toss: number; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (toss === 0 || reduceMotion) return;
    tilt.value = withSequence(
      withTiming(-9, { duration: 110 }),
      withSpring(0, { damping: 7, stiffness: 160 })
    );
  }, [toss, tilt, reduceMotion]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));

  return (
    <View style={styles.stove}>
      <Animated.View style={[styles.pan, style]}>
        <View style={styles.handle} />
        <View style={styles.rim}>
          <View style={styles.base} />
        </View>
      </Animated.View>
      <View style={styles.foods}>{children}</View>
    </View>
  );
}

/** Drops into the pan from above, one after the other, with a tumble. */
function TossedFood({
  index,
  total,
  children,
}: {
  index: number;
  total: number;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const height = useSharedValue(reduceMotion ? 0 : 1);
  useEffect(() => {
    height.value = withDelay(60 + index * 80, withSpring(0, { damping: 9, stiffness: 130 }));
  }, [height, index]);
  const middle = (total - 1) / 2;
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, (1 - height.value) * 3),
    transform: [
      { translateY: -88 * height.value + Math.abs(index - middle) * -3 },
      { rotate: `${(index - middle) * 12 + height.value * 200}deg` },
    ],
  }));
  return <Animated.View style={[styles.food, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.status.expiringSoon.bg,
    alignItems: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  count: {
    color: '#6F4A0E',
  },
  open: {
    width: '100%',
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  openActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  stove: {
    width: 250,
    height: 136,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  pan: {
    position: 'absolute',
    bottom: 0,
    width: 196,
    height: 104,
  },
  handle: {
    position: 'absolute',
    right: -50,
    top: 43,
    width: 64,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#6B4A33',
  },
  rim: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    padding: 7,
    backgroundColor: '#5E5C57',
    boxShadow: '0 6px 10px rgba(80, 50, 10, 0.25)',
  },
  base: {
    flex: 1,
    borderRadius: '50%',
    backgroundColor: colors.foot,
  },
  foods: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
  },
  food: {
    marginHorizontal: -8,
  },
  titleRow: {
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  title: {
    flexShrink: 1,
    textAlign: 'center',
    color: colors.ink.title,
    fontFamily: typography.titleMd.fontFamily,
  },
  shuffle: {
    minHeight: 44,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    backgroundColor: colors.brand.forest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shuffleActive: {
    backgroundColor: '#3B6344',
  },
  shufflePressed: {
    transform: [{ scale: 0.95 }],
  },
  shuffleText: {
    color: colors.white,
  },
});
