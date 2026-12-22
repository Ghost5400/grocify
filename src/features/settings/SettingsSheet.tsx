// src/features/settings/SettingsSheet.tsx
// Bottom sheet for the default reminder lead time (FR-R6) and this month's tally (FR-I7).

import React from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SoundToggle } from '@/components/SoundToggle';
import { TextButton } from '@/components/TextButton';
import { getMonthTally } from '@/domain/insights';
import { ReminderChipGroup } from '@/features/add-item/ReminderChipGroup';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, elevation, layout, radius, spacing, typography } from '@/theme/tokens';

export interface SettingsSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function SettingsSheet({ visible, onClose }: SettingsSheetProps) {
  const defaultReminderDays = useFridgeStore((state) => state.settings.defaultReminderDays);
  const setDefaultReminderDays = useFridgeStore((state) => state.setDefaultReminderDays);
  const history = useFridgeStore((state) => state.history);
  const { used, wasted } = getMonthTally(history);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} testID="settings-backdrop">
        <Pressable
          style={[styles.sheet, elevation.elev2]}
          onPress={(e) => e.stopPropagation()}
          testID="settings-sheet"
        >
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <Text style={[typography.titleMd, styles.title]}>Your fridge</Text>
            {Platform.OS === 'web' && <SoundToggle />}
          </View>

          <View style={styles.card}>
            <Text style={[typography.label, styles.label]}>This month</Text>
            <Text style={[typography.body, styles.body]} testID="settings-tally">
              {used + wasted === 0
                ? 'Mark items as used up to see how much you save from the bin.'
                : `${used} used up · ${wasted} went to waste`}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={[typography.label, styles.label]}>Default for new items</Text>
            <ReminderChipGroup
              selectedDays={defaultReminderDays}
              onSelect={setDefaultReminderDays}
            />
          </View>

          <TextButton label="Done" onPress={onClose} testID="settings-done" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    backgroundColor: '#FAF7F2',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.rim.shadow,
    alignSelf: 'center',
  },
  titleRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.ink.title,
  },
  card: {
    backgroundColor: colors.field.bg,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  label: {
    color: colors.ink.label,
  },
  body: {
    color: colors.ink.helper,
  },
});
