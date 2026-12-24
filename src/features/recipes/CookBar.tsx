// src/features/recipes/CookBar.tsx
// The way in from the fridge: one dish worth cooking now, and how many more there are.

import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { ChevronRight } from 'lucide-react-native';
import { getFridgeFoods, getRecipeMatches } from '@/domain/recipes';
import { Item } from '@/domain/types';
import { playSound } from '@/effects/sound';
import { colors, elevation, radius, spacing, typography } from '@/theme/tokens';

export interface CookBarProps {
  items: Item[];
  onOpen: () => void;
}

export function CookBar({ items, onOpen }: CookBarProps) {
  const reduceMotion = useReducedMotion();
  const matches = useMemo(() => getRecipeMatches(getFridgeFoods(items)), [items]);
  const best = matches[0];
  if (!best) return null;

  const title = `Cook ${best.recipe.name}`;
  const others = matches.length - 1;
  const details =
    others === 0 ? 'From your fridge' : `or ${others} other ${others === 1 ? 'idea' : 'ideas'}`;

  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInUp.delay(820).springify().damping(13)}
    >
      <Pressable
        testID="cook-bar"
        onPress={() => {
          playSound('tap');
          onOpen();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${details}. See recipes`}
        style={[styles.bar, elevation.elev1]}
      >
        <Text style={styles.emoji}>{best.recipe.emoji}</Text>
        <View style={styles.text}>
          <Text style={[typography.label, styles.title]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[typography.caption, styles.details]} numberOfLines={1}>
            {details}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.brand.forest} strokeWidth={2} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 52,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.status.fresh.bg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emoji: {
    width: 24,
    fontSize: 20,
    lineHeight: 26,
    textAlign: 'center',
  },
  text: {
    flex: 1,
  },
  title: {
    color: colors.ink.title,
  },
  details: {
    color: colors.ink.label,
  },
});
