// src/features/recipes/RecipeList.tsx
// What to cook: food in a hurry first, then a pan of mixes, then the recipe book.

import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextButton } from '@/components/TextButton';
import { getFoodName } from '@/data/catalog';
import { getFridgeFoods, getMixes, getRecipeMatches, RecipeMatch } from '@/domain/recipes';
import { playSound } from '@/effects/sound';
import { webState } from '@/features/desktop/webState';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { FoodIcon } from './FoodIcon';
import { MixPan } from './MixPan';
import { RecipeCard } from './RecipeCard';

const PAGE = 6;

export interface RecipeListProps {
  initialFoodId?: string | null;
  onOpen: (recipeId: string) => void;
}

export function RecipeList({ initialFoodId = null, onOpen }: RecipeListProps) {
  const items = useFridgeStore((state) => state.items);
  const foods = useMemo(() => getFridgeFoods(items), [items]);
  const [chosenId, setChosenId] = useState(initialFoodId);

  // The chosen food may have been used up since
  const foodId = foods.some((food) => food.id === chosenId) ? chosenId : null;
  const chips = foods.filter((food) => food.isUrgent || food.id === initialFoodId);
  const matches = useMemo(() => getRecipeMatches(foods, foodId), [foods, foodId]);
  const mixes = useMemo(() => getMixes(foods, foodId), [foods, foodId]);
  const ready = matches.filter((match) => match.missing.length === 0);
  const almost = matches.filter((match) => match.missing.length > 0);

  if (matches.length === 0 && mixes.length === 0) {
    return (
      <View style={styles.empty} testID="recipes-empty">
        <Text style={styles.emptyEmoji}>🍳</Text>
        <Text style={[typography.titleMd, styles.title]}>Nothing to cook with yet</Text>
        <Text style={[typography.body, styles.helper, styles.centered]}>
          Add some food to your fridge and recipes for it will show up here.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {chips.length > 0 && (
        <View style={styles.section}>
          <Text style={[typography.body, styles.helper]}>
            {foods.some((food) => food.isUrgent)
              ? 'These need eating soon. Pick one, or see everything.'
              : 'Pick a food, or see everything.'}
          </Text>
          <View style={styles.chips}>
            <Chip label="Everything" isOn={!foodId} onPress={() => setChosenId(null)} />
            {chips.map((food, index) => (
              <Chip
                key={food.id}
                testID={`recipe-food-${food.id}`}
                foodId={food.id}
                label={getFoodName(food.id)}
                note={food.isUrgent ? formatDays(food.daysLeft) : undefined}
                isOn={food.id === foodId}
                step={index + 1}
                onPress={() => setChosenId(food.id)}
              />
            ))}
          </View>
        </View>
      )}

      {mixes.length > 0 && <MixPan key={foodId ?? 'all'} groups={mixes} onOpen={onOpen} />}

      <Section key={`ready-${foodId}`} title="Ready to cook" matches={ready} onOpen={onOpen} />
      <Section key={`almost-${foodId}`} title="Almost there" matches={almost} onOpen={onOpen} />
    </View>
  );
}

function formatDays(days: number): string {
  return days === 0 ? 'today' : days === 1 ? '1 day' : `${days} days`;
}

interface SectionProps {
  title: string;
  matches: RecipeMatch[];
  onOpen: (recipeId: string) => void;
}

function Section({ title, matches, onOpen }: SectionProps) {
  const [shown, setShown] = useState(PAGE);
  if (matches.length === 0) return null;
  const rest = matches.length - shown;
  return (
    <View style={styles.section}>
      <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
        {title}
      </Text>
      {matches.slice(0, shown).map((match, index) => (
        <RecipeCard
          key={match.recipe.id}
          match={match}
          index={index % PAGE}
          onPress={onOpen}
        />
      ))}
      {rest > 0 && (
        <TextButton
          label={`Show ${Math.min(rest, PAGE)} more of ${rest}`}
          textStyle={typography.label}
          onPress={() => setShown(shown + PAGE)}
        />
      )}
    </View>
  );
}

interface ChipProps {
  label: string;
  note?: string;
  foodId?: string;
  isOn: boolean;
  step?: number;
  onPress: () => void;
  testID?: string;
}

function Chip({ label, note, foodId, isOn, step = 0, onPress, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      onPress={() => {
        playSound('note', step);
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: isOn }}
      accessibilityLabel={note ? `${label}, ${note} left` : label}
      style={webState(({ hovered, focused }) => [
        styles.chip,
        (hovered || focused) && styles.chipActive,
        isOn && styles.chipOn,
      ])}
    >
      {foodId && <FoodIcon foodId={foodId} size={24} />}
      <Text style={[typography.label, isOn ? styles.chipTextOn : styles.title]}>{label}</Text>
      {note && (
        <Text style={[typography.caption, isOn ? styles.chipTextOn : styles.chipNote]}>{note}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.xxl,
  },
  section: {
    gap: spacing.md,
  },
  title: {
    color: colors.ink.title,
  },
  helper: {
    color: colors.ink.helper,
  },
  centered: {
    textAlign: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.field.border,
    backgroundColor: colors.field.bg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipActive: {
    borderColor: colors.brand.forest,
  },
  chipOn: {
    borderColor: colors.brand.forest,
    backgroundColor: colors.brand.forest,
  },
  chipNote: {
    color: colors.status.expiringSoon.fg,
  },
  chipTextOn: {
    color: colors.white,
  },
  empty: {
    paddingVertical: spacing.huge,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyEmoji: {
    fontSize: 56,
    lineHeight: 68,
  },
});
