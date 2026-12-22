// src/effects/stage.ts
// Lets any screen play a moment (food eaten, tossed, delivered) on a layer above the app.

import { Dimensions, View } from 'react-native';
import { create } from 'zustand';
import { CompartmentId } from '@/domain/types';
import { playSound } from './sound';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Sprite {
  name: string;
  compartment: CompartmentId;
  catalogId?: string | null;
}

export type Effect =
  | { id: number; kind: 'eat'; sprite: Sprite; from: Rect }
  | { id: number; kind: 'toss'; sprite: Sprite; from: Rect }
  | { id: number; kind: 'fly'; sprite: Sprite; from: Rect; to: Rect }
  | { id: number; kind: 'confetti' };

type NewEffect = Effect extends infer E ? (E extends Effect ? Omit<E, 'id'> : never) : never;

interface StageState {
  effects: Effect[];
  /** Food that is on stage right now, so its place on the shelf looks empty. */
  away: string[];
  setAway: (itemId: string, isAway: boolean) => void;
  play: (effect: NewEffect) => void;
  finish: (id: number) => void;
}

let nextId = 1;

export const useStage = create<StageState>((set) => ({
  effects: [],
  away: [],
  setAway: (itemId, isAway) =>
    set((state) => ({
      away: isAway ? [...state.away, itemId] : state.away.filter((id) => id !== itemId),
    })),
  play: (effect) =>
    set((state) => ({ effects: [...state.effects, { ...effect, id: nextId++ } as Effect] })),
  finish: (id) => set((state) => ({ effects: state.effects.filter((e) => e.id !== id) })),
}));

// Where each food stands. Stacked screens can show the same item, newest last.
const places = new Map<string, View[]>();

/** Marks a view as this item's food. Returns the clean-up. */
export function placeFood(itemId: string, view: View): () => void {
  places.set(itemId, [...(places.get(itemId) ?? []), view]);
  return () => {
    const rest = (places.get(itemId) ?? []).filter((other) => other !== view);
    if (rest.length > 0) places.set(itemId, rest);
    else places.delete(itemId);
  };
}

const MEASURE_TIMEOUT_MS = 120;

export function measure(view: View | null | undefined): Promise<Rect | null> {
  return new Promise((resolve) => {
    if (!view?.measureInWindow) {
      resolve(null);
      return;
    }
    const timer = setTimeout(() => resolve(null), MEASURE_TIMEOUT_MS);
    view.measureInWindow((x, y, width, height) => {
      clearTimeout(timer);
      resolve(width > 0 ? { x, y, width, height } : null);
    });
  });
}

export async function measureFood(itemId: string): Promise<Rect | null> {
  for (const view of [...(places.get(itemId) ?? [])].reverse()) {
    const rect = await measure(view); // hidden screens measure as nothing
    if (rect) return rect;
  }
  return null;
}

/** For food that is off screen: the middle of the window. */
export function centerRect(size = 90): Rect {
  const { width, height } = Dimensions.get('window');
  return { x: (width - size) / 2, y: (height - size) / 2, width: size, height: size };
}

// Food that is flying to its shelf waits, unseen, until it lands
const deliveries = new Set<string>();

export function takeDelivery(key: string): boolean {
  return deliveries.delete(key);
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Saves a new item, then flies it from the panel to wherever it now stands. */
export async function deliver(
  key: string,
  sprite: Sprite,
  from: Rect | null,
  save: () => Promise<{ id: string }>
): Promise<void> {
  if (from) deliveries.add(key);
  const { id } = await save();
  await nextFrame();
  await nextFrame();
  deliveries.delete(key);
  const to = await measureFood(id);
  if (!from || !to) {
    playSound('land');
    return;
  }
  playSound('whoosh');
  useStage.getState().play({ kind: 'fly', sprite, from, to });
}
