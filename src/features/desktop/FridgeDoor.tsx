// src/features/desktop/FridgeDoor.tsx
// The closed retro door pair that covers the shelves on the welcome screen.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GrocifyWordmark } from '@/components/common/SproutLogo';
import { colors } from '@/theme/tokens';
import { gradient } from './gradient';

// Light falls from the upper left: a broad soft sheen, then the enamel turning away
const ENAMEL = [
  'linear-gradient(105deg, rgba(255,255,255,0) 52%, rgba(255,255,255,0.30) 60%, rgba(255,255,255,0.10) 70%, rgba(255,255,255,0) 71%)',
  `linear-gradient(165deg, #CFDDE9 0%, ${colors.fridgeBlue.top} 25%, ${colors.fridgeBlue.mid} 60%, #9AB4CA 100%)`,
].join(', ');
const CHROME = 'linear-gradient(180deg, #FFFFFF 0%, #C9D0D0 45%, #8F9A9C 55%, #E4E8E7 100%)';

export function FridgeDoor() {
  return (
    <View style={styles.doors}>
      <View style={[styles.door, styles.freezer]}>
        <View style={[styles.handle, styles.freezerHandle]} />
      </View>
      <View style={[styles.door, styles.main]}>
        <View style={[styles.handle, styles.mainHandle]} />
        <View style={styles.trim} />
        <GrocifyWordmark embossed style={styles.wordmark} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  doors: {
    flex: 1,
    gap: 6,
  },
  door: {
    ...gradient(ENAMEL),
    backgroundColor: colors.fridgeBlue.mid,
    boxShadow:
      'inset 0 2px 0 rgba(255,255,255,0.7), inset 0 -10px 24px rgba(40,70,100,0.18), 0 2px 5px rgba(30,50,70,0.25)',
  },
  freezer: {
    flex: 27,
    borderRadius: 14,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    justifyContent: 'center',
  },
  main: {
    flex: 73,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Chrome band across the shoulder of the door
  trim: {
    position: 'absolute',
    top: 30,
    left: 86,
    right: 0,
    height: 9,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    ...gradient(CHROME),
    boxShadow: '0 2px 4px rgba(30,50,70,0.28)',
  },
  wordmark: {
    transform: [{ scale: 1.7 }],
  },
  handle: {
    position: 'absolute',
    left: 34,
    width: 20,
    borderRadius: 10,
    backgroundColor: colors.fridgeBlue.handle,
    boxShadow:
      'inset 3px 3px 3px rgba(255,255,255,0.85), inset -3px -3px 5px rgba(60,60,60,0.14), 5px 7px 10px rgba(30,50,70,0.28)',
  },
  freezerHandle: {
    top: '24%',
    bottom: '24%',
  },
  mainHandle: {
    top: 34,
    height: '56%',
  },
});
