// src/features/desktop/PanelHeader.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { BrushUnderline } from '@/effects/Brush';
import { playSound } from '@/effects/sound';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { webState } from './webState';

export interface PanelHeaderProps {
  title: string;
  brushColor?: string;
  onClose: () => void;
}

export function PanelHeader({
  title,
  brushColor = colors.brand.forest,
  onClose,
}: PanelHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.heading}>
        <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
          {title}
        </Text>
        <BrushUnderline key={title} color={brushColor} width={110} delay={320} />
      </View>
      <Pressable
        testID="panel-close"
        onPress={() => {
          playSound('tap');
          onClose();
        }}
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
  heading: {
    flexShrink: 1,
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
