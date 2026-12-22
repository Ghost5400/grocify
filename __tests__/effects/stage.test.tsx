import React from 'react';
import { Text, View } from 'react-native';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import { addDays, format } from 'date-fns';
import * as Reanimated from 'react-native-reanimated';
import { Item } from '@/domain/types';
import { LivingFood } from '@/effects/LivingFood';
import { deliver, measureFood, placeFood, takeDelivery, useStage } from '@/effects/stage';
import { StageLayer } from '@/effects/StageLayer';
import { useFoodMoments } from '@/effects/useFoodMoments';
import { useFridgeStore } from '@/store/fridgeStore';
import { ISO_DATE_FORMAT } from '@/utils/date';

const food = (id: string, days: number): Item => ({
  id,
  catalogId: id,
  name: id,
  compartment: 'packed',
  imageKey: 'custom',
  quantity: 1,
  expiryDate: format(addDays(new Date(), days), ISO_DATE_FORMAT),
  reminderDays: 2,
  notificationId: null,
  addedAt: '2026-10-10T00:00:00.000Z',
});

const viewAt = (x: number, width = 50) =>
  ({
    measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) =>
      cb(x, 0, width, 50),
  }) as unknown as View;

const store = () => useFridgeStore.getState();
const kinds = () => useStage.getState().effects.map((effect) => effect.kind);

describe('food moments', () => {
  beforeEach(() => {
    store().resetAllForDev();
    useStage.setState({ effects: [], away: [] });
  });
  afterEach(() => jest.restoreAllMocks());

  it('finds food on the newest visible screen, skipping hidden ones', async () => {
    const leaveHome = placeFood('milk', viewAt(10));
    const leaveList = placeFood('milk', viewAt(20));
    const leaveHidden = placeFood('milk', viewAt(30, 0));
    expect((await measureFood('milk'))?.x).toBe(20);
    leaveList();
    expect((await measureFood('milk'))?.x).toBe(10);
    leaveHome();
    leaveHidden();
    expect(await measureFood('milk')).toBeNull();
  });

  it('eats an item once even when asked twice, then celebrates the last urgent one', async () => {
    store().seedSampleItemsForDev([food('milk', 1), food('jam', 40)]);
    const { result } = await renderHook(() => useFoodMoments());
    await act(async () => {
      await Promise.all([
        result.current.eat(store().items[0]!),
        result.current.eat(store().items[0]!),
      ]);
    });
    expect(kinds()).toEqual(['eat']);
    expect(store().items.map((item) => item.id)).toEqual(['jam']);
    expect(store().history).toHaveLength(1);
    expect(useStage.getState().away).toEqual([]);
    await waitFor(() => expect(kinds()).toContain('confetti'), { timeout: 2000 });
  });

  it('does not celebrate while something urgent is left', async () => {
    store().seedSampleItemsForDev([food('milk', 1), food('curd', -1)]);
    const { result } = await renderHook(() => useFoodMoments());
    await act(async () => result.current.toss(store().items[1]!));
    await new Promise((resolve) => setTimeout(resolve, 800));
    expect(kinds()).toEqual(['toss']);
  });

  it('saves a delivered item even when its shelf cannot be found', async () => {
    const save = jest.fn().mockResolvedValue({ id: 'nowhere' });
    await deliver('rice', food('rice', 9), { x: 0, y: 0, width: 9, height: 9 }, save);
    expect(save).toHaveBeenCalledTimes(1);
    expect(kinds()).toEqual([]);
    expect(takeDelivery('rice')).toBe(false);
  });

  it('gives urgent food something to say, and fresh food nothing', async () => {
    const say = async (days: number) => {
      const view = await render(
        <LivingFood item={food('milk', days)} size={60} isAwake isPlaced>
          <Text>food</Text>
        </LivingFood>
      );
      const words = [
        'Let me go…',
        "Today's the day!",
        'Eat me by tomorrow!',
        'Use me soon!',
      ].filter((text) => screen.queryByText(text));
      await view.unmount();
      return words;
    };
    expect(await say(-1)).toEqual(['Let me go…']);
    expect(await say(0)).toEqual(["Today's the day!"]);
    expect(await say(1)).toEqual(['Eat me by tomorrow!']);
    expect(await say(2)).toEqual(['Use me soon!']);
    expect(await say(30)).toEqual([]);
  });

  it('skips the show, but not the result, when motion is reduced', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true);
    store().seedSampleItemsForDev([food('milk', 1)]);
    const { result } = await renderHook(() => useFoodMoments());
    await act(async () => result.current.eat(store().items[0]!));
    expect(store().items).toHaveLength(0);
    await render(<StageLayer />);
    await waitFor(() => expect(kinds()).toEqual([]));
  });
});
