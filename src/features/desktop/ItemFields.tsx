// src/features/desktop/ItemFields.tsx
// Quantity, expiry, and reminder controls shared by the add and edit panels.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ExpiryField } from '@/components/ExpiryField';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ExpiryPlan, getExpiryError } from '@/domain/shelfLife';
import { ReminderChipGroup } from '@/features/add-item/ReminderChipGroup';
import { colors, spacing, typography } from '@/theme/tokens';

export interface ItemFieldValues {
  quantity: number;
  expiryDate: string;
  reminderDays: number;
}

export function isComplete(values: ItemFieldValues, plan: ExpiryPlan): boolean {
  return Boolean(values.expiryDate) && !getExpiryError(values.expiryDate, plan.latestDate);
}

export interface ItemFieldsProps {
  foodName: string;
  values: ItemFieldValues;
  onChange: (values: ItemFieldValues) => void;
  plan: ExpiryPlan;
}

export function ItemFields({ foodName, values, onChange, plan }: ItemFieldsProps) {
  return (
    <View style={styles.fields}>
      <View>
        <Text style={[typography.label, styles.label]}>Quantity</Text>
        <QuantityStepper
          value={values.quantity}
          onChange={(quantity) => onChange({ ...values, quantity })}
        />
      </View>
      <ExpiryField
        foodName={foodName}
        value={values.expiryDate}
        onChange={(expiryDate) => onChange({ ...values, expiryDate })}
        plan={plan}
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
