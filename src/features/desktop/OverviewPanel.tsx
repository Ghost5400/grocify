// src/features/desktop/OverviewPanel.tsx
// The door at rest: what to use first, what to clear out, and this month's tally.

import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInRight,
  FadeOutLeft,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { ItemImage } from '@/components/ItemImage';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TextButton } from '@/components/TextButton';
import { getAttention, getMonthTally, sortItems } from '@/domain/insights';
import { getFridgeFoods, getRecipeMatches } from '@/domain/recipes';
import { getStatus, getStatusLabel } from '@/domain/status';
import { Item } from '@/domain/types';
import { ReminderChipGroup } from '@/features/add-item/ReminderChipGroup';
import { RecipeCard } from '@/features/recipes/RecipeCard';
import { BrushUnderline } from '@/effects/Brush';
import { SHIVER, SLUMP } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { webState } from './webState';

export interface OverviewPanelProps {
  /** Keep the tray in view; on short windows it scrolls so the food lists get the room. */
  pinTray: boolean;
  onSelect: (item: Item) => void;
  onUsedUp: (item: Item) => void;
  onRemove: (item: Item) => void;
  onAdd: () => void;
  /** Opens one recipe, or the whole list. */
  onCook: (recipeId: string | null) => void;
}

export function OverviewPanel({
  pinTray,
  onSelect,
  onUsedUp,
  onRemove,
  onAdd,
  onCook,
}: OverviewPanelProps) {
  const items = useFridgeStore((state) => state.items);
  const history = useFridgeStore((state) => state.history);
  const defaultReminderDays = useFridgeStore((state) => state.settings.defaultReminderDays);
  const setDefaultReminderDays = useFridgeStore((state) => state.setDefaultReminderDays);

  const { useFirst, expired } = getAttention(items);
  const { used, wasted } = getMonthTally(history);
  const next = sortItems(items, 'expiry')[0];
  const recipes = useMemo(() => getRecipeMatches(getFridgeFoods(items)), [items]);

  // The door tray: settled facts and preferences sit at the bottom
  const tray = (
    <View style={[styles.tray, !pinTray && styles.trayInline]}>
      <Text style={[typography.body, styles.body]} testID="desktop-tally">
        {used + wasted === 0
          ? 'Mark items as used up to see how little you waste.'
          : `This month you used up ${used} and threw ${wasted === 0 ? 'nothing' : wasted} away.`}
      </Text>
      <View>
        <Text style={[typography.caption, styles.body]}>Default for new items</Text>
        <ReminderChipGroup selectedDays={defaultReminderDays} onSelect={setDefaultReminderDays} />
      </View>
    </View>
  );

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <View style={styles.section}>
            <Text style={[typography.titleLg, styles.title]}>Stock your fridge</Text>
            <Text style={[typography.body, styles.body]}>
              Add what you have at home. Grocify keeps track of the dates and tells you what to use
              first.
            </Text>
            <PrimaryButton label="Add your first item" onPress={onAdd} />
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={[typography.titleLg, styles.title]} accessibilityRole="header">
              {useFirst.length > 0 ? 'Use these first' : 'Nothing to rush'}
            </Text>
            <BrushUnderline
              key={useFirst.length > 0 ? 'rush' : 'calm'}
              color={useFirst.length > 0 ? '#E9A82A' : colors.brand.forest}
              width={190}
              delay={350}
            />
            {useFirst.map((item, index) => (
              <Row
                index={index}
                key={item.id}
                item={item}
                action="Used it up"
                onAction={onUsedUp}
                onSelect={onSelect}
              />
            ))}
            {useFirst.length === 0 && next && expired.length === 0 && (
              <Text style={[typography.body, styles.body]}>
                {next.name} is up next. {getStatusLabel(next.expiryDate)}.
              </Text>
            )}
          </View>
        )}

        {recipes.length > 0 && (
          <View style={styles.section}>
            <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
              {useFirst.length > 0 ? 'Cook them up' : 'What to cook'}
            </Text>
            {recipes.slice(0, 2).map((match, index) => (
              <RecipeCard key={match.recipe.id} match={match} index={index} onPress={onCook} />
            ))}
            <TextButton
              testID="overview-recipes"
              label={recipes.length > 2 ? `See all ${recipes.length} recipes` : 'Mix up something else'}
              textStyle={typography.label}
              color={colors.brand.forest}
              onPress={() => onCook(null)}
            />
          </View>
        )}

        {expired.length > 0 && (
          <View style={styles.section}>
            <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
              Past their date
            </Text>
            {expired.map((item, index) => (
              <Row
                index={useFirst.length + index}
                key={item.id}
                item={item}
                action="Remove"
                onAction={onRemove}
                onSelect={onSelect}
              />
            ))}
          </View>
        )}
        {!pinTray && tray}
      </ScrollView>

      {pinTray && tray}
    </View>
  );
}

interface RowProps {
  index: number;
  item: Item;
  action: string;
  onAction: (item: Item) => void;
  onSelect: (item: Item) => void;
}

function Row({ index, item, action, onAction, onSelect }: RowProps) {
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInRight.delay(200 + index * 70).duration(260)}
      exiting={reduceMotion ? undefined : FadeOutLeft.duration(220)}
      layout={reduceMotion ? undefined : LinearTransition.duration(260)}
      style={styles.row}
    >
      <Pressable
        testID={`overview-item-${item.id}`}
        onPress={() => {
          playSound('note', index);
          onSelect(item);
        }}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.name}`}
        style={webState(({ hovered, focused }) => [
          styles.rowMain,
          (hovered || focused) && styles.rowActive,
        ])}
      >
        <Animated.View style={!reduceMotion && (getStatus(item) === 'expired' ? SLUMP : SHIVER)}>
          <ItemImage
            name={item.name}
            compartment={item.compartment}
            catalogId={item.catalogId ?? undefined}
            size={44}
          />
        </Animated.View>
        <View style={styles.rowText}>
          <Text style={[typography.bodyLg, styles.title]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[typography.caption, styles.body]}>{getStatusLabel(item.expiryDate)}</Text>
        </View>
      </Pressable>
      <Pressable
        testID={`overview-action-${item.id}`}
        onPress={() => onAction(item)}
        accessibilityRole="button"
        accessibilityLabel={`${action}: ${item.name}`}
        style={webState(({ hovered, focused }) => [
          styles.action,
          (hovered || focused) && styles.actionActive,
        ])}
      >
        <Text style={[typography.label, styles.title]}>{action}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
  },
  content: {
    padding: spacing.xxl,
    gap: spacing.xxxl,
  },
  section: {
    gap: spacing.md,
  },
  title: {
    color: colors.ink.title,
  },
  body: {
    color: colors.ink.helper,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowMain: {
    flex: 1,
    minHeight: 60,
    marginLeft: -8,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowActive: {
    backgroundColor: 'rgba(18, 58, 40, 0.06)',
  },
  rowText: {
    flex: 1,
  },
  action: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.field.border,
    justifyContent: 'center',
  },
  actionActive: {
    backgroundColor: colors.field.bg,
    borderColor: colors.brand.forest,
  },
  tray: {
    margin: spacing.md,
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    boxShadow: 'inset 0 2px 0 #FFFFFF, 0 6px 14px rgba(20,40,60,0.10)',
  },
  trayInline: {
    margin: 0,
    marginHorizontal: -12,
  },
});
