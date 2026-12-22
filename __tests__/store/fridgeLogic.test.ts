import { addDays, format } from 'date-fns';
import { useFridgeStore } from '@/store/fridgeStore';
import { ISO_DATE_FORMAT } from '@/utils/date';

const inDays = (days: number) => format(addDays(new Date(), days), ISO_DATE_FORMAT);
const milk = (days: number, quantity = 1) => ({
  catalogId: 'milk',
  name: 'Milk',
  compartment: 'packed' as const,
  imageKey: 'milk',
  quantity,
  expiryDate: inDays(days),
  reminderDays: 2,
});
const store = () => useFridgeStore.getState();

describe('fridge logic', () => {
  beforeEach(() => store().resetAllForDev());

  it('tops up an existing entry instead of adding a duplicate row', async () => {
    await store().addItem(milk(5, 2));
    await store().addItem(milk(5, 1));
    await store().addItem(milk(8, 1));
    expect(store().items.map((i) => i.quantity).sort()).toEqual([1, 3]);
  });

  it('remembers the last chosen shelf life', async () => {
    await store().addItem(milk(5));
    await store().addItem(milk(9));
    expect(store().learnedShelfLife.milk).toBe(9);
  });

  it('logs a finished item as used, and undo reverses it completely', async () => {
    const added = await store().addItem(milk(5));
    await store().finishItem(added.id);
    expect(store().items).toHaveLength(0);
    expect(store().history[0]?.outcome).toBe('used');

    await store().restoreItem(added);
    await store().restoreItem(added);
    expect(store().items).toHaveLength(1);
    expect(store().history).toHaveLength(0);
  });

  it('counts removing an expired item as wasted, but not a fresh one', async () => {
    const fresh = await store().addItem(milk(5));
    const expired = await store().addItem(milk(-1));
    await store().removeItem(fresh.id);
    expect(store().history).toHaveLength(0);
    await store().removeItem(expired.id);
    expect(store().history.map((h) => h.outcome)).toEqual(['wasted']);
  });
});
