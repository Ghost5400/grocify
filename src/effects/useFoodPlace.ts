// src/effects/useFoodPlace.ts
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { placeFood, useStage } from './stage';

/** Lets effects find this food on screen, and hides it while it is on stage. */
export function useFoodPlace(itemId: string | null) {
  const ref = useRef<View>(null);
  const isAway = useStage((state) => itemId !== null && state.away.includes(itemId));
  useEffect(() => {
    if (itemId === null || !ref.current) return;
    return placeFood(itemId, ref.current);
  }, [itemId]);
  return { ref, isAway };
}
