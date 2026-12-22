// src/effects/useFoodMoments.ts
// What happens to food, with the show that goes with it. Shared by phone and laptop.

import { useCallback } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { getAttention } from '@/domain/insights';
import { Item } from '@/domain/types';
import { useFridgeStore } from '@/store/fridgeStore';
import { playSound } from './sound';
import { centerRect, measureFood, useStage } from './stage';

const SCENE_MS = { eat: 640, toss: 380 };
const CELEBRATE_AFTER_MS = 700;

function urgentCount(): number {
  const { useFirst, expired } = getAttention(useFridgeStore.getState().items);
  return useFirst.length + expired.length;
}

/** Clearing the last urgent item is the app's whole point, so make a fuss. */
function celebrateIfAllClear(before: number) {
  if (before === 0 || urgentCount() > 0) return;
  setTimeout(() => {
    playSound('fanfare');
    useStage.getState().play({ kind: 'confetti' });
  }, CELEBRATE_AFTER_MS);
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useFoodMoments() {
  const reduceMotion = useReducedMotion();
  const finishItem = useFridgeStore((state) => state.finishItem);
  const removeItem = useFridgeStore((state) => state.removeItem);
  const restoreItem = useFridgeStore((state) => state.restoreItem);

  /** Plays the scene in the food's own spot, and only then closes the gap on the shelf. */
  const perform = useCallback(
    async (item: Item, kind: 'eat' | 'toss', save: (id: string) => Promise<void>) => {
      const { away, setAway, play } = useStage.getState();
      if (away.includes(item.id)) return; // already on its way out
      const before = urgentCount();
      setAway(item.id, true);
      const from = (await measureFood(item.id)) ?? centerRect();
      playSound(kind === 'eat' ? 'munch' : 'toss');
      play({ kind, sprite: item, from });
      if (!reduceMotion) await wait(SCENE_MS[kind]);
      await save(item.id);
      setAway(item.id, false);
      celebrateIfAllClear(before);
    },
    [reduceMotion]
  );

  const eat = useCallback((item: Item) => perform(item, 'eat', finishItem), [finishItem, perform]);
  const toss = useCallback(
    (item: Item) => perform(item, 'toss', removeItem),
    [perform, removeItem]
  );
  const putBack = useCallback(
    async (item: Item) => {
      playSound('undo');
      await restoreItem(item);
    },
    [restoreItem]
  );

  return { eat, toss, putBack };
}
