// src/features/recipes/RecipeCard.tsx
// One dish in a list: what it is, how long it takes, and what it saves from the bin.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { Check, Clock, ShoppingBasket } from 'lucide-react-native';
import { getFoodName } from '@/data/catalog';
import { RecipeMatch } from '@/domain/recipes';
import { playSound } from '@/effects/sound';
import { webState } from '@/features/desktop/webState';
import { colors, elevation, radius, spacing, typography } from '@/theme/tokens';
import { joinWords } from '@/utils/words';

export interface RecipeCardProps {
  match: RecipeMatch;
  index?: number;
  onPress: (recipeId: string) => void;
}

export function RecipeCard({ match, index = 0, onPress }: RecipeCardProps) {
  const reduceMotion = useReducedMotion();
  const { recipe, missing, rescues } = match;
  const isReady = missing.length === 0;
  const missingNames = joinWords(missing.map((id) => getFoodName(id).toLowerCase()));
  const rescueNames = joinWords(rescues.map((id) => getFoodName(id).toLowerCase()));

  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInDown.delay(80 + index * 50).duration(240)}
    >
      <Pressable
        testID={`recipe-${recipe.id}`}
        onPress={() => {
          playSound('note', index);
          onPress(recipe.id);
        }}
        accessibilityRole="button"
        accessibilityLabel={[
          recipe.name,
          `${recipe.minutes} minutes`,
          rescueNames && `Uses up ${rescueNames}`,
          isReady ? 'You have the main ingredients' : `Needs ${missingNames}`,
        ]
          .filter(Boolean)
          .join('. ')}
        style={webState(({ hovered, focused, pressed }) => [
          styles.card,
          elevation.elev1,
          (hovered || focused) && styles.cardActive,
          pressed && styles.cardPressed,
        ])}
      >
        <View style={styles.plate}>
          <Text style={styles.emoji}>{recipe.emoji}</Text>
        </View>
        <View style={styles.text}>
          <Text style={[typography.bodyLg, styles.name]} numberOfLines={2}>
            {recipe.name}
          </Text>
          {rescueNames !== '' && (
            <Text style={[typography.caption, styles.rescue]} numberOfLines={1}>
              Uses up {rescueNames}
            </Text>
          )}
          <View style={styles.meta}>
            <View style={styles.fact}>
              <Clock size={13} color={colors.ink.helper} strokeWidth={2.2} />
              <Text style={[typography.caption, styles.helper]}>{recipe.minutes} min</Text>
            </View>
            <View style={[styles.fact, styles.factWide]}>
              {isReady ? (
                <Check size={14} color={colors.status.fresh.fg} strokeWidth={2.6} />
              ) : (
                <ShoppingBasket size={13} color={colors.ink.helper} strokeWidth={2.2} />
              )}
              <Text
                style={[typography.caption, isReady ? styles.ready : styles.helper]}
                numberOfLines={1}
              >
                {isReady ? 'Ready to cook' : `Needs ${missingNames}`}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 84,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardActive: {
    boxShadow: `0 0 0 2px ${colors.brand.forest}`,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
  },
  plate: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: '#F3EDE0',
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 27,
    lineHeight: 34,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: colors.ink.title,
    lineHeight: 21,
  },
  rescue: {
    color: colors.status.expiringSoon.fg,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  factWide: {
    flexShrink: 1,
  },
  helper: {
    flexShrink: 1,
    color: colors.ink.helper,
  },
  ready: {
    color: colors.status.fresh.fg,
  },
});
