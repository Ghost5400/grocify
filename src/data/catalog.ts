// src/data/catalog.ts
// The food catalog across the 3 compartments, with how long each food keeps.
// Fresh foods (all veggies, plus milk, curd, and bread) cannot be dated past their shelf life.

import { CatalogEntry, CompartmentId } from '../domain/types';
import { singular } from '../utils/words';

export const CATALOG: CatalogEntry[] = [
  // Freezer
  { id: 'ice-cream', name: 'Ice Cream', compartment: 'freezer', imageKey: 'ice-cream', defaultShelfLifeDays: 90 },
  { id: 'green-peas', name: 'Green Peas', compartment: 'freezer', imageKey: 'green-peas', defaultShelfLifeDays: 180 },
  { id: 'frozen-pizza', name: 'Frozen Pizza', compartment: 'freezer', imageKey: 'frozen-pizza', defaultShelfLifeDays: 60 },
  { id: 'french-fries', name: 'French Fries', compartment: 'freezer', imageKey: 'french-fries', defaultShelfLifeDays: 120 },
  { id: 'sweet-corn', name: 'Sweet Corn', compartment: 'freezer', imageKey: 'sweet-corn', defaultShelfLifeDays: 180 },
  { id: 'mixed-berries', name: 'Mixed Berries', compartment: 'freezer', imageKey: 'mixed-berries', defaultShelfLifeDays: 120 },
  { id: 'frozen-paratha', name: 'Frozen Paratha', compartment: 'freezer', imageKey: 'frozen-paratha', defaultShelfLifeDays: 90 },
  { id: 'frozen-chicken', name: 'Frozen Chicken', compartment: 'freezer', imageKey: 'frozen-chicken', defaultShelfLifeDays: 60 },

  // Packed & Miscellaneous
  { id: 'milk', name: 'Milk', compartment: 'packed', imageKey: 'milk', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'eggs', name: 'Eggs', compartment: 'packed', imageKey: 'eggs', defaultShelfLifeDays: 21 },
  { id: 'cheese', name: 'Cheese', compartment: 'packed', imageKey: 'cheese', defaultShelfLifeDays: 14 },
  { id: 'butter', name: 'Butter', compartment: 'packed', imageKey: 'butter', defaultShelfLifeDays: 30 },
  { id: 'curd', name: 'Curd', compartment: 'packed', imageKey: 'curd', defaultShelfLifeDays: 10, isFresh: true },
  { id: 'bread', name: 'Bread', compartment: 'packed', imageKey: 'bread', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'pasta-sauce', name: 'Pasta Sauce', compartment: 'packed', imageKey: 'pasta-sauce', defaultShelfLifeDays: 10 },
  { id: 'cereal', name: 'Cereal', compartment: 'packed', imageKey: 'cereal', defaultShelfLifeDays: 60 },
  { id: 'jam', name: 'Jam', compartment: 'packed', imageKey: 'jam', defaultShelfLifeDays: 45 },
  { id: 'orange-juice', name: 'Orange Juice', compartment: 'packed', imageKey: 'orange-juice', defaultShelfLifeDays: 7 },
  { id: 'paneer', name: 'Paneer', compartment: 'packed', imageKey: 'paneer', defaultShelfLifeDays: 7 },

  // Veggies
  { id: 'tomato', name: 'Tomato', compartment: 'veggies', imageKey: 'tomato', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'brinjal', name: 'Brinjal', compartment: 'veggies', imageKey: 'brinjal', defaultShelfLifeDays: 6, isFresh: true },
  { id: 'broccoli', name: 'Broccoli', compartment: 'veggies', imageKey: 'broccoli', defaultShelfLifeDays: 5, isFresh: true },
  { id: 'carrot', name: 'Carrot', compartment: 'veggies', imageKey: 'carrot', defaultShelfLifeDays: 14, isFresh: true },
  { id: 'capsicum', name: 'Capsicum', compartment: 'veggies', imageKey: 'capsicum', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'cucumber', name: 'Cucumber', compartment: 'veggies', imageKey: 'cucumber', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'lettuce', name: 'Lettuce', compartment: 'veggies', imageKey: 'lettuce', defaultShelfLifeDays: 5, isFresh: true },
  { id: 'spinach', name: 'Spinach', compartment: 'veggies', imageKey: 'spinach', defaultShelfLifeDays: 4, isFresh: true },
  { id: 'cauliflower', name: 'Cauliflower', compartment: 'veggies', imageKey: 'cauliflower', defaultShelfLifeDays: 7, isFresh: true },
  { id: 'green-chilli', name: 'Green Chilli', compartment: 'veggies', imageKey: 'green-chilli', defaultShelfLifeDays: 10, isFresh: true },
  { id: 'onion', name: 'Onion', compartment: 'veggies', imageKey: 'onion', defaultShelfLifeDays: 30, isFresh: true },
  { id: 'potato', name: 'Potato', compartment: 'veggies', imageKey: 'potato', defaultShelfLifeDays: 21, isFresh: true },
  { id: 'cabbage', name: 'Cabbage', compartment: 'veggies', imageKey: 'cabbage', defaultShelfLifeDays: 14, isFresh: true },
  { id: 'okra', name: 'Okra', compartment: 'veggies', imageKey: 'okra', defaultShelfLifeDays: 4, isFresh: true },
  { id: 'mushroom', name: 'Mushroom', compartment: 'veggies', imageKey: 'mushroom', defaultShelfLifeDays: 5, isFresh: true },
  { id: 'coriander', name: 'Coriander', compartment: 'veggies', imageKey: 'coriander', defaultShelfLifeDays: 5, isFresh: true },
  { id: 'ginger', name: 'Ginger', compartment: 'veggies', imageKey: 'ginger', defaultShelfLifeDays: 21, isFresh: true },
  { id: 'garlic', name: 'Garlic', compartment: 'veggies', imageKey: 'garlic', defaultShelfLifeDays: 30, isFresh: true },
  { id: 'lemon', name: 'Lemon', compartment: 'veggies', imageKey: 'lemon', defaultShelfLifeDays: 21, isFresh: true },
];

export const MAX_CUSTOM_NAME_LENGTH = 30;

/**
 * Finds catalog items by name. Without a query, lists one compartment. With one,
 * searches everything unless the compartment is locked.
 */
export function searchCatalog(
  query: string,
  compartment: CompartmentId,
  lockCompartment = false
): CatalogEntry[] {
  const text = query.trim().toLowerCase();
  return CATALOG.filter((entry) => {
    const inCompartment = entry.compartment === compartment;
    if (!text) return inCompartment;
    return (inCompartment || !lockCompartment) && entry.name.toLowerCase().includes(text);
  });
}

/** Tidies typed text into a custom item name; empty when there is nothing usable. */
export function toCustomName(text: string): string {
  const name = text.trim().replace(/\s+/g, ' ').slice(0, MAX_CUSTOM_NAME_LENGTH);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function createCustomEntry(name: string, compartment: CompartmentId): CatalogEntry {
  return { id: '', name, compartment, imageKey: 'custom' };
}

// Other names people type for foods the catalog already knows
const ALIASES: Record<string, string> = {
  aloo: 'potato',
  aubergine: 'brinjal',
  baingan: 'brinjal',
  'bell pepper': 'capsicum',
  berry: 'mixed-berries',
  bhindi: 'okra',
  chicken: 'frozen-chicken',
  cilantro: 'coriander',
  corn: 'sweet-corn',
  dahi: 'curd',
  dhania: 'coriander',
  eggplant: 'brinjal',
  gajar: 'carrot',
  gobi: 'cauliflower',
  'green chili': 'green-chilli',
  'lady finger': 'okra',
  ladyfinger: 'okra',
  matar: 'green-peas',
  palak: 'spinach',
  pea: 'green-peas',
  yoghurt: 'curd',
  yogurt: 'curd',
};

const DESCRIPTIONS = ['fresh', 'organic', 'baby', 'cherry', 'red', 'raw'];

function nameKey(name: string): string {
  return name
    .toLowerCase()
    .split(/[\s-]+/)
    .filter((word) => word && !DESCRIPTIONS.includes(word))
    .map(singular)
    .join(' ');
}

const BY_ID = new Map(CATALOG.map((entry) => [entry.id, entry]));
const BY_NAME = new Map(CATALOG.map((entry) => [nameKey(entry.name), entry]));

/** The catalog food behind an item, including typed names like "Onions" or "Dahi". */
export function findCatalogEntry(food: {
  catalogId?: string | null;
  name: string;
}): CatalogEntry | undefined {
  if (food.catalogId) return BY_ID.get(food.catalogId);
  const key = nameKey(food.name);
  return BY_NAME.get(key) ?? BY_ID.get(ALIASES[key] ?? '');
}

export function getFoodName(foodId: string): string {
  return BY_ID.get(foodId)?.name ?? foodId;
}
