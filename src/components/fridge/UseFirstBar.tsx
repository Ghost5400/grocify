// src/components/fridge/UseFirstBar.tsx
// One-line answer to "what should I use first?", shown above the fridge when needed.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { AlertCircle, ChevronRight, Clock } from 'lucide-react-native';
import { Attention } from '@/domain/insights';
import { SHIVER } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { getStatusLabel } from '@/domain/status';
import { CompartmentId } from '@/domain/types';
import { colors, elevation, radius, spacing, typography } from '@/theme/tokens';

export interface UseFirstBarProps {
  attention: Attention;
  onOpen: (compartment: CompartmentId) => void;
}

export function UseFirstBar({ attention, onOpen }: UseFirstBarProps) {
  const reduceMotion = useReducedMotion();
  const { useFirst, expired } = attention;
  const next = useFirst[0];
  const target = next ?? expired[0];
  if (!target) return null;

  const theme = next ? colors.status.expiringSoon : colors.status.expired;
  const Icon = next ? Clock : AlertCircle;
  const title = next ? `Use ${target.name} first` : `${target.name} is past its date`;
  const others = next ? useFirst.length - 1 : expired.length - 1;
  const details = [
    getStatusLabel(target.expiryDate),
    others > 0 && `${others} more`,
    next && expired.length > 0 && `${expired.length} expired`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Animated.View
      key={target.id}
      entering={reduceMotion ? undefined : FadeInUp.delay(700).springify().damping(13)}
    >
      <Pressable
        testID="use-first-bar"
        onPress={() => {
          playSound('tap');
          onOpen(target.compartment);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${details}`}
        style={[styles.bar, elevation.elev1, { backgroundColor: theme.bg }]}
      >
        <Animated.View style={!reduceMotion && SHIVER}>
          <Icon size={20} color={theme.fg} strokeWidth={2.2} />
        </Animated.View>
        <View style={styles.text}>
          <Text style={[typography.label, { color: theme.fg }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[typography.caption, styles.details]} numberOfLines={1}>
            {details}
          </Text>
        </View>
        <ChevronRight size={20} color={theme.fg} strokeWidth={2} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 52,
    marginHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
  details: {
    color: colors.ink.label,
  },
});
