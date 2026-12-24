jest.setTimeout(20000);

import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { addDays, format } from 'date-fns';
import { getItemsPerShelf } from '@/features/desktop/CompartmentShelves';
import { DesktopFridge } from '@/features/desktop/DesktopFridge';
import { CompartmentId, Item } from '@/domain/types';
import { useFridgeStore } from '@/store/fridgeStore';
import { ISO_DATE_FORMAT } from '@/utils/date';

const food = (name: string, compartment: CompartmentId, days: number): Item => ({
  id: name.toLowerCase(),
  catalogId: name.toLowerCase(),
  name,
  compartment,
  imageKey: 'custom',
  quantity: 1,
  expiryDate: format(addDays(new Date(), days), ISO_DATE_FORMAT),
  reminderDays: 2,
  notificationId: null,
  addedAt: '2026-10-10T00:00:00.000Z',
});
const store = () => useFridgeStore.getState();
const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));

describe('DesktopFridge', () => {
  beforeEach(() => {
    store().resetAllForDev();
    store().seedSampleItemsForDev([
      food('Milk', 'packed', 1),
      food('Curd', 'packed', -1),
      food('Tomato', 'veggies', 9),
    ]);
  });
  afterEach(() => {
    cleanup();
  });

  it('shows every compartment at once and lists only urgent items on the door', async () => {
    await render(<DesktopFridge />);
    for (const id of ['milk', 'curd', 'tomato']) {
      expect(screen.getByTestId(`shelf-tag-${id}`)).toBeTruthy();
    }
    expect(screen.getByText('Use these first')).toBeTruthy();
    expect(screen.getByTestId('overview-item-milk')).toBeTruthy();
    expect(screen.getByText('Past their date')).toBeTruthy();
    expect(screen.queryByTestId('overview-item-tomato')).toBeNull();
  });

  it('marks an item as used up from the door, with undo', async () => {
    await render(<DesktopFridge />);
    await press('overview-action-milk');
    await waitFor(() => expect(store().items.map((i) => i.id)).not.toContain('milk'), { timeout: 3000 });
    fireEvent.press(await screen.findByTestId('desktop-undo'));
    await waitFor(() => expect(store().items.map((i) => i.id)).toContain('milk'));
    expect(store().history).toHaveLength(0);
  });

  it('asks before removing an expired item', async () => {
    await render(<DesktopFridge />);
    await press('overview-action-curd');
    expect(store().items).toHaveLength(3);
    await press('delete-sheet-confirm-btn');
    await waitFor(() => expect(store().items).toHaveLength(2), { timeout: 3000 });
    expect(store().history[0]?.outcome).toBe('wasted');
  });

  it('edits an item in place', async () => {
    await render(<DesktopFridge />);
    await press('shelf-tag-tomato');
    await press('stepper-increment');
    await press('panel-save');
    expect(store().items.find((i) => i.id === 'tomato')?.quantity).toBe(2);
    expect(screen.getByText('Use these first')).toBeTruthy();
  });

  it('adds an item with its suggested date to the compartment whose Add button was used', async () => {
    await render(<DesktopFridge />);
    await press('desktop-add-freezer');
    await press('add-panel-ice-cream');
    await press('add-panel-save');
    await waitFor(() =>
      expect(store().items.find((i) => i.catalogId === 'ice-cream')).toMatchObject({
        compartment: 'freezer',
        expiryDate: format(addDays(new Date(), 90), ISO_DATE_FORMAT),
      })
    );
  });

  it('cooks from the door, from the list, and from an item', async () => {
    await render(<DesktopFridge />);
    await press('overview-recipes');
    expect(screen.getByText('What to cook')).toBeTruthy();
    await press('recipe-tomato-soup');
    expect(screen.getByTestId('recipe-detail')).toBeTruthy();
    await press('recipe-back');
    expect(screen.queryByTestId('recipe-detail')).toBeNull();
    await press('panel-close');
    await press('shelf-tag-tomato');
    await press('panel-cook');
    expect(screen.getByTestId('recipe-food-tomato')).toBeTruthy();
  });

  it('adds a custom item typed into the search', async () => {
    await render(<DesktopFridge startPanel="add" />);
    await act(async () => {
      fireEvent.changeText(screen.getByTestId('add-panel-search'), 'dragon fruit');
    });
    await press('add-panel-custom');
    expect(screen.getByText('Dragon fruit')).toBeTruthy();
  });

  it('reports how many items a search finds', async () => {
    await render(<DesktopFridge />);
    const search = screen.getByTestId('desktop-search');
    await act(async () => void fireEvent.changeText(search, 'tom'));
    expect(screen.getByText('1 found')).toBeTruthy();
    await act(async () => void fireEvent.changeText(search, 'caviar'));
    expect(screen.getByText('Not in your fridge')).toBeTruthy();
  });

  it('hides the food until the door is opened on the first visit', async () => {
    const onOpened = jest.fn();
    await render(<DesktopFridge startClosed onOpened={onOpened} />);
    expect(screen.queryByTestId('shelf-tag-milk')).toBeNull();
    await press('desktop-open-fridge');
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('shelf-tag-milk')).toBeTruthy();
  });

  it('always fits at least one item on a shelf', () => {
    expect(getItemsPerShelf(0)).toBe(1);
    expect(getItemsPerShelf(916)).toBe(6);
  });
});
