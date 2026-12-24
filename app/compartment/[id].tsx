// app/compartment/[id].tsx
// Compartment Inventory screen matching UIUX.md Section 9.3 and Kickoff Phase 5 specs.

import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { ArrowUpDown, Undo2 } from 'lucide-react-native';
import { EmptyState } from '@/components/EmptyState';
import { FridgeFrame } from '@/components/FridgeFrame';
import { LightStrip } from '@/components/LightStrip';
import { sortItems } from '@/domain/insights';
import { getCookableFood } from '@/domain/recipes';
import { CompartmentId, Item, SortMode } from '@/domain/types';
import {
  DeleteConfirmSheet,
  EditItemSheet,
  InventoryHeader,
  SwipeableItemRow,
} from '@/features/inventory';
import { BrushWipe } from '@/effects/Brush';
import { playSound } from '@/effects/sound';
import { useFoodMoments } from '@/effects/useFoodMoments';
import { useGoBack } from '@/hooks/useGoBack';
import { selectItemsByCompartment, useFridgeStore } from '@/store/fridgeStore';
import {
  colors,
  compartmentTheme,
  elevation,
  radius,
  spacing,
  typography,
} from '@/theme/tokens';

const SORT_LABELS: Record<SortMode, string> = {
  expiry: 'Soonest expiry',
  name: 'Name',
  added: 'Recently added',
};
const NEXT_SORT: Record<SortMode, SortMode> = { expiry: 'name', name: 'added', added: 'expiry' };
const UNDO_MS = 6000;

const VALID_COMPARTMENTS: readonly CompartmentId[] = ['freezer', 'packed', 'veggies'] as const;

function isValidCompartment(id: unknown): id is CompartmentId {
  return typeof id === 'string' && VALID_COMPARTMENTS.includes(id as CompartmentId);
}

/** Pre-renders each compartment page so web refreshes and direct links work. */
export async function generateStaticParams(): Promise<{ id: string }[]> {
  return VALID_COMPARTMENTS.map((id) => ({ id }));
}

export default function CompartmentInventoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const isKnown = isValidCompartment(id);

  // Safe redirect if invalid or unknown compartment id
  useEffect(() => {
    if (!isKnown) {
      router.replace('/fridge');
    }
  }, [isKnown, router]);

  const validId: CompartmentId = isKnown ? id : 'veggies';
  const theme = compartmentTheme[validId];

  // Store state and actions
  const allItems = useFridgeStore((state) => state.items);
  const [sortMode, setSortMode] = useState<SortMode>('expiry');
  const items = React.useMemo(
    () => sortItems(selectItemsByCompartment(allItems, validId), sortMode),
    [allItems, validId, sortMode]
  );
  const updateItem = useFridgeStore((state) => state.updateItem);
  const { eat, toss, putBack } = useFoodMoments();

  // Modal states for editing and deleting
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);

  const [usedItem, setUsedItem] = useState<Item | null>(null);

  useEffect(() => {
    if (!usedItem) return;
    const timer = setTimeout(() => setUsedItem(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [usedItem]);

  const handleBack = useGoBack();

  const handleAdd = useCallback(() => {
    router.push(`/add/pick?compartment=${validId}` as any);
  }, [router, validId]);

  const handleRowPress = useCallback((item: Item) => {
    setEditingItem(item);
  }, []);

  const handleDeletePress = useCallback((item: Item) => {
    setDeletingItem(item);
  }, []);

  const handleSaveEdit = useCallback(
    async (patch: { quantity: number; expiryDate: string; reminderDays: number }) => {
      if (!editingItem) return;
      playSound('save');
      await updateItem(editingItem.id, patch);
      setEditingItem(null);
    },
    [editingItem, updateItem]
  );

  const handleDeleteFromEdit = useCallback(() => {
    if (!editingItem) return;
    const target = editingItem;
    setEditingItem(null);
    setDeletingItem(target);
  }, [editingItem]);

  const handleUsedUp = useCallback(async () => {
    if (!editingItem) return;
    const target = editingItem;
    setEditingItem(null);
    await eat(target);
    setUsedItem(target);
  }, [editingItem, eat]);

  const handleUndo = useCallback(async () => {
    if (!usedItem) return;
    setUsedItem(null);
    await putBack(usedItem);
  }, [usedItem, putBack]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingItem) return;
    setDeletingItem(null);
    await toss(deletingItem);
  }, [deletingItem, toss]);

  const cookableFood = editingItem && getCookableFood(editingItem, allItems);
  const handleCook = () => {
    setEditingItem(null);
    router.push({ pathname: '/recipes', params: { food: cookableFood ?? undefined } });
  };

  const getItemLayout = useCallback(
    (_data: ArrayLike<Item> | null | undefined, index: number) => ({
      length: 86, // 76 pt row height + 10 pt gap
      offset: 86 * index,
      index,
    }),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: Item }) => (
      <Animated.View
        entering={FadeInDown.duration(240)}
        exiting={FadeOut.duration(180)}
        layout={LinearTransition.duration(200)}
      >
        <SwipeableItemRow
          item={item}
          onPress={handleRowPress}
          onDelete={handleDeletePress}
          testID={`inventory-item-${item.id}`}
        />
      </Animated.View>
    ),
    [handleRowPress, handleDeletePress]
  );

  const keyExtractor = useCallback((item: Item) => item.id, []);

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, spacing.xs),
            paddingBottom: Math.max(insets.bottom, spacing.md),
          },
        ]}
      >
        <FridgeFrame
          rimWidth={10}
          insetHorizontal={10}
          style={styles.frame}
          innerStyle={[styles.innerFrame, { backgroundColor: theme.surface }]}
        >
          <BrushWipe key={validId} color={theme.accent} startCovered />

          {/* 1. Header Pill (72 pt) with back arrow, 52 pt icon, title, count chip, and + button */}
          <Animated.View entering={FadeIn.duration(260)} style={styles.headerWrapper}>
            <InventoryHeader
              compartment={validId}
              itemCount={items.length}
              onBack={handleBack}
              onAdd={handleAdd}
            />
          </Animated.View>

          {/* 2. Light Strip under the header */}
          <Animated.View entering={FadeIn.duration(300).delay(50)} style={styles.lightStripWrapper}>
            <LightStrip widthPercent={70} />
          </Animated.View>

          {items.length > 1 && (
            <Pressable
              testID="inventory-sort"
              onPress={() => {
                playSound('whoosh');
                setSortMode(NEXT_SORT[sortMode]);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Sorted by ${SORT_LABELS[sortMode]}. Change order`}
              hitSlop={{ top: 8, bottom: 8 }}
              style={styles.sortButton}
            >
              <ArrowUpDown size={14} color={theme.ink} strokeWidth={2.2} />
              <Text style={[typography.label, { color: theme.ink }]}>{SORT_LABELS[sortMode]}</Text>
            </Pressable>
          )}

          {/* 3. Compartment Cavity: Scrollable list of items or empty state */}
          <View style={styles.cavity}>
            {items.length === 0 ? (
              <Animated.View entering={FadeIn.duration(280)} style={styles.emptyContainer} testID="inventory-empty-state">
                <EmptyState
                  compartment={validId}
                  title="Nothing here yet"
                  body="Add your first item to this compartment."
                  buttonLabel="Add item"
                  onAddItem={handleAdd}
                />
              </Animated.View>
            ) : (
              <FlatList
                testID="inventory-list"
                data={items}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                getItemLayout={getItemLayout}
                ItemSeparatorComponent={ItemSeparator}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>

          {usedItem && (
            <Animated.View entering={FadeIn.duration(200)} style={[styles.undoBar, elevation.elev2]}>
              <Text style={[typography.body, styles.undoMessage]} numberOfLines={1}>
                {usedItem.name} used up
              </Text>
              <Pressable
                testID="inventory-undo"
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
        </FridgeFrame>
      </View>

      {/* Edit Item Bottom Sheet Modal */}
      <EditItemSheet
        visible={Boolean(editingItem)}
        item={editingItem}
        onSave={handleSaveEdit}
        onDelete={handleDeleteFromEdit}
        onUsedUp={handleUsedUp}
        onCook={cookableFood ? handleCook : undefined}
        onClose={() => setEditingItem(null)}
      />

      {/* Delete Confirmation Sheet Modal */}
      <DeleteConfirmSheet
        visible={Boolean(deletingItem)}
        item={deletingItem}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
      />
    </View>
  );
}

function ItemSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  container: {
    flex: 1,
  },
  frame: {
    flex: 1,
  },
  innerFrame: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerWrapper: {
    marginBottom: 8,
  },
  lightStripWrapper: {
    alignItems: 'center',
    marginBottom: 12,
  },
  sortButton: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 28,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
  },
  undoBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    minHeight: 52,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.ink.title,
    flexDirection: 'row',
    alignItems: 'center',
  },
  undoMessage: {
    flex: 1,
    color: colors.white,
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
  cavity: {
    flex: 1,
    position: 'relative',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingVertical: 4,
    paddingBottom: 20,
  },
  separator: {
    height: 10,
  },
});
