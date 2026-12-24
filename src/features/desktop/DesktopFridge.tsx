// src/features/desktop/DesktopFridge.tsx
// The laptop layout: one wide fridge, standing open in the kitchen. The shelves show
// everything at once, and the open door is the panel where things get done.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  FadeIn,
  FadeInUp,
  FadeOutDown,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Plus, Search, Undo2 } from 'lucide-react-native';
import { GrocifyWordmark } from '@/components/common/SproutLogo';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SoundToggle } from '@/components/SoundToggle';
import { COMPARTMENT_LIST } from '@/data/compartments';
import { CompartmentId, Item } from '@/domain/types';
import { BrushWipe } from '@/effects/Brush';
import { SHAKE } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { useFoodMoments } from '@/effects/useFoodMoments';
import { DeleteConfirmSheet } from '@/features/inventory/DeleteConfirmSheet';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { selectItemsByCompartment, useFridgeStore } from '@/store/fridgeStore';
import { colors, compartmentTheme, radius, spacing, typography } from '@/theme/tokens';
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
import { Mouse } from './Mouse';
import { OverviewPanel } from './OverviewPanel';
import { RecipePanel } from './RecipePanel';
import { Mist } from '@/effects/Weather';
import { NO_OUTLINE, webState } from './webState';

const HEADER_HEIGHT = 76;
const BASE_HEIGHT = 46;
const FLOOR_HEIGHT = 58;
const DOOR_GAP = 12;
const MAX_WIDTH = 1600;
const BODY_CHROME = 48; // enamel and liner on both sides
const MIN_FRIDGE_HEIGHT = 590;
const OPEN_MS = 1150;
const CLOSE_MS = 1000;
const PEEK = 0.05; // how far the door cracks open on hover
const UNDO_MS = 6000;

type Panel =
  | { mode: 'overview' }
  | { mode: 'item'; id: string }
  | { mode: 'add'; compartment: CompartmentId }
  | { mode: 'recipes'; foodId: string | null; recipeId: string | null };

const OVERVIEW: Panel = { mode: 'overview' };
const START_PANELS: Record<'add' | 'recipes', Panel> = {
  add: { mode: 'add', compartment: 'veggies' },
  recipes: { mode: 'recipes', foodId: null, recipeId: null },
};

export interface DesktopFridgeProps {
  /** Start with the door shut, for the first visit. */
  startClosed?: boolean;
  startPanel?: 'add' | 'recipes';
  onOpened?: () => void;
}

export function DesktopFridge({
  startClosed = false,
  startPanel,
  onOpened,
}: DesktopFridgeProps) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const items = useFridgeStore((state) => state.items);
  const { eat, toss, putBack } = useFoodMoments();

  const [phase, setPhase] = useState<'closed' | 'opening' | 'open' | 'closing'>(
    startClosed ? 'closed' : 'open'
  );
  const [panel, setPanel] = useState<Panel>(startPanel ? START_PANELS[startPanel] : OVERVIEW);
  const searchRef = useRef<TextInput>(null);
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

  // Changing what the door is for paints it over in the new color
  const [wipe, setWipe] = useState<{ count: number; color: string }>({ count: 0, color: '' });
  const panelRef = useRef(panel);
  const showPanel = useCallback((next: Panel, color: string = colors.brand.sage) => {
    if (next.mode !== panelRef.current.mode) {
      setWipe((current) => ({ count: current.count + 1, color }));
    }
    panelRef.current = next;
    setPanel(next);
  }, []);
  const showOverview = useCallback(() => showPanel(OVERVIEW), [showPanel]);
  const startAdd = useCallback(
    (compartment: CompartmentId) =>
      showPanel({ mode: 'add', compartment }, compartmentTheme[compartment].accent),
    [showPanel]
  );
  const showItem = (item: Item) =>
    showPanel({ mode: 'item', id: item.id }, compartmentTheme[item.compartment].accent);
  const showRecipes = (foodId: string | null, recipeId: string | null) =>
    showPanel({ mode: 'recipes', foodId, recipeId }, '#E9A82A');
  const selectedItem = panel.mode === 'item' ? items.find((item) => item.id === panel.id) : null;

  const text = query.trim().toLowerCase();
  const isMatch = useCallback((item: Item) => item.name.toLowerCase().includes(text), [text]);
  const matchCount = useMemo(() => items.filter(isMatch).length, [items, isMatch]);

  const nothingFound = text !== '' && matchCount === 0;
  useEffect(() => {
    if (nothingFound) playSound('sad');
  }, [nothingFound]);

  useEffect(() => {
    if (!usedItem) return;
    const timer = setTimeout(() => setUsedItem(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [usedItem]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setQuery('');
        showOverview();
        return;
      }
      const isTyping = (event.target as HTMLElement | null)?.tagName === 'INPUT';
      if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === '/') {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'a') {
        event.preventDefault();
        startAdd('veggies');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showOverview, startAdd]);

  const handleUsedUp = async (item: Item) => {
    await eat(item);
    showOverview();
    setUsedItem(item);
  };

  const handleUndo = async () => {
    if (!usedItem) return;
    setUsedItem(null);
    await putBack(usedItem);
  };

  const handleConfirmRemove = async () => {
    if (!removing) return;
    setRemoving(null);
    await toss(removing);
    showOverview();
  };

  // 0 = shut, 0.5 = edge-on to the viewer, 1 = fully open
  const swing = useSharedValue(startClosed ? 0 : 1);

  const [hasOpened, setHasOpened] = useState(false);

  const finishOpening = () => {
    isMoving.current = false;
    setPhase('open');
    onOpened?.();
  };

  // A late hover event must not cancel the swing, so check the door itself, not a render
  const isMoving = useRef(false);

  const handleOpen = () => {
    if (phase !== 'closed' || isMoving.current) return;
    isMoving.current = true;
    setPhase('opening');
    playSound('open');
    setHasOpened(true);
    swing.value = withTiming(
      1,
      { duration: reduceMotion ? 0 : OPEN_MS, easing: Easing.bezier(0.45, 0, 0.2, 1) },
      (finished) => {
        if (finished) runOnJS(finishOpening)();
      }
    );
  };

  const finishClosing = () => {
    isMoving.current = false;
    setPhase('closed');
    setPanel(OVERVIEW);
    panelRef.current = OVERVIEW;
    setQuery('');
    setUsedItem(null);
  };

  const handleClose = () => {
    if (phase !== 'open' || isMoving.current) return;
    isMoving.current = true;
    setPhase('closing');
    playSound('close');
    swing.value = withTiming(
      0,
      { duration: reduceMotion ? 0 : CLOSE_MS, easing: Easing.bezier(0.5, 0, 0.7, 0.6) },
      (finished) => {
        if (finished) runOnJS(finishClosing)();
      }
    );
  };

  const handlePeek = (isPeeking: boolean) => {
    if (phase !== 'closed' || isMoving.current || reduceMotion) return;
    swing.value = withSpring(isPeeking ? PEEK : 0, { damping: 14, stiffness: 120 });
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
  // Light spilling out as the seal breaks
  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(swing.value, [0, 0.3, 1], [0.4, 0.95, 0], Extrapolation.CLAMP),
  }));
  const welcomeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(swing.value, [0, 0.3], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scene}>
      <View style={[columnStyle, styles.header]}>
        <Pressable
          testID="desktop-close-fridge"
          onPress={handleClose}
          disabled={phase !== 'open'}
          accessibilityRole="button"
          accessibilityLabel="Close the fridge"
        >
          <GrocifyWordmark size="compact" textStyle={styles.wordmark} />
        </Pressable>
        {phase === 'closed' ? (
          <SoundToggle />
        ) : (
          <Animated.View entering={FadeIn.duration(400)} style={styles.tools}>
            <SoundToggle />
            <Animated.View
              key={nothingFound ? 'missing' : 'search'}
              style={[
                styles.search,
                searchFocused && styles.searchFocused,
                nothingFound && !reduceMotion && SHAKE,
              ]}
            >
              <Search size={18} color={colors.ink.label} strokeWidth={2.2} />
              <TextInput
                ref={searchRef}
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
            </Animated.View>
            <Pressable
              testID="desktop-add"
              onPress={() => {
                playSound('tap');
                startAdd('veggies');
              }}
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
          </Animated.View>
        )}
      </View>

      <View style={[columnStyle, styles.appliance]}>
        <View style={styles.bodyColumn}>
          <View style={[styles.body, { minHeight: bodyHeight }]}>
            {phase === 'closed' ? (
              <View style={styles.interior} />
            ) : (
              <View style={styles.interior}>
                {shelvesByCompartment.map(({ id, items: shelved }, level) => (
                  <CompartmentShelves
                    key={id}
                    compartment={id}
                    items={shelved}
                    itemsPerShelf={itemsPerShelf}
                    foodSize={foodSize}
                    selectedId={selectedItem?.id ?? null}
                    isMatch={isMatch}
                    isSearching={text !== ''}
                    entranceDelay={(hasOpened ? 420 : 120) + level * 170}
                    onSelect={showItem}
                    onAdd={() => {
                      playSound('tap');
                      startAdd(id);
                    }}
                  />
                ))}
              </View>
            )}
            {phase !== 'open' && (
              <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none" />
            )}
            {phase !== 'closed' && phase !== 'closing' && hasOpened && <Mist />}
            {phase !== 'open' && (
              <Animated.View
                style={[styles.outside, outsideStyle]}
                pointerEvents={phase === 'closed' ? 'auto' : 'none'}
              >
                <FridgeDoor onOpen={handleOpen} onPeek={handlePeek} />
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
              <View
                {...hoverProps(
                  () => handlePeek(true),
                  () => handlePeek(false)
                )}
              >
                <PrimaryButton
                  testID="desktop-open-fridge"
                  label="Open my fridge"
                  variant="none"
                  onPress={handleOpen}
                />
              </View>
              <Text style={[typography.body, styles.welcomeText]}>
                The magnets move, by the way.
              </Text>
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
                phase !== 'open' && insideStyle,
              ]}
            >
              <View style={[styles.hinge, styles.hingeTop]} />
              <View style={[styles.hinge, styles.hingeBottom]} />
              <View style={styles.liner}>
                <Animated.View
                  key={`${panel.mode}-${wipe.count}`}
                  entering={
                    wipe.count > 0 && !reduceMotion ? FadeIn.delay(250).duration(160) : undefined
                  }
                  style={[styles.panel, usedItem && styles.panelAboveUndo]}
                >
                  {panel.mode === 'add' ? (
                    <AddPanel
                      key={panel.compartment}
                      initialCompartment={panel.compartment}
                      onClose={showOverview}
                      onAdded={showOverview}
                    />
                  ) : panel.mode === 'recipes' ? (
                    <RecipePanel
                      initialFoodId={panel.foodId}
                      initialRecipeId={panel.recipeId}
                      onClose={showOverview}
                    />
                  ) : selectedItem ? (
                    <ItemPanel
                      key={selectedItem.id}
                      item={selectedItem}
                      onClose={showOverview}
                      onUsedUp={handleUsedUp}
                      onRemove={setRemoving}
                      onCook={(foodId) => showRecipes(foodId, null)}
                    />
                  ) : (
                    <OverviewPanel
                      pinTray={bodyHeight >= 700}
                      onSelect={showItem}
                      onUsedUp={handleUsedUp}
                      onRemove={setRemoving}
                      onAdd={() => startAdd('veggies')}
                      onCook={(recipeId) => showRecipes(null, recipeId)}
                    />
                  )}
                </Animated.View>
                {wipe.count > 0 && <BrushWipe key={wipe.count} color={wipe.color} />}
                {usedItem && (
                  <Animated.View
                    entering={reduceMotion ? undefined : FadeInUp.duration(260)}
                    exiting={reduceMotion ? undefined : FadeOutDown.duration(200)}
                    style={styles.undoBar}
                  >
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
                  </Animated.View>
                )}
              </View>
            </Animated.View>
          )}
        </View>
      </View>

      <View style={styles.floor} pointerEvents="none" />
      {items.length === 0 && phase === 'open' && <Mouse />}

      <DeleteConfirmSheet
        visible={Boolean(removing)}
        item={removing}
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </ScrollView>
  );
}

/** Hover handlers for plain views; web only, so not in React Native's types. */
function hoverProps(onEnter: () => void, onLeave: () => void): object {
  return Platform.OS === 'web' ? { onMouseEnter: onEnter, onMouseLeave: onLeave } : {};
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
  glow: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    ...gradient(
      'radial-gradient(ellipse at 40% 40%, #FFFFFF 0%, #FFFBEA 45%, rgba(255,250,230,0.55) 100%)'
    ),
  },
  panel: {
    flex: 1,
  },
  panelAboveUndo: {
    paddingBottom: 70,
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
