// src/features/desktop/CompartmentShelves.tsx
// One fridge compartment at laptop size. Every item stands on a glass shelf with a
// shelf-edge tag; when a shelf is full the compartment simply gains another one.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { AlertCircle, CheckCircle, Clock, Plus } from 'lucide-react-native';
import { CompartmentIconCircle } from '@/components/CompartmentIconCircle';
import { COMPARTMENTS } from '@/data/compartments';
import { getShortStatusLabel, getStatus, getStatusLabel } from '@/domain/status';
import { CompartmentId, Item, ItemStatus } from '@/domain/types';
import { LivingFood } from '@/effects/LivingFood';
import { flicker } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { colors, compartmentTheme, radius, spacing, typography } from '@/theme/tokens';
import { Food } from './Food';
import { gradient } from './gradient';
import { Snow } from '@/effects/Weather';
import { webState } from './webState';

const SLOT_WIDTH = 112;
const MAX_SLOT_WIDTH = 136;
const LABEL_WIDTH = 158;
const COMPARTMENT_PADDING = spacing.xl;
export const COMPARTMENT_CHROME = 36; // vertical padding around the shelves
export const SHELF_CHROME = 70; // tag and spacing around the food on one shelf

/** How many items stand side by side in a compartment of this width. */
export function getItemsPerShelf(compartmentWidth: number): number {
  return Math.max(1, Math.floor(getShelfWidth(compartmentWidth) / SLOT_WIDTH));
}

export function getSlotWidth(compartmentWidth: number): number {
  const slot = getShelfWidth(compartmentWidth) / getItemsPerShelf(compartmentWidth);
  return Math.min(MAX_SLOT_WIDTH, slot);
}

function getShelfWidth(compartmentWidth: number): number {
  return compartmentWidth - LABEL_WIDTH - COMPARTMENT_PADDING * 2;
}

const DROP_STAGGER_MS = 55;

const STATUS_ICON: Record<ItemStatus, typeof Clock> = {
  fresh: CheckCircle,
  expiringSoon: Clock,
  expired: AlertCircle,
};

export interface CompartmentShelvesProps {
  compartment: CompartmentId;
  items: Item[];
  itemsPerShelf: number;
  foodSize: number;
  selectedId: string | null;
  /** Items outside the search are dimmed in place, so the fridge never reshuffles. */
  isMatch: (item: Item) => boolean;
  /** Matches dance while a search is running. */
  isSearching: boolean;
  /** When the light comes on and the food drops in. */
  entranceDelay: number;
  onSelect: (item: Item) => void;
  onAdd: () => void;
}

export function CompartmentShelves({
  compartment,
  items,
  itemsPerShelf,
  foodSize,
  selectedId,
  isMatch,
  isSearching,
  entranceDelay,
  onSelect,
  onAdd,
}: CompartmentShelvesProps) {
  const theme = compartmentTheme[compartment];
  const reduceMotion = useReducedMotion();
  const { shortName } = COMPARTMENTS[compartment];
  const shelves: Item[][] = [];
  for (let i = 0; i < items.length; i += itemsPerShelf) {
    shelves.push(items.slice(i, i + itemsPerShelf));
  }

  return (
    <View
      testID={`desktop-compartment-${compartment}`}
      style={[
        styles.compartment,
        { backgroundColor: theme.surface },
        gradient(
          `linear-gradient(180deg, ${theme.tint} 0%, ${theme.surface} 45%, ${theme.surfaceDeep} 100%)`
        ),
      ]}
    >
      {compartment === 'freezer' && <Snow />}
      <Animated.View
        style={[styles.light, !reduceMotion && flicker(entranceDelay)]}
        pointerEvents="none"
      />

      <View style={styles.label}>
        <CompartmentIconCircle compartment={compartment} size={44} />
        <Text style={[typography.titleMd, { color: theme.ink }]} accessibilityRole="header">
          {shortName}
        </Text>
        <View style={styles.labelRow}>
          {items.length > 0 && (
            <Text style={[typography.body, { color: theme.ink }]}>
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </Text>
          )}
          <Pressable
            testID={`desktop-add-${compartment}`}
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel={`Add to ${shortName}`}
            style={webState(({ hovered, focused }) => [
              styles.add,
              { borderColor: theme.accent },
              hovered && styles.addHovered,
              focused && styles.focused,
            ])}
          >
            <Plus size={16} color={theme.ink} strokeWidth={2.4} />
            <Text style={[typography.label, { color: theme.ink }]}>Add</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.shelves}>
        {items.length === 0 ? (
          <Shelf foodSize={foodSize}>
            <Text style={[typography.body, styles.empty, { color: theme.ink }]}>
              Nothing on this shelf yet.
            </Text>
          </Shelf>
        ) : (
          shelves.map((shelf, row) => (
            <Shelf key={row} foodSize={foodSize}>
              {shelf.map((item, column) => (
                <ShelfItem
                  key={item.id}
                  item={item}
                  width={`${100 / itemsPerShelf}%`}
                  foodSize={foodSize}
                  isSelected={item.id === selectedId}
                  isDimmed={!isMatch(item)}
                  isDancing={isSearching && isMatch(item)}
                  index={column}
                  dropDelay={entranceDelay + (row * itemsPerShelf + column) * DROP_STAGGER_MS}
                  onPress={() => {
                    playSound('note', column);
                    onSelect(item);
                  }}
                />
              ))}
            </Shelf>
          ))
        )}
      </View>
    </View>
  );
}

function Shelf({ foodSize, children }: { foodSize: number; children: React.ReactNode }) {
  return (
    <View style={styles.shelf}>
      <View style={[styles.glass, { top: foodSize + 12 }]} pointerEvents="none" />
      <View style={[styles.shelfItems, { minHeight: foodSize + SHELF_CHROME }]}>{children}</View>
    </View>
  );
}

interface ShelfItemProps {
  item: Item;
  width: `${number}%`;
  foodSize: number;
  isSelected: boolean;
  isDimmed: boolean;
  isDancing: boolean;
  index: number;
  dropDelay: number;
  onPress: () => void;
}

function ShelfItem({
  item,
  width,
  foodSize,
  isSelected,
  isDimmed,
  isDancing,
  index,
  dropDelay,
  onPress,
}: ShelfItemProps) {
  const reduceMotion = useReducedMotion();
  const status = getStatus(item);
  const tone = colors.status[status];
  const Icon = STATUS_ICON[status];

  return (
    <Animated.View
      layout={reduceMotion ? undefined : LinearTransition.duration(320)}
      style={[styles.slotFrame, { width }]}
    >
      <Pressable
        testID={`shelf-tag-${item.id}`}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, quantity ${item.quantity}, ${getStatusLabel(item.expiryDate)}`}
        accessibilityState={{ selected: isSelected }}
        style={webState(({ focused }) => [
          styles.slot,
          isDimmed && styles.dimmed,
          focused && styles.focused,
        ])}
      >
        {webChildren(({ hovered }) => (
          <>
            <LivingFood
              item={item}
              size={foodSize}
              index={index}
              dropDelay={dropDelay}
              isAwake={hovered || isSelected}
              isDancing={isDancing || Boolean(hovered)}
              isPlaced
            >
              <Food item={item} size={foodSize} />
            </LivingFood>
            <View
              style={[
                styles.tag,
                status !== 'fresh' && { backgroundColor: tone.bg },
                isSelected && styles.tagSelected,
              ]}
            >
              <View style={styles.tagRow}>
                <Text style={[typography.label, styles.tagName]} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.quantity > 1 && (
                  <Text style={[typography.caption, styles.tagQuantity]}>×{item.quantity}</Text>
                )}
              </View>
              <View style={styles.tagStatus}>
                <Icon size={13} color={tone.fg} strokeWidth={2.4} />
                <Text style={[typography.caption, { color: tone.fg }]} numberOfLines={1}>
                  {getShortStatusLabel(item.expiryDate)}
                </Text>
              </View>
            </View>
          </>
        ))}
      </Pressable>
    </Animated.View>
  );
}

/** Pressable's children callback, typed with the hover state that web provides. */
function webChildren(render: (state: { hovered?: boolean }) => React.ReactNode) {
  return render as (state: { pressed: boolean }) => React.ReactNode;
}

const styles = StyleSheet.create({
  compartment: {
    flexGrow: 1,
    flexDirection: 'row',
    borderRadius: 18,
    paddingTop: 26,
    paddingBottom: 10,
    paddingHorizontal: COMPARTMENT_PADDING,
    boxShadow:
      'inset 0 10px 24px rgba(255,255,255,0.5), inset 0 -14px 26px rgba(20,40,60,0.10), inset 0 0 0 1px rgba(255,255,255,0.55)',
  },
  light: {
    position: 'absolute',
    top: 9,
    left: '18%',
    right: '18%',
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    boxShadow: '0 0 18px 5px rgba(255,255,255,0.75)',
  },
  label: {
    width: LABEL_WIDTH,
    gap: 6,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  add: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addHovered: {
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  shelves: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  shelf: {
    width: '100%',
  },
  glass: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 12,
    borderRadius: 3,
    borderTopWidth: 2,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
    boxShadow: '0 5px 9px rgba(20,40,60,0.14)',
  },
  shelfItems: {
    flexDirection: 'row',
  },
  empty: {
    alignSelf: 'center',
    marginLeft: spacing.md,
    marginBottom: 56,
  },
  slotFrame: {
    maxWidth: MAX_SLOT_WIDTH,
  },
  slot: {
    alignItems: 'center',
    paddingTop: 12,
    borderRadius: radius.sm,
  },
  dimmed: {
    opacity: 0.22,
  },
  tag: {
    alignSelf: 'stretch',
    marginHorizontal: 5,
    marginTop: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 5,
    backgroundColor: '#FDFCF8',
    boxShadow: '0 2px 4px rgba(20,40,60,0.16)',
  },
  tagSelected: {
    boxShadow: `0 0 0 2px ${colors.brand.forest}, 0 4px 10px rgba(20,40,60,0.22)`,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 4,
  },
  tagName: {
    flexShrink: 1,
    color: colors.ink.title,
  },
  tagQuantity: {
    color: colors.ink.helper,
  },
  tagStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  focused: {
    outlineWidth: 2,
    outlineStyle: 'solid',
    outlineColor: colors.brand.forest,
    outlineOffset: 2,
  },
});
