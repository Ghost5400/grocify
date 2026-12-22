import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { addDays, format } from 'date-fns';
import { CompartmentPanel } from '@/components/fridge/CompartmentPanel';
import { UseFirstBar } from '@/components/fridge/UseFirstBar';
import { getAttention } from '@/domain/insights';
import { Item } from '@/domain/types';
import { ISO_DATE_FORMAT } from '@/utils/date';

const food = (name: string, days: number): Item => ({
  id: name,
  catalogId: null,
  name,
  compartment: 'packed',
  imageKey: 'custom',
  quantity: 1,
  expiryDate: format(addDays(new Date(), days), ISO_DATE_FORMAT),
  reminderDays: 2,
  notificationId: null,
  addedAt: '2026-10-10T00:00:00.000Z',
});

describe('urgency on the fridge screen', () => {
  it('shows nothing when everything is fresh', async () => {
    await render(<UseFirstBar attention={getAttention([food('Jam', 30)])} onOpen={jest.fn()} />);
    expect(screen.queryByTestId('use-first-bar')).toBeNull();
  });

  it('names the item to use first and opens its compartment', async () => {
    const onOpen = jest.fn();
    const items = [food('Milk', 2), food('Bread', 1), food('Curd', -1)];
    await render(<UseFirstBar attention={getAttention(items)} onOpen={onOpen} />);
    expect(screen.getByText('Use Bread first')).toBeTruthy();
    expect(screen.getByText('Expires tomorrow · 1 more · 1 expired')).toBeTruthy();
    fireEvent.press(screen.getByTestId('use-first-bar'));
    expect(onOpen).toHaveBeenCalledWith('packed');
  });

  it('never suggests using expired food', async () => {
    await render(<UseFirstBar attention={getAttention([food('Curd', -1)])} onOpen={jest.fn()} />);
    expect(screen.getByText('Curd is past its date')).toBeTruthy();
    expect(screen.queryByText('Use Curd first')).toBeNull();
  });

  it('badges a compartment only when something needs attention', async () => {
    const panel = (items: Item[]) => (
      <CompartmentPanel compartment="packed" name="Packed" items={items} onPress={jest.fn()} />
    );
    const { rerender } = await render(panel([food('Jam', 30)]));
    expect(screen.queryByTestId('compartment-badge-packed')).toBeNull();
    await rerender(panel([food('Jam', 30), food('Curd', -1), food('Milk', 1)]));
    expect(screen.getByTestId('compartment-badge-packed')).toHaveTextContent('2');
    expect(
      screen.getByLabelText('Open Packed, 3 items, 1 expired, 1 expiring soon')
    ).toBeTruthy();
  });
});
