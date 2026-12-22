// src/store/fridgeStore.ts
// Persisted Zustand store for Grocify inventory and settings.

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { findMergeTarget, foodKey, sortItems } from '../domain/insights';
import { CompartmentId, CompartmentSummary, HistoryEntry, Item, Settings } from '../domain/types';
import { daysLeft, getStatus } from '../domain/status';
import { notificationsService } from '../services/notifications';
import { storageAdapter } from '../services/storage';
import { generateId } from '../utils/id';

export interface FridgeState {
  items: Item[];
  settings: Settings;
  history: HistoryEntry[];
  learnedShelfLife: Record<string, number>; // foodKey -> days chosen last time
  hydrated: boolean;
  addItem: (input: Omit<Item, 'id' | 'addedAt' | 'notificationId'>) => Promise<Item>;
  updateItem: (
    id: string,
    patch: Partial<Pick<Item, 'quantity' | 'expiryDate' | 'reminderDays'>>
  ) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  finishItem: (id: string) => Promise<void>;
  restoreItem: (item: Item) => Promise<void>;
  setDefaultReminderDays: (days: number) => void;
  setSoundOff: (soundOff: boolean) => void;
  markWelcomeSeen: () => void;
  setHasPromptedNotificationPermission: (prompted: boolean) => void;
  reconcileNotifications: () => Promise<void>;
  setHydrated: (hydrated: boolean) => void;
  resetAllForDev: () => void;
  seedSampleItemsForDev: (sampleItems: Item[]) => void;
}

const initialSettings: Settings = {
  defaultReminderDays: 2,
  hasSeenWelcome: false,
  hasPromptedNotificationPermission: false,
};

const HISTORY_LIMIT = 500;

function logOutcome(
  history: HistoryEntry[],
  item: Item,
  outcome: HistoryEntry['outcome']
): HistoryEntry[] {
  const entry = { itemId: item.id, name: item.name, outcome, at: new Date().toISOString() };
  return [entry, ...history].slice(0, HISTORY_LIMIT);
}

export const useFridgeStore = create<FridgeState>()(
  persist(
    (set, get) => ({
      items: [],
      settings: initialSettings,
      history: [],
      learnedShelfLife: {},
      hydrated: false,

      addItem: async (input) => {
        // Remember the shelf life the user picked, to suggest it next time
        const chosenDays = daysLeft(input.expiryDate);
        if (chosenDays > 0) {
          set((state) => ({
            learnedShelfLife: { ...state.learnedShelfLife, [foodKey(input)]: chosenDays },
          }));
        }

        // Same food with the same date is one entry, not two rows
        const existing = findMergeTarget(get().items, input);
        if (existing) {
          await get().updateItem(existing.id, {
            quantity: existing.quantity + input.quantity,
            reminderDays: input.reminderDays,
          });
          return get().items.find((item) => item.id === existing.id) ?? existing;
        }

        const id = generateId();
        const addedAt = new Date().toISOString();

        const newItem: Item = {
          ...input,
          id,
          addedAt,
          notificationId: null,
        };

        // Attempt scheduling reminder
        const notificationId = await notificationsService.scheduleItemReminder(newItem);
        newItem.notificationId = notificationId;

        set((state) => ({
          items: [newItem, ...state.items],
        }));

        return newItem;
      },

      updateItem: async (id, patch) => {
        const existingItem = get().items.find((item) => item.id === id);
        if (!existingItem) return;

        const updatedItem: Item = {
          ...existingItem,
          ...patch,
        };

        // Reschedule reminder if expiry or reminderDays changed
        let notificationId = existingItem.notificationId;
        if (
          (patch.expiryDate && patch.expiryDate !== existingItem.expiryDate) ||
          (patch.reminderDays !== undefined && patch.reminderDays !== existingItem.reminderDays)
        ) {
          if (existingItem.notificationId) {
            await notificationsService.cancelItemReminder(existingItem.notificationId);
          }
          notificationId = await notificationsService.scheduleItemReminder(updatedItem);
        }

        updatedItem.notificationId = notificationId;

        set((state) => ({
          items: state.items.map((item) => (item.id === id ? updatedItem : item)),
        }));
      },

      removeItem: async (id) => {
        const existingItem = get().items.find((item) => item.id === id);
        if (existingItem?.notificationId) {
          await notificationsService.cancelItemReminder(existingItem.notificationId);
        }

        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          // Clearing out something past its date means it was wasted
          history:
            existingItem && getStatus(existingItem) === 'expired'
              ? logOutcome(state.history, existingItem, 'wasted')
              : state.history,
        }));
      },

      finishItem: async (id) => {
        const existingItem = get().items.find((item) => item.id === id);
        if (!existingItem) return;
        if (existingItem.notificationId) {
          await notificationsService.cancelItemReminder(existingItem.notificationId);
        }
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          history: logOutcome(state.history, existingItem, 'used'),
        }));
      },

      restoreItem: async (item) => {
        if (get().items.some((current) => current.id === item.id)) return;
        const notificationId = await notificationsService.scheduleItemReminder(item);
        set((state) => ({
          items: [{ ...item, notificationId }, ...state.items],
          history: state.history.filter((entry) => entry.itemId !== item.id),
        }));
      },

      setSoundOff: (soundOff) => {
        set((state) => ({ settings: { ...state.settings, soundOff } }));
      },

      setDefaultReminderDays: (defaultReminderDays) => {
        set((state) => ({ settings: { ...state.settings, defaultReminderDays } }));
      },

      markWelcomeSeen: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            hasSeenWelcome: true,
          },
        }));
      },

      setHasPromptedNotificationPermission: (prompted: boolean) => {
        set((state) => ({
          settings: {
            ...state.settings,
            hasPromptedNotificationPermission: prompted,
          },
        }));
      },

      reconcileNotifications: async () => {
        const currentItems = get().items;
        const updatedItems = await notificationsService.reconcileAll(currentItems);
        set({ items: updatedItems });
      },

      setHydrated: (hydrated: boolean) => {
        set({ hydrated });
      },

      resetAllForDev: () => {
        set({
          items: [],
          settings: initialSettings,
          history: [],
          learnedShelfLife: {},
        });
      },

      seedSampleItemsForDev: (sampleItems: Item[]) => {
        set({
          items: sampleItems,
        });
      },
    }),
    {
      name: 'grocify-store',
      storage: createJSONStorage(() => storageAdapter),
      version: 1,
      migrate: (persistedState: unknown, _version: number) => {
        return persistedState as FridgeState;
      },
      partialize: (state) => ({
        items: state.items,
        settings: state.settings,
        history: state.history,
        learnedShelfLife: state.learnedShelfLife,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

// Selectors
export function selectItemsByCompartment(items: Item[], compartmentId: CompartmentId): Item[] {
  return sortItems(
    items.filter((item) => item.compartment === compartmentId),
    'expiry'
  );
}

export function selectTotalCount(items: Item[]): number {
  return items.length;
}

export function selectCompartmentSummary(
  items: Item[],
  compartmentId: CompartmentId,
  today: Date = new Date()
): CompartmentSummary {
  const compartmentItems = items.filter((item) => item.compartment === compartmentId);
  let expiringSoonCount = 0;
  let expiredCount = 0;

  for (const item of compartmentItems) {
    const status = getStatus(item, today);
    if (status === 'expiringSoon') {
      expiringSoonCount += 1;
    } else if (status === 'expired') {
      expiredCount += 1;
    }
  }

  return {
    count: compartmentItems.length,
    expiringSoonCount,
    expiredCount,
  };
}
