// src/domain/insights.ts
// Pure logic that turns the raw item list into advice: what to use first,
// what is already in stock, how long an item usually lasts, and monthly waste.

import { isSameMonth, parseISO } from 'date-fns';
import { daysLeft, getStatus } from './status';
import { CompartmentId, HistoryEntry, Item, SortMode } from './types';

/** Stable identity for "the same food", for catalog and custom items alike. */
export function foodKey(food: { catalogId?: string | null; name: string }): string {
  return food.catalogId || `custom:${food.name.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

export interface Attention {
  /** Still good, inside the reminder window, soonest first. */
  useFirst: Item[];
  /** Past the date. Kept apart so the app never suggests eating these. */
  expired: Item[];
}

export function getAttention(items: Item[], today: Date = new Date()): Attention {
  const sorted = sortItems(items, 'expiry');
  return {
    useFirst: sorted.filter((item) => getStatus(item, today) === 'expiringSoon'),
    expired: sorted.filter((item) => getStatus(item, today) === 'expired'),
  };
}

export interface Stock {
  quantity: number;
  soonestExpiry: string;
}

/** Unexpired stock per food, used to warn before buying or adding duplicates. */
export function getStock(items: Item[], today: Date = new Date()): Map<string, Stock> {
  const stock = new Map<string, Stock>();
  for (const item of items) {
    if (daysLeft(item.expiryDate, today) < 0) continue;
    const key = foodKey(item);
    const current = stock.get(key);
    stock.set(key, {
      quantity: (current?.quantity ?? 0) + item.quantity,
      soonestExpiry:
        current && current.soonestExpiry < item.expiryDate
          ? current.soonestExpiry
          : item.expiryDate,
    });
  }
  return stock;
}

export function sortItems(items: Item[], mode: SortMode): Item[] {
  return [...items].sort((a, b) => {
    const primary =
      mode === 'name'
        ? a.name.localeCompare(b.name)
        : mode === 'added'
          ? b.addedAt.localeCompare(a.addedAt)
          : a.expiryDate.localeCompare(b.expiryDate);
    return primary || a.expiryDate.localeCompare(b.expiryDate) || a.id.localeCompare(b.id);
  });
}

export interface ShelfLifeSuggestion {
  days: number;
  label: string;
}

/** Prefers what the user chose last time over the catalog's typical shelf life. */
export function suggestShelfLife(
  learnedDays: number | undefined,
  catalogDays: number | undefined
): ShelfLifeSuggestion | null {
  if (learnedDays) return { days: learnedDays, label: 'same as last time' };
  if (catalogDays) return { days: catalogDays, label: 'typical' };
  return null;
}

/** The existing entry a new item should top up: same food, place, and date. */
export function findMergeTarget(
  items: Item[],
  input: Pick<Item, 'catalogId' | 'name' | 'compartment' | 'expiryDate' | 'quantity'>
): Item | undefined {
  return items.find(
    (item) =>
      item.compartment === (input.compartment as CompartmentId) &&
      item.expiryDate === input.expiryDate &&
      foodKey(item) === foodKey(input) &&
      item.quantity + input.quantity <= 99
  );
}

export function getMonthTally(
  history: HistoryEntry[],
  today: Date = new Date()
): { used: number; wasted: number } {
  const month = history.filter((entry) => isSameMonth(parseISO(entry.at), today));
  const used = month.filter((entry) => entry.outcome === 'used').length;
  return { used, wasted: month.length - used };
}
