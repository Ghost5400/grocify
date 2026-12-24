// src/components/ExpiryField.tsx
// The expiry date: the suggestion for this food first, a custom date as the option under it.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { Lock, Sparkles } from 'lucide-react-native';
import { ExpiryPlan, getExpiryError } from '@/domain/shelfLife';
import { playSound } from '@/effects/sound';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { formatDateLong, formatDateShort, isDateInPast } from '@/utils/date';
import { EXPIRY_HELPER } from '@/utils/reminderCopy';
import { DateField } from './DateField';

export interface ExpiryFieldProps {
  foodName: string;
  value: string; // YYYY-MM-DD, or empty
  onChange: (isoDate: string) => void;
  plan: ExpiryPlan;
}

export function ExpiryField({ foodName, value, onChange, plan }: ExpiryFieldProps) {
  const reduceMotion = useReducedMotion();
  const [pickedCustom, setPickedCustom] = useState(false);
  const { suggestion, latestDate } = plan;
  const isCustom = pickedCustom || (value !== '' && value !== suggestion?.date);
  const error = getExpiryError(value, latestDate) ?? false;
  const helper = latestDate
    ? `${foodName} won't keep past ${formatDateShort(latestDate)}, so pick that day or sooner.`
    : EXPIRY_HELPER;

  // Spoiled fresh food: no date is left to choose
  if (latestDate && isDateInPast(latestDate)) {
    return (
      <View style={styles.wrapper}>
        <Text style={[typography.label, styles.label]}>Expiry date</Text>
        <View style={styles.locked} testID="expiry-locked">
          <Lock size={20} color={colors.status.expired.fg} strokeWidth={2.2} />
          <View style={styles.text}>
            <Text style={[typography.bodyLg, styles.lockedText]}>{formatDateLong(value)}</Text>
            <Text style={[typography.caption, styles.lockedText]}>
              Past its date. Fresh food can’t be given a later one.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (!suggestion) {
    return (
      <DateField
        value={value || undefined}
        onChange={onChange}
        error={error}
        helperText={helper}
        latestDate={latestDate}
      />
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text style={[typography.label, styles.label]}>Expiry date</Text>
      <View style={styles.card} accessibilityRole="radiogroup">
        <Pressable
          testID="date-suggestion"
          onPress={() => {
            playSound('tick', 4);
            setPickedCustom(false);
            onChange(suggestion.date);
          }}
          accessibilityRole="radio"
          accessibilityState={{ checked: !isCustom && value !== '' }}
          accessibilityLabel={`Suggested: ${formatDateLong(suggestion.date)}. ${suggestion.note}`}
          style={[styles.option, !isCustom && value !== '' && styles.optionChosen]}
        >
          <Radio isOn={!isCustom && value !== ''} />
          <View style={styles.text}>
            <Text style={[typography.bodyLg, styles.date]}>{formatDateLong(suggestion.date)}</Text>
            <Text style={[typography.caption, styles.note]}>{suggestion.note}</Text>
          </View>
          <View style={styles.tag}>
            <Sparkles size={13} color={colors.status.fresh.fg} strokeWidth={2.4} />
            <Text style={[typography.caption, styles.tagText]}>Suggested</Text>
          </View>
        </Pressable>

        <Pressable
          testID="date-custom"
          onPress={() => {
            playSound('tick', 1);
            setPickedCustom(true);
          }}
          accessibilityRole="radio"
          accessibilityState={{ checked: isCustom }}
          accessibilityLabel="Custom date"
          style={[styles.subOption, isCustom && styles.optionChosen]}
        >
          <Radio isOn={isCustom} isSmall />
          <Text style={[typography.label, styles.date]}>Custom date</Text>
        </Pressable>

        {isCustom && (
          <Animated.View
            entering={reduceMotion ? undefined : FadeInUp.duration(200)}
            style={styles.custom}
          >
            <DateField
              value={value || undefined}
              onChange={onChange}
              label="Custom date"
              hideLabel
              error={error}
              helperText={helper}
              latestDate={latestDate}
              startOpen={pickedCustom}
            />
          </Animated.View>
        )}
      </View>
      {!isCustom && <Text style={[typography.caption, styles.helper]}>{EXPIRY_HELPER}</Text>}
    </View>
  );
}

function Radio({ isOn, isSmall = false }: { isOn: boolean; isSmall?: boolean }) {
  return (
    <View style={[styles.radio, isSmall && styles.radioSmall, isOn && styles.radioOn]}>
      {isOn && <View style={[styles.dot, isSmall && styles.dotSmall]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    color: colors.ink.label,
    marginBottom: spacing.xs,
  },
  card: {
    padding: 5,
    gap: 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.field.border,
    backgroundColor: colors.field.bg,
  },
  option: {
    minHeight: 58,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  subOption: {
    minHeight: 44,
    marginLeft: 26, // sits under the suggestion's text
    paddingHorizontal: spacing.md,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionChosen: {
    backgroundColor: colors.white,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#8DA08B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSmall: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  radioOn: {
    borderColor: colors.brand.forest,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.brand.forest,
  },
  dotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    flex: 1,
  },
  date: {
    color: colors.ink.title,
  },
  note: {
    color: colors.ink.helper,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.status.fresh.bg,
  },
  tagText: {
    color: colors.status.fresh.fg,
  },
  custom: {
    padding: spacing.sm,
  },
  helper: {
    marginTop: 6,
    textAlign: 'center',
    color: colors.ink.helper,
  },
  locked: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.status.expired.bg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  lockedText: {
    color: colors.status.expired.fg,
  },
});
