jest.setTimeout(20000);

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { addDays, format } from 'date-fns';
import RecipesScreen from '../../../app/recipes';
import { Item } from '@/domain/types';
import { useFridgeStore } from '@/store/fridgeStore';
import { ISO_DATE_FORMAT } from '@/utils/date';

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn(), canGoBack: () => true, replace: jest.fn() }),
  useLocalSearchParams: () => mockParams,
}));

const food = (id: string, name: string, days: number): Item => ({
  id,
  catalogId: id,
  name,
  compartment: 'veggies',
  imageKey: id,
  quantity: 1,
  expiryDate: format(addDays(new Date(), days), ISO_DATE_FORMAT),
  reminderDays: 2,
  notificationId: null,
  addedAt: '2026-10-10T00:00:00.000Z',
});
const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));
const stock = (...items: Item[]) => useFridgeStore.getState().seedSampleItemsForDev(items);

describe('RecipesScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockParams = {};
    stock(food('carrot', 'Carrot', 1), food('milk', 'Milk', 9), food('potato', 'Potato', 9));
  });

  it('leads with what rescues expiring food, and opens it', async () => {
    await render(<RecipesScreen />);
    expect(screen.getByTestId('recipe-food-carrot')).toBeTruthy();
    expect(screen.queryByTestId('recipe-food-milk')).toBeNull();
    await press('recipe-gajar-halwa');
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/recipes',
      params: { recipe: 'gajar-halwa' },
    });
  });

  it('tosses the pan for another mix', async () => {
    await render(<RecipesScreen />);
    const before = screen.getByTestId('mix-open').props.accessibilityLabel;
    await press('mix-shuffle');
    expect(screen.getByTestId('mix-open').props.accessibilityLabel).not.toBe(before);
  });

  it('splits what is in the fridge from what is missing, and ticks off steps', async () => {
    mockParams = { recipe: 'gajar-matar' };
    await render(<RecipesScreen />);
    expect(screen.getByText('From your fridge')).toBeTruthy();
    expect(screen.getByText('Use soon')).toBeTruthy();
    expect(screen.getByText('You still need')).toBeTruthy();
    expect(screen.queryByTestId('recipe-finished')).toBeNull();
    for (const step of [0, 1, 2, 3]) await press(`recipe-step-${step}`);
    expect(screen.getByTestId('recipe-finished')).toBeTruthy();
  });

  it('says so when there is nothing to cook with', async () => {
    stock();
    await render(<RecipesScreen />);
    expect(screen.getByTestId('recipes-empty')).toBeTruthy();
  });
});
