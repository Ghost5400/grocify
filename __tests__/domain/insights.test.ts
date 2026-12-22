import {
  findMergeTarget,
  foodKey,
  getAttention,
  getMonthTally,
  getStock,
  sortItems,
  suggestShelfLife,
} from '@/domain/insights';
import { Item } from '@/domain/types';

const today = new Date(2026, 9, 17); // 17 Oct 2026

function item(patch: Partial<Item>): Item {
  return {
    id: patch.id ?? patch.name ?? 'id',
    catalogId: null,
    name: 'Food',
    compartment: 'packed',
    imageKey: 'custom',
    quantity: 1,
    expiryDate: '2026-11-30',
    reminderDays: 2,
    notificationId: null,
    addedAt: '2026-10-10T00:00:00.000Z',
    ...patch,
  };
}

describe('insights', () => {
  it('separates items to use first from expired ones, soonest first', () => {
    const { useFirst, expired } = getAttention(
      [
        item({ name: 'Fresh' }),
        item({ name: 'Milk', expiryDate: '2026-10-19' }),
        item({ name: 'Bread', expiryDate: '2026-10-17' }),
        item({ name: 'Curd', expiryDate: '2026-10-16' }),
      ],
      today
    );
    expect(useFirst.map((i) => i.name)).toEqual(['Bread', 'Milk']);
    expect(expired.map((i) => i.name)).toEqual(['Curd']);
  });

  it('totals unexpired stock per food and keeps the soonest date', () => {
    const stock = getStock(
      [
        item({ id: '1', catalogId: 'milk', quantity: 2, expiryDate: '2026-10-25' }),
        item({ id: '2', catalogId: 'milk', quantity: 1, expiryDate: '2026-10-20' }),
        item({ id: '3', catalogId: 'milk', quantity: 9, expiryDate: '2026-10-01' }),
      ],
      today
    );
    expect(stock.get('milk')).toEqual({ quantity: 3, soonestExpiry: '2026-10-20' });
  });

  it('treats custom names as the same food regardless of case and spacing', () => {
    expect(foodKey({ catalogId: null, name: ' Oat  Milk ' })).toBe(
      foodKey({ catalogId: '', name: 'oat milk' })
    );
  });

  it('merges only the same food, compartment, and date, within the 99 limit', () => {
    const existing = item({ id: '1', catalogId: 'eggs', quantity: 90 });
    const input = { ...existing, quantity: 6 };
    expect(findMergeTarget([existing], input)?.id).toBe('1');
    expect(findMergeTarget([existing], { ...input, quantity: 10 })).toBeUndefined();
    expect(findMergeTarget([existing], { ...input, expiryDate: '2026-12-01' })).toBeUndefined();
    expect(findMergeTarget([existing], { ...input, compartment: 'freezer' })).toBeUndefined();
  });

  it('sorts by expiry, name, or most recently added without mutating', () => {
    const items = [
      item({ name: 'B', expiryDate: '2026-10-20', addedAt: '2026-10-01T00:00:00.000Z' }),
      item({ name: 'A', expiryDate: '2026-10-21', addedAt: '2026-10-03T00:00:00.000Z' }),
      item({ name: 'C', expiryDate: '2026-10-19', addedAt: '2026-10-02T00:00:00.000Z' }),
    ];
    const names = (mode: 'expiry' | 'name' | 'added') =>
      sortItems(items, mode).map((i) => i.name).join('');
    expect(names('expiry')).toBe('CBA');
    expect(names('name')).toBe('ABC');
    expect(names('added')).toBe('ACB');
    expect(items.map((i) => i.name).join('')).toBe('BAC');
  });

  it('prefers the learned shelf life over the catalog one', () => {
    expect(suggestShelfLife(4, 7)?.days).toBe(4);
    expect(suggestShelfLife(undefined, 7)?.days).toBe(7);
    expect(suggestShelfLife(undefined, undefined)).toBeNull();
  });

  it('tallies only the current month', () => {
    const entry = { itemId: 'x', name: 'X' };
    expect(
      getMonthTally(
        [
          { ...entry, outcome: 'used', at: '2026-10-12T12:00:00.000Z' },
          { ...entry, outcome: 'wasted', at: '2026-10-11T12:00:00.000Z' },
          { ...entry, outcome: 'used', at: '2026-09-12T12:00:00.000Z' },
        ],
        today
      )
    ).toEqual({ used: 1, wasted: 1 });
  });
});
