// src/features/desktop/PanelHeader.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { webState } from './webState';

export interface PanelHeaderProps {
  title: string;
  onClose: () => void;
}

export function PanelHeader({ title, onClose }: PanelHeaderProps) {
  return (
    <View style={styles.header}>
      <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
        {title}
      </Text>
      <Pressable
        testID="panel-close"
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close"
        style={webState(({ hovered, focused }) => [
          styles.close,
          (hovered || focused) && styles.closeActive,
        ])}
      >
        <X size={20} color={colors.ink.title} strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    flexShrink: 1,
    color: colors.ink.title,
  },
  close: {
    width: 40,
    height: 40,
    marginRight: -8,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeActive: {
    backgroundColor: 'rgba(18, 58, 40, 0.08)',
  },
});
