// src/features/desktop/ItemFields.tsx
// Quantity, expiry, and reminder controls shared by the add and edit panels.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DateField } from '@/components/DateField';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ShelfLifeSuggestion } from '@/domain/insights';
import { ReminderChipGroup } from '@/features/add-item/ReminderChipGroup';
import { colors, spacing, typography } from '@/theme/tokens';
import { isDateInPast } from '@/utils/date';

export interface ItemFieldValues {
  quantity: number;
  expiryDate: string;
  reminderDays: number;
}

export function isComplete(values: ItemFieldValues): boolean {
  return Boolean(values.expiryDate) && !isDateInPast(values.expiryDate);
}

export interface ItemFieldsProps {
  values: ItemFieldValues;
  onChange: (values: ItemFieldValues) => void;
  suggestion?: ShelfLifeSuggestion | null;
}

export function ItemFields({ values, onChange, suggestion }: ItemFieldsProps) {
  const isPast = Boolean(values.expiryDate) && isDateInPast(values.expiryDate);
  return (
    <View style={styles.fields}>
      <View>
        <Text style={[typography.label, styles.label]}>Quantity</Text>
        <QuantityStepper
          value={values.quantity}
          onChange={(quantity) => onChange({ ...values, quantity })}
        />
      </View>
      <DateField
        value={values.expiryDate || undefined}
        onChange={(expiryDate) => onChange({ ...values, expiryDate })}
        error={isPast ? 'Pick today or a later date' : false}
        suggestedDays={suggestion?.days}
        suggestionLabel={suggestion?.label}
      />
      <ReminderChipGroup
        selectedDays={values.reminderDays}
        onSelect={(reminderDays) => onChange({ ...values, reminderDays })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: spacing.xl,
  },
  label: {
    color: colors.ink.label,
    marginBottom: spacing.sm,
  },
});
