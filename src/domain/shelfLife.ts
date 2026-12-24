// src/domain/shelfLife.ts
// When a food is likely to expire, and the latest date it may be given.

import { addDays, format, parseISO } from 'date-fns';
import { findCatalogEntry } from '../data/catalog';
import { formatDateShort, isDateInPast, ISO_DATE_FORMAT } from '../utils/date';
import { Item } from './types';

export interface ExpiryPlan {
  suggestion: { date: string; note: string } | null;
  /** Fresh foods only: no later date is accepted. Null when the pack decides. */
  latestDate: string | null;
}

const inDays = (from: Date, days: number) => format(addDays(from, days), ISO_DATE_FORMAT);
const keepsFor = (days: number) => `Keeps about ${days} ${days === 1 ? 'day' : 'days'}`;

type Food = Pick<Item, 'name' | 'compartment'> & { catalogId?: string | null };

function findShelfLife(food: Food) {
  const entry = findCatalogEntry(food);
  // Typed "Milk" in the freezer keeps on a different schedule than milk on the shelf
  return entry?.compartment === food.compartment ? entry : undefined;
}

/** For a new item. Fresh foods go by type; for the rest, the last choice wins. */
export function planNewExpiry(food: Food, learnedDays?: number, today = new Date()): ExpiryPlan {
  const entry = findShelfLife(food);
  const typicalDays = entry?.defaultShelfLifeDays;
  if (typicalDays && entry.isFresh) {
    const date = inDays(today, typicalDays);
    return { suggestion: { date, note: keepsFor(typicalDays) }, latestDate: date };
  }
  const days = learnedDays ?? typicalDays;
  if (!days) return { suggestion: null, latestDate: null };
  const note = days === typicalDays ? keepsFor(days) : `Same as last time, ${days} days`;
  return { suggestion: { date: inDays(today, days), note }, latestDate: null };
}

/** For an item already in the fridge: its shelf life counts from the day it was added. */
export function planItemExpiry(item: Item, today = new Date()): ExpiryPlan {
  const entry = findShelfLife(item);
  const days = entry?.defaultShelfLifeDays;
  if (!days) return { suggestion: null, latestDate: null };
  const date = inDays(parseISO(item.addedAt), days);
  return {
    suggestion: isDateInPast(date, today) ? null : { date, note: keepsFor(days) },
    // Dates saved before this limit existed stay valid, but cannot move later
    latestDate: entry.isFresh ? (date > item.expiryDate ? date : item.expiryDate) : null,
  };
}

/** Why a chosen date cannot be saved, or null when it can. */
export function getExpiryError(
  date: string,
  latestDate: string | null,
  today = new Date()
): string | null {
  if (!date) return null;
  if (isDateInPast(date, today)) return 'Pick today or a later date';
  if (latestDate && date > latestDate) return `Pick ${formatDateShort(latestDate)} or sooner`;
  return null;
}
