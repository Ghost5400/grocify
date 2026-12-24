// src/domain/recipes.ts
// Matches the recipe book to the fridge: what each dish uses up, what is missing, and
// every mix the current food allows. Expired items are never cooked with.

import { findCatalogEntry, getFoodName } from '../data/catalog';
import { MIX_WORDS, MIXES, MixTemplate } from '../data/mixes';
import { RECIPES } from '../data/recipes';
import { joinWords } from '../utils/words';
import { sortItems } from './insights';
import { daysLeft, getStatus } from './status';
import { Item, Recipe } from './types';

export interface FridgeFood {
  id: string; // catalog id
  daysLeft: number;
  isUrgent: boolean;
}

/** The foods that can be cooked today, soonest to expire first. */
export function getFridgeFoods(items: Item[], today: Date = new Date()): FridgeFood[] {
  const foods = new Map<string, FridgeFood>();
  for (const item of sortItems(items, 'expiry')) {
    const status = getStatus(item, today);
    const id = findCatalogEntry(item)?.id;
    if (!id || status === 'expired') continue;
    const isUrgent = status === 'expiringSoon';
    const known = foods.get(id);
    if (known) known.isUrgent ||= isUrgent;
    else foods.set(id, { id, daysLeft: daysLeft(item.expiryDate, today), isUrgent });
  }
  return [...foods.values()];
}

export interface RecipeMatch {
  recipe: Recipe;
  have: string[]; // food ids in the fridge that this uses
  missing: string[]; // main foods that are not
  rescues: string[]; // the ones in `have` that are about to expire
}

const MAX_MISSING = 2;
// Only suggested to people who already keep them
const NEVER_MISSING = ['eggs', 'frozen-chicken'];

export function matchRecipe(recipe: Recipe, foods: FridgeFood[]): RecipeMatch {
  const byId = new Map(foods.map((food) => [food.id, food]));
  const main = Object.keys(recipe.uses);
  const have = [...main, ...Object.keys(recipe.extras ?? {})].filter((id) => byId.has(id));
  return {
    recipe,
    have,
    missing: main.filter((id) => !byId.has(id)),
    rescues: have.filter((id) => byId.get(id)?.isUrgent),
  };
}

/** Recipes worth cooking now, best first. With `foodId`, only those that use that food. */
export function getRecipeMatches(foods: FridgeFood[], foodId?: string | null): RecipeMatch[] {
  const score = ({ recipe, missing, rescues }: RecipeMatch) => {
    const rescued = rescues.reduce(
      (total, id) => total + (id in recipe.uses ? 10 : 3) + (id === foods[0]?.id ? 2 : 0),
      0
    );
    const focus = foodId ? (foodId in recipe.uses ? 30 : 0) : 0;
    return focus + rescued - missing.length * 6;
  };
  const ranked = RECIPES.map((recipe) => matchRecipe(recipe, foods))
    .filter(
      ({ recipe, have, missing }) =>
        have.some((id) => id in recipe.uses) &&
        missing.length <= MAX_MISSING &&
        !missing.some((id) => NEVER_MISSING.includes(id)) &&
        (!foodId || have.includes(foodId))
    )
    .map((match) => ({ match, score: score(match) }))
    .sort((a, b) => b.score - a.score || a.match.recipe.minutes - b.match.recipe.minutes)
    .map(({ match }) => match);
  return coverEveryRescue(ranked);
}

/** Moves up one ready dish per expiring food, so no food is buried under another's recipes. */
function coverEveryRescue(matches: RecipeMatch[]): RecipeMatch[] {
  const saved = new Set<string>();
  const first = matches.filter(({ missing, rescues }) => {
    const savesMore = missing.length === 0 && rescues.some((id) => !saved.has(id));
    if (savesMore) rescues.forEach((id) => saved.add(id));
    return savesMore;
  });
  return [...first, ...matches.filter((match) => !first.includes(match))];
}

/** The item's food id, when it is still good and there is something to cook with it. */
export function getCookableFood(item: Item, items: Item[], today: Date = new Date()): string | null {
  const id = findCatalogEntry(item)?.id;
  if (!id || getStatus(item, today) === 'expired') return null;
  const foods = getFridgeFoods(items, today);
  return getRecipeMatches(foods, id).length > 0 || getMixes(foods, id).length > 0 ? id : null;
}

export interface MixGroup {
  template: MixTemplate;
  picks: string[][];
}

function combinations(ids: string[], size: number): string[][] {
  if (size === 0) return [[]];
  return ids.flatMap((id, index) =>
    combinations(ids.slice(index + 1), size - 1).map((rest) => [id, ...rest])
  );
}

/**
 * Every mix the fridge allows, the ones that use up the most first. Limited to mixes with
 * `foodId`, or with something about to expire, when there are any.
 */
export function getMixes(foods: FridgeFood[], foodId?: string | null): MixGroup[] {
  const inFridge = new Set(foods.map((food) => food.id));
  const wanted = foodId ? [foodId] : foods.filter((food) => food.isUrgent).map((food) => food.id);
  const countWanted = (template: MixTemplate, picks: string[]) =>
    wanted.filter((id) => picks.includes(id) || template.base.includes(id)).length;

  const all: MixGroup[] = [];
  for (const template of MIXES) {
    if (!template.base.every((id) => inFridge.has(id))) continue;
    const pool = template.pool.filter((id) => inFridge.has(id));
    const picks: string[][] = [];
    for (let size = template.min; size <= template.max; size += 1) {
      picks.push(...combinations(pool, size));
    }
    if (picks.length > 0) all.push({ template, picks });
  }
  if (wanted.length === 0) return all;

  const useful = all
    .map(({ template, picks }) => ({
      template,
      picks: picks
        .filter((pick) => countWanted(template, pick) > 0)
        .sort((a, b) => countWanted(template, b) - countWanted(template, a)),
    }))
    .filter(({ picks }) => picks.length > 0)
    .sort(
      (a, b) => countWanted(b.template, b.picks[0]!) - countWanted(a.template, a.picks[0]!)
    );
  return useful.length > 0 || foodId ? useful : all;
}

export function countMixes(groups: MixGroup[]): number {
  return groups.reduce((total, { picks }) => total + picks.length, 0);
}

/** A random mix, other than the one showing. Dishes get equal turns, whatever their pool. */
export function shuffleMix(
  groups: MixGroup[],
  currentId: string | null,
  random: () => number = Math.random
): Recipe | null {
  const choose = <T>(list: T[]): T | undefined => list[Math.floor(random() * list.length)];
  const others = groups
    .map(({ template, picks }) => ({
      template,
      picks: picks.filter((pick) => getMixId(template, pick) !== currentId),
    }))
    .filter(({ picks }) => picks.length > 0);
  const group = choose(others);
  const pick = group && choose(group.picks);
  return group && pick ? buildMix(group.template, pick) : null;
}

const MIX_PREFIX = 'mix.';

function getMixId(template: MixTemplate, picks: string[]): string {
  return `${MIX_PREFIX}${template.id}.${picks.join('_')}`;
}

/** Turns a template and the chosen foods into a recipe like any other. */
export function buildMix(template: MixTemplate, picks: string[]): Recipe {
  const title = joinWords(picks.map((id) => MIX_WORDS[id]?.title ?? getFoodName(id)));
  const text = joinWords(picks.map((id) => MIX_WORDS[id]?.text ?? getFoodName(id).toLowerCase()));
  const prep = picks.flatMap((id) => template.prep?.[id] ?? []);
  return {
    id: getMixId(template, picks),
    name: `${title} ${template.dish}`,
    emoji: template.emoji,
    style: template.style,
    minutes: template.minutes,
    uses: Object.fromEntries(
      [...template.base, ...picks].map((id) => [id, MIX_WORDS[id]?.amount ?? 'some'])
    ),
    basics: template.basics,
    steps: [...prep, ...template.steps(text)],
  };
}

/** Finds a recipe by id, rebuilding a mix from the foods its id names. */
export function findRecipe(id: string | null | undefined): Recipe | null {
  if (!id) return null;
  if (!id.startsWith(MIX_PREFIX)) return RECIPES.find((recipe) => recipe.id === id) ?? null;
  const [templateId, list = ''] = id.slice(MIX_PREFIX.length).split('.');
  const template = MIXES.find((mix) => mix.id === templateId);
  const picks = list.split('_').filter((food) => template?.pool.includes(food));
  return template && picks.length > 0 ? buildMix(template, picks) : null;
}
