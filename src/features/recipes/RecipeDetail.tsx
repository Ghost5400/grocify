// src/features/recipes/RecipeDetail.tsx
// One recipe: what the fridge already covers, what to get, and steps to tick off.

import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { getFoodName } from '@/data/catalog';
import { getFridgeFoods, matchRecipe } from '@/domain/recipes';
import { Recipe } from '@/domain/types';
import { FLOAT } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { webState } from '@/features/desktop/webState';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { FoodIcon } from './FoodIcon';

export function RecipeDetail({ recipe }: { recipe: Recipe }) {
  const reduceMotion = useReducedMotion();
  const items = useFridgeStore((state) => state.items);
  const { have, missing, rescues } = useMemo(
    () => matchRecipe(recipe, getFridgeFoods(items)),
    [recipe, items]
  );
  const [done, setDone] = useState<number[]>([]);
  const isFinished = done.length === recipe.steps.length;

  const amounts: Record<string, string> = { ...recipe.uses, ...recipe.extras };
  const optional = Object.keys(recipe.extras ?? {}).filter((id) => !have.includes(id));

  const toggle = (step: number) => {
    const next = done.includes(step) ? done.filter((index) => index !== step) : [...done, step];
    setDone(next);
    if (next.length === recipe.steps.length) playSound('fanfare');
    else playSound('tick', next.length);
  };

  return (
    <View style={styles.detail} testID="recipe-detail">
      <View style={styles.hero}>
        <View style={styles.plate}>
          <Animated.Text style={[styles.emoji, !reduceMotion && FLOAT]}>
            {recipe.emoji}
          </Animated.Text>
        </View>
        <Text style={[typography.body, styles.helper]}>
          {recipe.minutes} min · {recipe.style} · Serves 2
        </Text>
      </View>

      {have.length > 0 && (
        <View style={styles.section}>
          <Heading>From your fridge</Heading>
          {have.map((id) => (
            <Ingredient
              key={id}
              foodId={id}
              amount={amounts[id]}
              note={rescues.includes(id) ? 'Use soon' : undefined}
            />
          ))}
        </View>
      )}

      {missing.length > 0 && (
        <View style={styles.section}>
          <Heading>You still need</Heading>
          {missing.map((id) => (
            <Ingredient key={id} foodId={id} amount={amounts[id]} isMissing />
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Heading>From the cupboard</Heading>
        <Text style={[typography.body, styles.helper]}>{recipe.basics.join(', ')}.</Text>
        {optional.length > 0 && (
          <Text style={[typography.body, styles.helper]}>
            Nice to add:{' '}
            {optional.map((id) => `${getFoodName(id).toLowerCase()} (${amounts[id]})`).join(', ')}.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Heading>Steps</Heading>
        {recipe.steps.map((step, index) => {
          const isDone = done.includes(index);
          return (
            <Pressable
              key={step}
              testID={`recipe-step-${index}`}
              onPress={() => toggle(index)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={`Step ${index + 1}. ${step}`}
              style={webState(({ hovered, focused }) => [
                styles.step,
                (hovered || focused) && styles.stepActive,
              ])}
            >
              <View style={[styles.number, isDone && styles.numberDone]}>
                {isDone ? (
                  <Check size={16} color={colors.white} strokeWidth={3} />
                ) : (
                  <Text style={[typography.label, styles.title]}>{index + 1}</Text>
                )}
              </View>
              <Text style={[typography.body, styles.stepText, isDone && styles.stepDone]}>
                {step}
              </Text>
            </Pressable>
          );
        })}
        {isFinished && (
          <Animated.View
            entering={reduceMotion ? undefined : ZoomIn.springify().damping(11)}
            style={styles.finished}
            testID="recipe-finished"
          >
            <Text style={[typography.bodyLg, styles.finishedTitle]}>Dinner is served 🎉</Text>
            <Text style={[typography.body, styles.finishedText]}>
              Mark what you finished as used up, so your fridge stays right.
            </Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
      {children}
    </Text>
  );
}

interface IngredientProps {
  foodId: string;
  amount?: string;
  note?: string;
  isMissing?: boolean;
}

function Ingredient({ foodId, amount, note, isMissing = false }: IngredientProps) {
  return (
    <View style={styles.ingredient}>
      <View style={isMissing && styles.faded}>
        <FoodIcon foodId={foodId} size={34} />
      </View>
      <View style={styles.ingredientText}>
        <Text style={[typography.bodyLg, styles.title]}>{getFoodName(foodId)}</Text>
        <Text style={[typography.caption, styles.helper]}>{amount}</Text>
      </View>
      {note && (
        <View style={styles.note}>
          <Text style={[typography.caption, styles.noteText]}>{note}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  detail: {
    gap: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
  },
  plate: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 9,
    borderColor: colors.white,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 18px rgba(40, 50, 40, 0.16)',
  },
  emoji: {
    fontSize: 60,
    lineHeight: 74,
  },
  section: {
    gap: spacing.sm,
  },
  title: {
    color: colors.ink.title,
  },
  helper: {
    color: colors.ink.helper,
  },
  ingredient: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  ingredientText: {
    flex: 1,
  },
  faded: {
    opacity: 0.45,
  },
  note: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.status.expiringSoon.bg,
  },
  noteText: {
    color: colors.status.expiringSoon.fg,
  },
  step: {
    minHeight: 48,
    marginHorizontal: -8,
    padding: 8,
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepActive: {
    backgroundColor: 'rgba(18, 58, 40, 0.06)',
  },
  number: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DDE7D3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberDone: {
    backgroundColor: colors.brand.forest,
  },
  stepText: {
    flex: 1,
    paddingTop: 3,
    color: colors.ink.title,
  },
  stepDone: {
    color: colors.placeholder,
    textDecorationLine: 'line-through',
  },
  finished: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.status.fresh.bg,
    gap: 2,
  },
  finishedTitle: {
    color: colors.ink.title,
  },
  finishedText: {
    color: colors.ink.helper,
  },
});
