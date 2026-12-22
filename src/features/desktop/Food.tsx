// src/features/desktop/Food.tsx
// Food standing on a shelf: up to three overlapping pieces, so quantity reads at a glance.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ItemImage } from '@/components/ItemImage';
import { Item } from '@/domain/types';

// Back pieces first, so the front one is drawn last
const BUNCHES = [
  [{ x: 0, scale: 1 }],
  [
    { x: 0.2, scale: 0.86 },
    { x: -0.12, scale: 1 },
  ],
  [
    { x: -0.3, scale: 0.8 },
    { x: 0.3, scale: 0.86 },
    { x: 0, scale: 1 },
  ],
];

// Emoji glyphs fill about 70% of their box: scale up and sink them onto the glass
const GLYPH_SCALE = 1.25;
const GLYPH_SINK = 0.15;

export function Food({ item, size }: { item: Item; size: number }) {
  const pieces = BUNCHES[Math.min(item.quantity, 3) - 1] ?? BUNCHES[0]!;
  return (
    <View style={{ width: size * 1.5, height: size }} pointerEvents="none">
      <View style={[styles.shadow, { left: size * 0.3, right: size * 0.3 }]} />
      {pieces.map((piece, index) => {
        const pieceSize = size * piece.scale * GLYPH_SCALE;
        return (
          <View
            key={index}
            style={[
              styles.piece,
              {
                left: size * (0.75 + piece.x) - pieceSize / 2,
                bottom: -pieceSize * GLYPH_SINK,
              },
            ]}
          >
            <ItemImage
              name={item.name}
              compartment={item.compartment}
              catalogId={item.catalogId ?? undefined}
              size={pieceSize}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
  },
  shadow: {
    position: 'absolute',
    bottom: -2,
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.16)',
    filter: 'blur(4px)',
  },
});
