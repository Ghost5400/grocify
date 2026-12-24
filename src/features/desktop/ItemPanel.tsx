// src/features/desktop/ItemPanel.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusBadge } from '@/components/StatusBadge';
import { TextButton } from '@/components/TextButton';
import { getCookableFood } from '@/domain/recipes';
import { planItemExpiry } from '@/domain/shelfLife';
import { Item } from '@/domain/types';
import { LivingFood } from '@/effects/LivingFood';
import { playSound } from '@/effects/sound';
import { useFridgeStore } from '@/store/fridgeStore';
import { colors, compartmentTheme, radius, spacing } from '@/theme/tokens';
import { Food } from './Food';
import { isComplete, ItemFields, ItemFieldValues } from './ItemFields';
import { PanelHeader } from './PanelHeader';

export interface ItemPanelProps {
  item: Item;
  onClose: () => void;
  onUsedUp: (item: Item) => void;
  onRemove: (item: Item) => void;
  onCook: (foodId: string) => void;
}

/** Mount with key={item.id} so switching items starts from that item's values. */
export function ItemPanel({ item, onClose, onUsedUp, onRemove, onCook }: ItemPanelProps) {
  const updateItem = useFridgeStore((state) => state.updateItem);
  const [values, setValues] = useState<ItemFieldValues>({
    quantity: item.quantity,
    expiryDate: item.expiryDate,
    reminderDays: item.reminderDays,
  });

  const plan = planItemExpiry(item);
  const items = useFridgeStore((state) => state.items);
  const cookableFood = getCookableFood(item, items);

  const handleSave = async () => {
    playSound('save');
    await updateItem(item.id, values);
    onClose();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PanelHeader
        title={item.name}
        brushColor={compartmentTheme[item.compartment].accent}
        onClose={onClose}
      />
      <View style={styles.preview}>
        {/* Its mood follows the date you pick */}
        <LivingFood item={{ ...item, ...values }} size={92} isAwake>
          <Food item={{ ...item, ...values }} size={92} />
        </LivingFood>
        <StatusBadge expiryDate={values.expiryDate} reminderDays={values.reminderDays} />
      </View>
      <ItemFields foodName={item.name} values={values} onChange={setValues} plan={plan} />
      <PrimaryButton
        testID="panel-save"
        label="Save"
        variant="check"
        disabled={!isComplete(values, plan)}
        onPress={handleSave}
      />
      {cookableFood && (
        <TextButton
          testID="panel-cook"
          label={`Cook with ${item.name.toLowerCase()}`}
          color={colors.status.expiringSoon.fg}
          style={styles.cook}
          onPress={() => onCook(cookableFood)}
        />
      )}
      <View style={styles.secondary}>
        <TextButton
          testID="panel-used-up"
          label="Used it up"
          color={colors.brand.forest}
          onPress={() => onUsedUp(item)}
        />
        <TextButton
          testID="panel-remove"
          label="Remove"
          color={colors.status.expired.fg}
          onPress={() => onRemove(item)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cook: {
    minHeight: 48,
    borderRadius: radius.full,
    backgroundColor: colors.status.expiringSoon.bg,
  },
  secondary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
