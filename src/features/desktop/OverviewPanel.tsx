// src/features/desktop/OverviewPanel.tsx
// The door at rest: what to use first, what to clear out, and this month's tally.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ItemImage } from '@/components/ItemImage';
import { PrimaryButton } from '@/components/PrimaryButton';
import { getAttention, getMonthTally, sortItems } from '@/domain/insights';
import { getStatusLabel } from '@/domain/status';
import { Item } from '@/domain/types';
import { ReminderChipGroup } from '@/features/add-item/ReminderChipGroup';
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
}

export function OverviewPanel({
  pinTray,
  onSelect,
  onUsedUp,
  onRemove,
  onAdd,
}: OverviewPanelProps) {
  const items = useFridgeStore((state) => state.items);
  const history = useFridgeStore((state) => state.history);
  const defaultReminderDays = useFridgeStore((state) => state.settings.defaultReminderDays);
  const setDefaultReminderDays = useFridgeStore((state) => state.setDefaultReminderDays);

  const { useFirst, expired } = getAttention(items);
  const { used, wasted } = getMonthTally(history);
  const next = sortItems(items, 'expiry')[0];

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
            {useFirst.map((item) => (
              <Row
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

        {expired.length > 0 && (
          <View style={styles.section}>
            <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
              Past their date
            </Text>
            {expired.map((item) => (
              <Row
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
  item: Item;
  action: string;
  onAction: (item: Item) => void;
  onSelect: (item: Item) => void;
}

function Row({ item, action, onAction, onSelect }: RowProps) {
  return (
    <View style={styles.row}>
      <Pressable
        testID={`overview-item-${item.id}`}
        onPress={() => onSelect(item)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.name}`}
        style={webState(({ hovered, focused }) => [
          styles.rowMain,
          (hovered || focused) && styles.rowActive,
        ])}
      >
        <ItemImage
          name={item.name}
          compartment={item.compartment}
          catalogId={item.catalogId ?? undefined}
          size={44}
        />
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
    </View>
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
