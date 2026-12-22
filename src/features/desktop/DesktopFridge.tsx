// src/features/desktop/DesktopFridge.tsx
// The laptop layout: one wide fridge, standing open in the kitchen. The shelves show
// everything at once, and the open door is the panel where things get done.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Plus, Search, Undo2 } from 'lucide-react-native';
import { GrocifyWordmark } from '@/components/common/SproutLogo';
import { PrimaryButton } from '@/components/PrimaryButton';
import { COMPARTMENT_LIST } from '@/data/compartments';
import { CompartmentId, Item } from '@/domain/types';
import { DeleteConfirmSheet } from '@/features/inventory/DeleteConfirmSheet';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { selectItemsByCompartment, useFridgeStore } from '@/store/fridgeStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { AddPanel } from './AddPanel';
import {
  COMPARTMENT_CHROME,
  CompartmentShelves,
  getItemsPerShelf,
  getSlotWidth,
  SHELF_CHROME,
} from './CompartmentShelves';
import { FridgeDoor } from './FridgeDoor';
import { gradient } from './gradient';
import { ItemPanel } from './ItemPanel';
import { OverviewPanel } from './OverviewPanel';
import { NO_OUTLINE, webState } from './webState';

const HEADER_HEIGHT = 76;
const BASE_HEIGHT = 46;
const FLOOR_HEIGHT = 58;
const DOOR_GAP = 12;
const MAX_WIDTH = 1600;
const BODY_CHROME = 48; // enamel and liner on both sides
const MIN_FRIDGE_HEIGHT = 590;
const OPEN_MS = 1150;
const UNDO_MS = 6000;

type Panel =
  { mode: 'overview' } | { mode: 'item'; id: string } | { mode: 'add'; compartment: CompartmentId };

const OVERVIEW: Panel = { mode: 'overview' };

export interface DesktopFridgeProps {
  /** Start with the door shut, for the first visit. */
  startClosed?: boolean;
  startAdding?: boolean;
  onOpened?: () => void;
}

export function DesktopFridge({
  startClosed = false,
  startAdding = false,
  onOpened,
}: DesktopFridgeProps) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const items = useFridgeStore((state) => state.items);
  const finishItem = useFridgeStore((state) => state.finishItem);
  const restoreItem = useFridgeStore((state) => state.restoreItem);
  const removeItem = useFridgeStore((state) => state.removeItem);

  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>(
    startClosed ? 'closed' : 'open'
  );
  const [panel, setPanel] = useState<Panel>(
    startAdding ? { mode: 'add', compartment: 'veggies' } : OVERVIEW
  );
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [usedItem, setUsedItem] = useState<Item | null>(null);
  const [removing, setRemoving] = useState<Item | null>(null);

  // Small laptops give up margin and door width so the shelves hold more
  const isRoomy = width >= 1360;
  const pageMargin = isRoomy ? spacing.xxxl : spacing.xxl;
  const doorWidth = isRoomy ? 384 : 356;
  const columnStyle = [styles.column, { paddingHorizontal: pageMargin }];

  const fridgeHeight = Math.max(MIN_FRIDGE_HEIGHT, height - HEADER_HEIGHT - FLOOR_HEIGHT);
  const bodyHeight = fridgeHeight - BASE_HEIGHT;
  const shelvesByCompartment = COMPARTMENT_LIST.map(({ id }) => ({
    id,
    items: selectItemsByCompartment(items, id),
  }));

  // Size the food so the whole fridge fits the window; past the minimum, the page scrolls
  const compartmentWidth =
    Math.min(width, MAX_WIDTH) - pageMargin * 2 - doorWidth - DOOR_GAP - BODY_CHROME;
  const itemsPerShelf = getItemsPerShelf(compartmentWidth);
  const shelfCount = shelvesByCompartment.reduce(
    (total, entry) => total + Math.max(1, Math.ceil(entry.items.length / itemsPerShelf)),
    0
  );
  const shelfSpace = bodyHeight - BODY_CHROME - 20 - COMPARTMENT_CHROME * 3;
  const largestFood = Math.floor(getSlotWidth(compartmentWidth) / 1.4); // a bunch of three
  const foodSize = Math.max(
    50,
    Math.min(largestFood, Math.floor(shelfSpace / shelfCount) - SHELF_CHROME)
  );

  const showOverview = useCallback(() => setPanel(OVERVIEW), []);
  const startAdd = (compartment: CompartmentId) => setPanel({ mode: 'add', compartment });
  const selectedItem = panel.mode === 'item' ? items.find((item) => item.id === panel.id) : null;

  const text = query.trim().toLowerCase();
  const isMatch = useCallback((item: Item) => item.name.toLowerCase().includes(text), [text]);
  const matchCount = useMemo(() => items.filter(isMatch).length, [items, isMatch]);

  useEffect(() => {
    if (!usedItem) return;
    const timer = setTimeout(() => setUsedItem(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [usedItem]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') showOverview();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showOverview]);

  const handleUsedUp = async (item: Item) => {
    await finishItem(item.id);
    showOverview();
    setUsedItem(item);
  };

  const handleUndo = async () => {
    if (!usedItem) return;
    setUsedItem(null);
    await restoreItem(usedItem);
  };

  const handleConfirmRemove = async () => {
    if (!removing) return;
    setRemoving(null);
    showOverview();
    await removeItem(removing.id);
  };

  // 0 = shut, 0.5 = edge-on to the viewer, 1 = fully open
  const swing = useSharedValue(startClosed ? 0 : 1);

  const finishOpening = () => {
    setPhase('open');
    onOpened?.();
  };

  const handleOpen = () => {
    if (phase !== 'closed') return;
    setPhase('opening');
    swing.value = withTiming(
      1,
      { duration: reduceMotion ? 0 : OPEN_MS, easing: Easing.bezier(0.45, 0, 0.2, 1) },
      (finished) => {
        if (finished) runOnJS(finishOpening)();
      }
    );
  };

  const outsideStyle = useAnimatedStyle(() => ({
    opacity: swing.value < 0.5 ? 1 : 0,
    transform: [
      { perspective: 2400 },
      { rotateY: `${interpolate(swing.value, [0, 0.5], [0, 90], Extrapolation.CLAMP)}deg` },
    ],
  }));
  const insideStyle = useAnimatedStyle(() => ({
    opacity: swing.value < 0.5 ? 0 : 1,
    transform: [
      { perspective: 2400 },
      { rotateY: `${interpolate(swing.value, [0.5, 1], [-90, 0], Extrapolation.CLAMP)}deg` },
    ],
  }));
  const welcomeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(swing.value, [0, 0.3], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scene}>
      <View style={[columnStyle, styles.header]}>
        <GrocifyWordmark size="compact" textStyle={styles.wordmark} />
        {phase !== 'closed' && (
          <View style={styles.tools}>
            <View style={[styles.search, searchFocused && styles.searchFocused]}>
              <Search size={18} color={colors.ink.label} strokeWidth={2.2} />
              <TextInput
                testID="desktop-search"
                value={query}
                onChangeText={setQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Find in your fridge"
                placeholderTextColor={colors.placeholder}
                accessibilityLabel="Find in your fridge"
                autoCorrect={false}
                style={[typography.body, styles.searchInput, NO_OUTLINE]}
              />
              {text !== '' && (
                <Text style={[typography.caption, styles.searchCount]}>
                  {matchCount === 0 ? 'Not in your fridge' : `${matchCount} found`}
                </Text>
              )}
            </View>
            <Pressable
              testID="desktop-add"
              onPress={() => startAdd('veggies')}
              accessibilityRole="button"
              accessibilityLabel="Add item"
              style={webState(({ hovered, focused }) => [
                styles.addButton,
                (hovered || focused) && styles.addButtonActive,
              ])}
            >
              <Plus size={20} color={colors.white} strokeWidth={2.4} />
              <Text style={[typography.label, styles.addText]}>Add item</Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={[columnStyle, styles.appliance]}>
        <View style={styles.bodyColumn}>
          <View style={[styles.body, { minHeight: bodyHeight }]}>
            {phase === 'closed' ? (
              <View style={styles.interior} />
            ) : (
              <View style={styles.interior}>
                {shelvesByCompartment.map(({ id, items: shelved }) => (
                  <CompartmentShelves
                    key={id}
                    compartment={id}
                    items={shelved}
                    itemsPerShelf={itemsPerShelf}
                    foodSize={foodSize}
                    selectedId={selectedItem?.id ?? null}
                    isMatch={isMatch}
                    onSelect={(item) => setPanel({ mode: 'item', id: item.id })}
                    onAdd={() => startAdd(id)}
                  />
                ))}
              </View>
            )}
            {phase !== 'open' && (
              <Animated.View
                style={[styles.outside, outsideStyle]}
                pointerEvents={phase === 'closed' ? 'auto' : 'none'}
              >
                <FridgeDoor />
              </Animated.View>
            )}
          </View>
          <View style={styles.base}>
            <View style={styles.grille} />
            <View style={styles.grille} />
          </View>
          <View style={styles.feet}>
            <View style={styles.foot} />
            <View style={styles.foot} />
          </View>
        </View>

        <View style={[styles.doorSlot, { width: doorWidth + DOOR_GAP }]}>
          {phase !== 'open' && (
            <Animated.View
              style={[styles.welcome, { height: bodyHeight }, welcomeStyle]}
              pointerEvents={phase === 'closed' ? 'auto' : 'none'}
            >
              <Text style={[typography.display, styles.welcomeTitle]} accessibilityRole="header">
                Your fridge, perfectly organized.
              </Text>
              <Text style={[typography.bodyLg, styles.welcomeText]}>
                See everything you have, know what to use first, and stop throwing food away.
              </Text>
              <PrimaryButton
                testID="desktop-open-fridge"
                label="Open my fridge"
                variant="none"
                onPress={handleOpen}
              />
            </Animated.View>
          )}

          {phase !== 'closed' && (
            <Animated.View
              testID="desktop-door"
              style={[
                styles.door,
                STICKY,
                { width: doorWidth, height: bodyHeight },
                // A finished 3D transform still softens text, so drop it once open
                phase === 'opening' && insideStyle,
              ]}
            >
              <View style={[styles.hinge, styles.hingeTop]} />
              <View style={[styles.hinge, styles.hingeBottom]} />
              <View style={styles.liner}>
                {panel.mode === 'add' ? (
                  <AddPanel
                    key={panel.compartment}
                    initialCompartment={panel.compartment}
                    onClose={showOverview}
                    onAdded={showOverview}
                  />
                ) : selectedItem ? (
                  <ItemPanel
                    key={selectedItem.id}
                    item={selectedItem}
                    onClose={showOverview}
                    onUsedUp={handleUsedUp}
                    onRemove={setRemoving}
                  />
                ) : (
                  <OverviewPanel
                    pinTray={bodyHeight >= 700}
                    onSelect={(item) => setPanel({ mode: 'item', id: item.id })}
                    onUsedUp={handleUsedUp}
                    onRemove={setRemoving}
                    onAdd={() => startAdd('veggies')}
                  />
                )}
                {usedItem && (
                  <View style={styles.undoBar}>
                    <Text style={[typography.body, styles.undoText]} numberOfLines={1}>
                      {usedItem.name} used up
                    </Text>
                    <Pressable
                      testID="desktop-undo"
                      onPress={handleUndo}
                      accessibilityRole="button"
                      accessibilityLabel={`Undo, put ${usedItem.name} back`}
                      style={styles.undoButton}
                    >
                      <Undo2 size={18} color={colors.white} strokeWidth={2.2} />
                      <Text style={[typography.label, styles.undoText]}>Undo</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </Animated.View>
          )}
        </View>
      </View>

      <View style={styles.floor} pointerEvents="none" />

      <DeleteConfirmSheet
        visible={Boolean(removing)}
        item={removing}
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </ScrollView>
  );
}

// When the shelves outgrow the window, the door follows the scroll
const STICKY = { position: 'sticky', top: spacing.lg } as unknown as ViewStyle;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scene: {
    flexGrow: 1,
  },
  column: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
  },
  header: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xxl,
  },
  wordmark: {
    fontSize: 24,
    lineHeight: 30,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  search: {
    width: 320,
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: '#DCD2BF',
    backgroundColor: '#FAF6EE',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    color: colors.ink.title,
  },
  searchFocused: {
    borderColor: colors.brand.forest,
    backgroundColor: colors.white,
  },
  searchCount: {
    color: colors.ink.helper,
  },
  addButton: {
    height: 44,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xl,
    borderRadius: radius.full,
    backgroundColor: colors.brand.forest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addButtonActive: {
    backgroundColor: '#3B6344',
  },
  addText: {
    color: colors.white,
    fontSize: 15,
  },
  appliance: {
    flexGrow: 1,
    flexDirection: 'row',
    zIndex: 1,
  },
  bodyColumn: {
    flex: 1,
    zIndex: 1,
  },
  body: {
    flexGrow: 1,
    padding: 14,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    backgroundColor: colors.fridgeBlue.mid,
    ...gradient(
      `linear-gradient(90deg, ${colors.fridgeBlue.bottom}, ${colors.fridgeBlue.top} 12%, ${colors.fridgeBlue.mid})`
    ),
    boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.75), 0 26px 50px rgba(50,60,60,0.20)',
  },
  interior: {
    flexGrow: 1,
    gap: 10,
    padding: 10,
    borderRadius: 24,
    backgroundColor: '#EEF2F2',
    boxShadow: 'inset 0 3px 9px rgba(30,50,70,0.28)',
  },
  outside: {
    ...StyleSheet.absoluteFill,
    transformOrigin: 'right center',
    padding: 4,
    zIndex: 5,
  },
  base: {
    height: BASE_HEIGHT,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: colors.fridgeBlue.bottom,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    boxShadow: 'inset 0 5px 7px rgba(30,50,70,0.18)',
  },
  grille: {
    width: 240,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(40, 65, 88, 0.42)',
  },
  feet: {
    position: 'absolute',
    left: 36,
    right: 36,
    bottom: -11,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  foot: {
    width: 46,
    height: 12,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: colors.fridgeBlue.foot,
  },
  doorSlot: {
    paddingLeft: DOOR_GAP,
  },
  door: {
    transformOrigin: 'left center',
    padding: 12,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    borderTopRightRadius: 34,
    borderBottomRightRadius: 34,
    backgroundColor: colors.fridgeBlue.mid,
    ...gradient(`linear-gradient(90deg, ${colors.fridgeBlue.mid}, ${colors.fridgeBlue.top})`),
    boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.75), 0 26px 50px rgba(50,60,60,0.20)',
  },
  hinge: {
    position: 'absolute',
    left: -14,
    width: 16,
    height: 40,
    borderRadius: 4,
    backgroundColor: colors.fridgeBlue.foot,
  },
  hingeTop: {
    top: 56,
  },
  hingeBottom: {
    bottom: 56,
  },
  liner: {
    flex: 1,
    overflow: 'hidden',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: '#F4F6F3',
    boxShadow: 'inset 0 3px 9px rgba(30,50,70,0.22)',
  },
  undoBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    minHeight: 52,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    borderRadius: 14,
    backgroundColor: colors.ink.title,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  undoButton: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  undoText: {
    color: colors.white,
  },
  welcome: {
    position: 'absolute',
    left: 52,
    right: 0,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  welcomeTitle: {
    color: colors.ink.slate,
    fontSize: 40,
    lineHeight: 46,
  },
  welcomeText: {
    color: colors.ink.slateSoft,
    marginBottom: spacing.sm,
  },
  floor: {
    height: FLOOR_HEIGHT + 20,
    marginTop: -20,
    borderTopWidth: 3,
    borderTopColor: '#D3C4A8',
    backgroundColor: '#E2D5BD',
    ...gradient('linear-gradient(180deg, #DCCDB2, #E8DCC7)'),
  },
});
