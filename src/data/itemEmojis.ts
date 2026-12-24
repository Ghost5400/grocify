// src/data/itemEmojis.ts
// Central emoji dictionary and resolver for GROCIFY food items.

import { CompartmentId } from '../domain/types';
import { singular } from '../utils/words';

export const ITEM_EMOJI_MAP: Record<string, string> = {
  // Freezer
  'ice-cream': '🍨',
  'green-peas': '🫛',
  'frozen-pizza': '🍕',
  'french-fries': '🍟',
  'sweet-corn': '🌽',
  'mixed-berries': '🫐',
  'frozen-paratha': '🫓',
  'frozen-chicken': '🍗',

  // Packed & Miscellaneous
  'milk': '🥛',
  'eggs': '🥚',
  'cheese': '🧀',
  'butter': '🧈',
  'curd': '🥣',
  'bread': '🍞',
  'pasta-sauce': '🥫',
  'cereal': '🥣',
  'jam': '🍯',
  'orange-juice': '🧃',
  'paneer': '🧀',

  // Veggies
  'tomato': '🍅',
  'brinjal': '🍆',
  'broccoli': '🥦',
  'carrot': '🥕',
  'capsicum': '🫑',
  'cucumber': '🥒',
  'lettuce': '🥬',
  'spinach': '🥗',
  'cauliflower': '🥦',
  'green-chilli': '🌶️',
  'onion': '🧅',
  'potato': '🥔',
  'cabbage': '🥬',
  'okra': '🫛',
  'mushroom': '🍄',
  'coriander': '🌿',
  'ginger': '🫚',
  'garlic': '🧄',
  'lemon': '🍋',
};

// First match wins, so list dishes and forms (juice, sauce) before their ingredients.
const KEYWORD_EMOJIS: [string[], string][] = [
  [['juice'], '🧃'],
  [['sauce', 'ketchup', 'can'], '🥫'],
  [['jam', 'honey'], '🍯'],
  [['pizza'], '🍕'],
  [['fry'], '🍟'],
  [['paratha', 'roti', 'naan', 'chapati'], '🫓'],
  [['icecream', 'ice', 'kulfi'], '🍨'],
  [['cake', 'pastry'], '🍰'],
  [['cookie', 'biscuit'], '🍪'],
  [['chocolate'], '🍫'],
  [['cheese', 'paneer'], '🧀'],
  [['peanut', 'nut', 'almond', 'cashew'], '🥜'],
  [['butter', 'ghee'], '🧈'],
  [['curd', 'yogurt', 'yoghurt', 'cereal', 'oat'], '🥣'],
  [['milk'], '🥛'],
  [['egg'], '🥚'],
  [['bread', 'toast', 'loaf', 'bun'], '🍞'],
  [['rice', 'biryani'], '🍚'],
  [['pasta', 'noodle'], '🍝'],
  [['chicken', 'meat', 'beef', 'pork', 'mutton'], '🍗'],
  [['prawn', 'shrimp'], '🦐'],
  [['fish', 'salmon', 'tuna'], '🐟'],
  [['tomato'], '🍅'],
  [['brinjal', 'eggplant', 'aubergine'], '🍆'],
  [['broccoli', 'cauliflower'], '🥦'],
  [['carrot'], '🥕'],
  [['chilli', 'chili'], '🌶️'],
  [['capsicum', 'pepper'], '🫑'],
  [['cucumber'], '🥒'],
  [['lettuce', 'cabbage'], '🥬'],
  [['spinach', 'salad'], '🥗'],
  [['pea'], '🫛'],
  [['corn'], '🌽'],
  [['potato'], '🥔'],
  [['onion'], '🧅'],
  [['garlic'], '🧄'],
  [['ginger'], '🫚'],
  [['mushroom'], '🍄'],
  [['coriander', 'cilantro', 'mint', 'basil', 'herb'], '🌿'],
  [['okra', 'bhindi'], '🫛'],
  [['avocado'], '🥑'],
  [['pineapple'], '🍍'],
  [['apple'], '🍎'],
  [['banana'], '🍌'],
  [['orange', 'citrus'], '🍊'],
  [['lemon', 'lime'], '🍋'],
  [['strawberry'], '🍓'],
  [['berry', 'blueberry', 'raspberry'], '🫐'],
  [['grape'], '🍇'],
  [['watermelon', 'melon'], '🍉'],
  [['mango'], '🥭'],
  [['peach'], '🍑'],
  [['pear'], '🍐'],
];

/**
 * Resolves a food item name or catalog ID to an emoji.
 */
export function getItemEmoji(
  nameOrId: string,
  compartment?: CompartmentId
): string {
  if (!nameOrId) {
    return getCompartmentFallbackEmoji(compartment);
  }

  const normalized = nameOrId
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');

  if (ITEM_EMOJI_MAP[normalized]) {
    return ITEM_EMOJI_MAP[normalized];
  }

  // Match whole words, so "rice" is not ice cream and "peanuts" are not peas
  const words = normalized.split('-').map(singular);
  const match = KEYWORD_EMOJIS.find(([keywords]) =>
    keywords.some((keyword) => words.includes(keyword))
  );
  if (match) return match[1];

  return getCompartmentFallbackEmoji(compartment);
}

function getCompartmentFallbackEmoji(compartment?: CompartmentId): string {
  switch (compartment) {
    case 'freezer':
      return '🧊';
    case 'packed':
      return '📦';
    case 'veggies':
      return '🥬';
    default:
      return '🍽️';
  }
}
