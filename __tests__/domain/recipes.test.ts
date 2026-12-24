import { CATALOG } from '@/data/catalog';
import { MIX_WORDS, MIXES } from '@/data/mixes';
import { RECIPES } from '@/data/recipes';
import {
  countMixes,
  findRecipe,
  getCookableFood,
  getFridgeFoods,
  getMixes,
  getRecipeMatches,
  shuffleMix,
} from '@/domain/recipes';
import { Item } from '@/domain/types';

const today = new Date(2026, 9, 17); // 17 Oct 2026
const FRESH = '2026-10-30';
const SOON = '2026-10-18';
const EXPIRED = '2026-10-16';

const item = (catalogId: string | null, expiryDate = FRESH, name = catalogId ?? ''): Item => ({
  id: `${catalogId ?? name}-${expiryDate}`,
  catalogId,
  name,
  compartment: 'veggies',
  imageKey: 'custom',
  quantity: 1,
  expiryDate,
  reminderDays: 2,
  notificationId: null,
  addedAt: '2026-10-10T00:00:00.000Z',
});
const foodsOf = (...items: Item[]) => getFridgeFoods(items, today);
const ids = (matches: ReturnType<typeof getRecipeMatches>) => matches.map((m) => m.recipe.id);
const known = new Set(CATALOG.map((entry) => entry.id));

describe('the recipe book', () => {
  it('has unique ids and only uses catalog foods', () => {
    expect(new Set(RECIPES.map((recipe) => recipe.id)).size).toBe(RECIPES.length);
    for (const recipe of RECIPES) {
      for (const id of [...Object.keys(recipe.uses), ...Object.keys(recipe.extras ?? {})]) {
        expect([recipe.id, id, known.has(id)]).toEqual([recipe.id, id, true]);
      }
      expect(recipe.steps.length).toBeGreaterThan(0);
    }
    for (const mix of MIXES) {
      for (const id of [...mix.base, ...mix.pool]) {
        expect([mix.id, id, known.has(id) && id in MIX_WORDS]).toEqual([mix.id, id, true]);
      }
    }
  });

  it.each(CATALOG.map((entry) => entry.id))('offers something for %s on its own', (id) => {
    expect(getRecipeMatches(foodsOf(item(id, SOON)), id).length).toBeGreaterThan(0);
  });
});

describe('getFridgeFoods', () => {
  it('leaves out expired and unknown items, and recognises typed names', () => {
    const foods = foodsOf(
      item('milk', EXPIRED),
      item(null, SOON, 'Baby Carrots'),
      item(null, FRESH, 'Dragon fruit')
    );
    expect(foods).toEqual([{ id: 'carrot', daysLeft: 1, isUrgent: true }]);
  });

  it('merges two packs of a food into the soonest', () => {
    const foods = foodsOf(item('milk', FRESH), item('milk', SOON));
    expect(foods).toEqual([{ id: 'milk', daysLeft: 1, isUrgent: true }]);
  });
});

describe('getRecipeMatches', () => {
  it('puts a dish that rescues expiring food first', () => {
    const matches = getRecipeMatches(foodsOf(item('carrot', SOON), item('milk'), item('potato')));
    expect(matches[0]?.recipe.id).toBe('gajar-halwa');
    expect(matches[0]).toMatchObject({ missing: [], rescues: ['carrot'] });
  });

  it('never cooks with expired food', () => {
    expect(getRecipeMatches(foodsOf(item('spinach', EXPIRED)))).toEqual([]);
  });

  it('only suggests egg and chicken dishes to people who have them', () => {
    const without = getRecipeMatches(foodsOf(item('bread'), item('milk'), item('tomato')));
    expect(ids(without)).not.toContain('french-toast');
    expect(ids(getRecipeMatches(foodsOf(item('bread'), item('eggs'))))).toContain('french-toast');
  });

  it('leads with dishes that rescue different foods', () => {
    const [first, second] = getRecipeMatches(
      foodsOf(item('spinach', SOON), item('paneer', SOON), item('carrot', SOON), item('milk'))
    );
    expect(first?.rescues.sort()).toEqual(['paneer', 'spinach']);
    expect(second?.rescues).toEqual(['carrot']);
  });

  it('narrows to one food', () => {
    const matches = getRecipeMatches(foodsOf(item('okra'), item('milk', SOON)), 'okra');
    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) expect(match.have).toContain('okra');
  });
});

describe('mixes', () => {
  it('offers every combination the fridge allows, once', () => {
    const groups = getMixes(foodsOf(item('potato'), item('carrot'), item('green-peas')));
    const pulao = groups.find((group) => group.template.id === 'pulao');
    // Three pairs and one trio
    expect(pulao?.picks).toHaveLength(4);
    expect(new Set(pulao?.picks.map((pick) => [...pick].sort().join())).size).toBe(4);
  });

  it('needs the base of a dish', () => {
    const has = (groups: ReturnType<typeof getMixes>) =>
      groups.some((group) => group.template.id === 'raita');
    expect(has(getMixes(foodsOf(item('cucumber'))))).toBe(false);
    expect(has(getMixes(foodsOf(item('cucumber'), item('curd'))))).toBe(true);
  });

  it('only shows mixes with expiring food when there is any', () => {
    const groups = getMixes(foodsOf(item('potato'), item('carrot', SOON), item('cabbage')));
    for (const { template, picks } of groups) {
      for (const pick of picks) expect([...template.base, ...pick]).toContain('carrot');
    }
  });

  it('shuffles to a different mix, and rebuilds it from its id', () => {
    const groups = getMixes(foodsOf(item('potato'), item('carrot'), item('onion')));
    let current = shuffleMix(groups, null);
    for (let i = 0; i < 40; i += 1) {
      const next = shuffleMix(groups, current?.id ?? null);
      expect(next?.id).not.toBe(current?.id);
      expect(findRecipe(next?.id)).toEqual(next);
      current = next;
    }
  });

  it('has nothing to shuffle to when only one mix exists', () => {
    const groups = getMixes(foodsOf(item('curd'), item('coriander')));
    expect(countMixes(groups)).toBe(1);
    expect(shuffleMix(groups, 'mix.raita.coriander')).toBeNull();
  });

  it('names a mix after its food and cooks chicken through first', () => {
    const recipe = findRecipe('mix.fried-rice.carrot_frozen-chicken');
    expect(recipe?.name).toBe('Carrot and Chicken Fried Rice');
    expect(recipe?.steps[0]).toContain('no pink is left');
  });

  it('ignores unknown ids', () => {
    for (const id of [undefined, '', 'nope', 'mix.', 'mix.pulao', 'mix.nope.carrot', 'mix.pulao.x']) {
      expect(findRecipe(id)).toBeNull();
    }
  });
});

describe('getCookableFood', () => {
  it('is only for good food with a recipe', () => {
    const carrot = item('carrot', SOON);
    const spoiled = item('carrot', EXPIRED);
    const typed = item(null, SOON, 'Dragon fruit');
    expect(getCookableFood(carrot, [carrot], today)).toBe('carrot');
    expect(getCookableFood(spoiled, [spoiled], today)).toBeNull();
    expect(getCookableFood(typed, [typed], today)).toBeNull();
  });
});
