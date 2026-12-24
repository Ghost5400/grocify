// src/features/desktop/AddPanel.tsx
// Adding without leaving the fridge: pick a food, set the date, done.

import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { Search } from 'lucide-react-native';
import { ItemImage } from '@/components/ItemImage';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TextButton } from '@/components/TextButton';
import { createCustomEntry, searchCatalog, toCustomName } from '@/data/catalog';
import { COMPARTMENTS } from '@/data/compartments';
import { foodKey, getStock } from '@/domain/insights';
import { planNewExpiry } from '@/domain/shelfLife';
import { CatalogEntry, CompartmentId } from '@/domain/types';
import { FLOAT } from '@/effects/motions';
import { playSound } from '@/effects/sound';
import { deliver, measure } from '@/effects/stage';
import { CompartmentChipSelector } from '@/features/add-item/CompartmentChipSelector';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, compartmentTheme, radius, spacing, typography } from '@/theme/tokens';
import { formatDateShort } from '@/utils/date';
import { isComplete, ItemFields, ItemFieldValues } from './ItemFields';
import { PanelHeader } from './PanelHeader';
import { NO_OUTLINE, webState } from './webState';

export interface AddPanelProps {
  initialCompartment: CompartmentId;
  onClose: () => void;
  onAdded: () => void;
}

export function AddPanel({ initialCompartment, onClose, onAdded }: AddPanelProps) {
  const [entry, setEntry] = useState<CatalogEntry | null>(null);

  if (entry) {
    return (
      <AddDetails entry={entry} onBack={() => setEntry(null)} onClose={onClose} onAdded={onAdded} />
    );
  }
  return <Picker initialCompartment={initialCompartment} onPick={setEntry} onClose={onClose} />;
}

interface PickerProps {
  initialCompartment: CompartmentId;
  onPick: (entry: CatalogEntry) => void;
  onClose: () => void;
}

function Picker({ initialCompartment, onPick, onClose }: PickerProps) {
  const reduceMotion = useReducedMotion();
  const [compartment, setCompartment] = useState(initialCompartment);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const items = useFridgeStore((state) => state.items);
  const stock = useMemo(() => getStock(items), [items]);

  const results = searchCatalog(query, compartment);
  const customName = toCustomName(query);
  const isKnown = results.some((entry) => entry.name.toLowerCase() === customName.toLowerCase());
  const addCustom = () => onPick(createCustomEntry(customName, compartment));

  const handleSubmit = () => {
    if (results[0] && customName) onPick(results[0]);
    else if (customName) addCustom();
  };

  return (
    <View style={styles.panel}>
      <View style={styles.pickerTop}>
        <PanelHeader
          title="Add item"
          brushColor={compartmentTheme[compartment].accent}
          onClose={onClose}
        />
        <View style={[styles.search, focused && styles.searchFocused]}>
          <Search size={20} color={colors.ink.label} strokeWidth={2} />
          <TextInput
            testID="add-panel-search"
            autoFocus
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={handleSubmit}
            placeholder="Search or type a new item"
            placeholderTextColor={colors.placeholder}
            accessibilityLabel="Search items"
            autoCorrect={false}
            style={[typography.body, styles.searchInput, NO_OUTLINE]}
          />
        </View>
        <CompartmentChipSelector selectedCompartment={compartment} onSelect={setCompartment} />
      </View>

      <ScrollView contentContainerStyle={styles.grid} keyboardShouldPersistTaps="handled">
        {results.map((entry, index) => {
          const have = stock.get(foodKey({ catalogId: entry.id, name: entry.name }));
          return (
            <Animated.View
              key={entry.id}
              entering={
                reduceMotion
                  ? undefined
                  : FadeInDown.delay(120 + index * 35)
                      .springify()
                      .damping(13)
              }
              style={styles.tileSlot}
            >
              <Pressable
                testID={`add-panel-${entry.id}`}
                onPress={() => {
                  playSound('note', index);
                  onPick(entry);
                }}
                accessibilityRole="button"
                accessibilityLabel={
                  have ? `Add ${entry.name}, you have ${have.quantity}` : `Add ${entry.name}`
                }
                style={webState(({ hovered, focused }) => [
                  styles.tile,
                  { backgroundColor: compartmentTheme[entry.compartment].tint },
                  (hovered || focused) && styles.tileActive,
                ])}
              >
                {
                  (({ hovered }: { hovered?: boolean }) => (
                    <>
                      <Animated.View style={hovered && !reduceMotion && FLOAT}>
                        <ItemImage
                          name={entry.name}
                          compartment={entry.compartment}
                          catalogId={entry.id}
                          size={52}
                        />
                      </Animated.View>
                      <Text style={[typography.label, styles.tileName]} numberOfLines={2}>
                        {entry.name}
                      </Text>
                      {have && (
                        <Text style={[typography.caption, styles.tileStock]}>
                          Have {have.quantity}
                        </Text>
                      )}
                    </>
                  )) as (state: { pressed: boolean }) => React.ReactNode
                }
              </Pressable>
            </Animated.View>
          );
        })}
        {customName && !isKnown ? (
          <View style={styles.custom}>
            {results.length === 0 && (
              <Text style={[typography.body, styles.helper]}>
                Not in the list. Add it as your own item to {COMPARTMENTS[compartment].shortName}.
              </Text>
            )}
            <PrimaryButton
              testID="add-panel-custom"
              label={`Add “${customName}”`}
              variant="none"
              onPress={addCustom}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

interface AddDetailsProps {
  entry: CatalogEntry;
  onBack: () => void;
  onClose: () => void;
  onAdded: () => void;
}

function AddDetails({ entry, onBack, onClose, onAdded }: AddDetailsProps) {
  const reduceMotion = useReducedMotion();
  const items = useFridgeStore((state) => state.items);
  const learned = useFridgeStore((state) => state.learnedShelfLife);
  const defaultReminderDays = useFridgeStore((state) => state.settings.defaultReminderDays);
  const addItem = useFridgeStore((state) => state.addItem);

  const key = foodKey({ catalogId: entry.id, name: entry.name });
  const have = getStock(items).get(key);
  const [plan] = useState(() => planNewExpiry({ ...entry, catalogId: entry.id }, learned[key]));
  const [values, setValues] = useState<ItemFieldValues>({
    quantity: 1,
    expiryDate: plan.suggestion?.date ?? '',
    reminderDays: defaultReminderDays,
  });

  const previewRef = useRef<View>(null);
  const isSaving = useRef(false);

  const handleAdd = async () => {
    if (isSaving.current) return;
    isSaving.current = true;
    const from = reduceMotion ? null : await measure(previewRef.current);
    await deliver(key, entry, from, async () => {
      const item = await addItem({
        ...values,
        catalogId: entry.id || null,
        name: entry.name,
        compartment: entry.compartment,
        imageKey: entry.imageKey,
      });
      onAdded();
      return item;
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.details} showsVerticalScrollIndicator={false}>
      <PanelHeader
        title={entry.name}
        brushColor={compartmentTheme[entry.compartment].accent}
        onClose={onClose}
      />
      <View style={styles.detailsPreview}>
        <View ref={previewRef} collapsable={false}>
          <Animated.View style={!reduceMotion && FLOAT}>
            <ItemImage
              name={entry.name}
              compartment={entry.compartment}
              catalogId={entry.id}
              size={92}
            />
          </Animated.View>
        </View>
        <Text style={[typography.body, styles.helper, styles.detailsText]}>
          Goes in {COMPARTMENTS[entry.compartment].shortName}.
          {have
            ? ` You already have ${have.quantity}, good until ${formatDateShort(have.soonestExpiry)}.`
            : ''}
        </Text>
      </View>
      <ItemFields foodName={entry.name} values={values} onChange={setValues} plan={plan} />
      <PrimaryButton
        testID="add-panel-save"
        label="Add to fridge"
        variant="check"
        disabled={!isComplete(values, plan)}
        onPress={handleAdd}
      />
      <TextButton label="Choose something else" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
  },
  pickerTop: {
    padding: spacing.xxl,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  search: {
    height: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.field.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  searchFocused: {
    borderColor: colors.brand.forest,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.ink.title,
  },
  grid: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tileSlot: {
    width: '31%',
  },
  tile: {
    minHeight: 112,
    padding: spacing.sm,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tileActive: {
    boxShadow: `0 0 0 2px ${colors.brand.forest}`,
  },
  tileName: {
    color: colors.ink.title,
    textAlign: 'center',
  },
  tileStock: {
    color: colors.ink.helper,
  },
  custom: {
    width: '100%',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  helper: {
    color: colors.ink.helper,
  },
  details: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  detailsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  detailsText: {
    flex: 1,
  },
});
