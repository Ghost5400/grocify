import { CATALOG, findCatalogEntry } from '@/data/catalog';
import { getExpiryError, planItemExpiry, planNewExpiry } from '@/domain/shelfLife';
import { Item } from '@/domain/types';

const today = new Date(2026, 9, 17, 15); // 17 Oct 2026
const veg = (name: string) => ({ name, compartment: 'veggies' as const });

const item = (patch: Partial<Item>): Item => ({
  id: 'id',
  catalogId: 'carrot',
  name: 'Carrot',
  compartment: 'veggies',
  imageKey: 'carrot',
  quantity: 1,
  expiryDate: '2026-10-24',
  reminderDays: 2,
  notificationId: null,
  addedAt: new Date(2026, 9, 10, 9).toISOString(),
  ...patch,
});

describe('planNewExpiry', () => {
  it('suggests a date by type of food', () => {
    expect(planNewExpiry(veg('Carrot'), undefined, today).suggestion?.date).toBe('2026-10-31');
    expect(planNewExpiry(veg('Onion'), undefined, today).suggestion?.date).toBe('2026-11-16');
    expect(planNewExpiry(veg('Spinach'), undefined, today).suggestion?.date).toBe('2026-10-21');
  });

  it('caps fresh food at its suggestion, whatever was chosen last time', () => {
    const plan = planNewExpiry(veg('Carrot'), 40, today);
    expect(plan.suggestion?.date).toBe('2026-10-31');
    expect(plan.latestDate).toBe('2026-10-31');
  });

  it('leaves packed food free and remembers the last choice', () => {
    const plan = planNewExpiry({ name: 'Cheese', compartment: 'packed' }, 30, today);
    expect(plan).toEqual({
      suggestion: { date: '2026-11-16', note: 'Same as last time, 30 days' },
      latestDate: null,
    });
  });

  it('knows typed names, but not a food kept in another compartment', () => {
    expect(planNewExpiry(veg('Fresh Bhindi'), undefined, today).latestDate).toBe('2026-10-21');
    expect(planNewExpiry(veg('Tomatoes'), undefined, today).latestDate).toBe('2026-10-24');
    expect(planNewExpiry(veg('Potato chips'), undefined, today).suggestion).toBeNull();
    expect(
      planNewExpiry({ name: 'Milk', compartment: 'freezer' }, undefined, today).latestDate
    ).toBeNull();
  });

  it('has a shelf life for every catalog food, and a cap on every veggie', () => {
    for (const entry of CATALOG) {
      expect(entry.defaultShelfLifeDays).toBeGreaterThan(0);
      if (entry.compartment === 'veggies') expect(entry.isFresh).toBe(true);
      expect(findCatalogEntry({ name: entry.name })?.id).toBe(entry.id);
    }
  });
});

describe('planItemExpiry', () => {
  it('counts from the day the item was added, so editing never buys more time', () => {
    expect(planItemExpiry(item({}), today).latestDate).toBe('2026-10-24');
  });

  it('keeps an older, later date valid without letting it grow', () => {
    expect(planItemExpiry(item({ expiryDate: '2026-11-05' }), today).latestDate).toBe('2026-11-05');
  });

  it('offers no suggestion once that date has passed', () => {
    const plan = planItemExpiry(item({ catalogId: 'spinach', expiryDate: '2026-10-14' }), today);
    expect(plan).toEqual({ suggestion: null, latestDate: '2026-10-14' });
  });
});

describe('getExpiryError', () => {
  it('rejects dates that are past or beyond the limit', () => {
    expect(getExpiryError('2026-10-16', null, today)).toBe('Pick today or a later date');
    expect(getExpiryError('2026-10-25', '2026-10-24', today)).toBe('Pick 24 Oct or sooner');
    expect(getExpiryError('2026-10-24', '2026-10-24', today)).toBeNull();
    expect(getExpiryError('2030-01-01', null, today)).toBeNull();
  });
});
