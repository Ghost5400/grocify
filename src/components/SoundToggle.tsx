// src/components/SoundToggle.tsx
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Volume2, VolumeX } from 'lucide-react-native';
import { playSound, setMuted } from '@/effects/sound';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, radius } from '@/theme/tokens';

export function SoundToggle() {
  const soundOff = useFridgeStore((state) => Boolean(state.settings.soundOff));
  const setSoundOff = useFridgeStore((state) => state.setSoundOff);
  const Icon = soundOff ? VolumeX : Volume2;

  return (
    <Pressable
      testID="sound-toggle"
      onPress={() => {
        setMuted(!soundOff);
        setSoundOff(!soundOff);
        playSound('save');
      }}
      accessibilityRole="switch"
      accessibilityLabel="Sounds"
      accessibilityState={{ checked: !soundOff }}
      style={styles.button}
    >
      <Icon size={20} color={colors.ink.title} strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
