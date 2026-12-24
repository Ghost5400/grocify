// src/data/mixes.ts
// Dishes that work with whatever is around. Each one is a method plus a pool of foods,
// and the fridge fills in the rest: carrot + peas in a pulao, mushroom + corn in a toastie.

export interface MixTemplate {
  id: string;
  dish: string;
  emoji: string;
  style: 'Indian' | 'Global';
  minutes: number;
  base: string[]; // foods this dish cannot do without
  pool: string[]; // foods to choose from
  min: number; // how many to choose
  max: number;
  basics: string[];
  prep?: Record<string, string>; // extra first step when this food is chosen
  steps: (foods: string) => string[];
}

const COOK_CHICKEN =
  'Fry the thawed chicken in a little oil for 6 to 8 minutes, until no pink is left. Set it aside.';
const MASH_POTATO = 'Boil and mash the potatoes with a little salt.';

export const MIXES: MixTemplate[] = [
  {
    id: 'sabzi', dish: 'Sabzi', emoji: '🍛', style: 'Indian', minutes: 25, base: [],
    pool: ['potato', 'carrot', 'green-peas', 'cauliflower', 'capsicum', 'cabbage', 'sweet-corn', 'mushroom', 'paneer', 'broccoli'],
    min: 2, max: 3,
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp coriander powder', 'oil, salt'],
    steps: (foods) => [
      'Crackle the cumin seeds in hot oil.',
      `Add the ${foods}, hardest first, with the spices and salt.`,
      'Cover and cook on low heat for 12 to 15 minutes, until tender.',
    ],
  },
  {
    id: 'pulao', dish: 'Pulao', emoji: '🍚', style: 'Indian', minutes: 30, base: [],
    pool: ['carrot', 'green-peas', 'potato', 'cauliflower', 'capsicum', 'sweet-corn', 'mushroom', 'paneer'],
    min: 2, max: 3,
    basics: ['1 cup basmati rice, soaked', '1 tsp cumin seeds', 'a bay leaf and 2 cloves', 'ghee, salt'],
    steps: (foods) => [
      'Fry the whole spices in ghee until they smell good.',
      `Add the ${foods} and cook for 3 minutes.`,
      'Add the drained rice, salt and 2 cups of water.',
      'Cover and cook on low heat for 12 minutes. Rest it for 5 before fluffing.',
    ],
  },
  {
    id: 'fried-rice', dish: 'Fried Rice', emoji: '🥡', style: 'Global', minutes: 15, base: [],
    pool: ['carrot', 'cabbage', 'capsicum', 'green-peas', 'sweet-corn', 'broccoli', 'mushroom', 'eggs', 'frozen-chicken'],
    min: 2, max: 3,
    basics: ['2 cups cooked, cooled rice', '1½ tbsp soy sauce', '1 tsp vinegar', 'oil, pepper'],
    prep: { eggs: 'Scramble the eggs until fully set. Set them aside.', 'frozen-chicken': COOK_CHICKEN },
    steps: (foods) => [
      'Get a wide pan very hot with a little oil.',
      `Stir-fry the ${foods} for 3 to 4 minutes, hardest first. Anything already cooked goes in last.`,
      'Add the rice, soy sauce, vinegar and pepper, and toss until it is steaming hot.',
    ],
  },
  {
    id: 'soup', dish: 'Soup', emoji: '🍲', style: 'Global', minutes: 25, base: [],
    pool: ['tomato', 'carrot', 'spinach', 'broccoli', 'cauliflower', 'mushroom', 'sweet-corn', 'cabbage', 'potato'],
    min: 2, max: 3,
    basics: ['3 cups water or stock', '1 tbsp oil', 'salt, pepper'],
    steps: (foods) => [
      `Chop the ${foods} and fry in the oil for 4 minutes.`,
      'Add the water and simmer for 15 minutes, until everything is soft.',
      'Blend it smooth or leave it chunky, and season well.',
    ],
  },
  {
    id: 'paratha', dish: 'Stuffed Paratha', emoji: '🫓', style: 'Indian', minutes: 35, base: [],
    pool: ['potato', 'cauliflower', 'paneer', 'cabbage', 'carrot', 'spinach', 'green-peas', 'onion'],
    min: 1, max: 2,
    basics: ['2 cups wheat flour', '½ tsp garam masala', '½ tsp ajwain', 'ghee, salt'],
    prep: { potato: MASH_POTATO },
    steps: (foods) => [
      'Knead a soft dough and rest it for 10 minutes.',
      `Grate, crumble or finely chop the ${foods}. Season with the spices and squeeze out any water.`,
      'Fill, seal and roll out each paratha.',
      'Cook on a hot tawa with ghee until golden on both sides.',
    ],
  },
  {
    id: 'raita', dish: 'Raita', emoji: '🥣', style: 'Indian', minutes: 8, base: ['curd'],
    pool: ['cucumber', 'onion', 'tomato', 'carrot', 'coriander'],
    min: 1, max: 3,
    basics: ['½ tsp roasted cumin powder', 'salt'],
    steps: (foods) => [`Finely chop or grate the ${foods}.`, 'Fold into whisked curd with the cumin and salt.'],
  },
  {
    id: 'omelette', dish: 'Omelette', emoji: '🍳', style: 'Global', minutes: 10, base: ['eggs'],
    pool: ['onion', 'tomato', 'capsicum', 'mushroom', 'spinach', 'cheese', 'green-chilli', 'coriander'],
    min: 1, max: 3,
    basics: ['oil or butter', 'salt, pepper'],
    steps: (foods) => [
      'Beat the eggs with salt and pepper.',
      `Soften the ${foods} for 2 minutes, keeping back anything that melts or wilts.`,
      'Pour in the eggs, add the rest and cook until set. Fold and serve.',
    ],
  },
  {
    id: 'toastie', dish: 'Toastie', emoji: '🥪', style: 'Global', minutes: 12, base: ['bread'],
    pool: ['cheese', 'tomato', 'cucumber', 'onion', 'capsicum', 'potato', 'paneer', 'sweet-corn', 'spinach', 'mushroom'],
    min: 2, max: 3,
    basics: ['chaat masala', 'butter or oil for toasting', 'salt'],
    prep: { potato: MASH_POTATO, mushroom: 'Fry the mushrooms until their water is gone.' },
    steps: (foods) => [
      `Layer the ${foods} between slices of bread with a pinch of chaat masala.`,
      'Toast in a pan or sandwich maker, pressing down, until golden outside and hot inside.',
    ],
  },
  {
    id: 'pasta', dish: 'Pasta', emoji: '🍝', style: 'Global', minutes: 20, base: ['pasta-sauce'],
    pool: ['mushroom', 'capsicum', 'broccoli', 'spinach', 'sweet-corn', 'cheese', 'brinjal', 'frozen-chicken'],
    min: 1, max: 3,
    basics: ['200 g pasta', 'oil, salt', 'chilli flakes'],
    prep: { 'frozen-chicken': COOK_CHICKEN },
    steps: (foods) => [
      'Boil the pasta and save a cup of its water.',
      `Cook the ${foods} in a little oil, saving any cheese for the end.`,
      'Add the sauce, the pasta and a splash of its water. Toss until glossy.',
    ],
  },
  {
    id: 'pizza', dish: 'Loaded Pizza', emoji: '🍕', style: 'Global', minutes: 20, base: ['frozen-pizza'],
    pool: ['capsicum', 'onion', 'sweet-corn', 'mushroom', 'tomato', 'paneer', 'cheese', 'spinach', 'frozen-chicken'],
    min: 1, max: 3,
    basics: ['oregano', 'chilli flakes'],
    prep: { 'frozen-chicken': COOK_CHICKEN },
    steps: (foods) => [
      `Slice the ${foods} thinly and pile onto the frozen pizza.`,
      'Bake as the pack says, plus 2 or 3 minutes, until the base is crisp.',
    ],
  },
  {
    id: 'salad', dish: 'Crunch Salad', emoji: '🥗', style: 'Global', minutes: 10, base: [],
    pool: ['cucumber', 'tomato', 'lettuce', 'carrot', 'onion', 'sweet-corn', 'cabbage', 'capsicum', 'paneer'],
    min: 2, max: 3,
    basics: ['1 tbsp oil', '1 tbsp vinegar', 'salt, pepper'],
    prep: { 'sweet-corn': 'Boil the corn for 3 minutes and cool it.' },
    steps: (foods) => [
      `Chop the ${foods} into bite-size pieces.`,
      'Shake the oil, vinegar, salt and pepper in a jar.',
      'Toss just before eating, so it stays crunchy.',
    ],
  },
  {
    id: 'kathi-roll', dish: 'Kathi Roll', emoji: '🌯', style: 'Indian', minutes: 20, base: ['frozen-paratha'],
    pool: ['paneer', 'eggs', 'capsicum', 'onion', 'potato', 'cabbage', 'frozen-chicken'],
    min: 1, max: 3,
    basics: ['½ tsp chilli powder', '½ tsp garam masala', 'chaat masala', 'oil, salt'],
    prep: {
      'frozen-chicken': COOK_CHICKEN,
      eggs: 'Scramble the eggs until fully set. Set them aside.',
      potato: 'Boil and cube the potatoes.',
    },
    steps: (foods) => [
      'Cook the parathas from frozen until golden.',
      `Toss the ${foods} in a hot pan with the spices for 4 minutes.`,
      'Fill, sprinkle with chaat masala and roll up.',
    ],
  },
  {
    id: 'pakora', dish: 'Pakora', emoji: '🍘', style: 'Indian', minutes: 25, base: [],
    pool: ['onion', 'potato', 'cauliflower', 'spinach', 'capsicum', 'brinjal', 'cabbage', 'paneer', 'okra'],
    min: 1, max: 2,
    basics: ['1 cup besan', '½ tsp ajwain', '½ tsp chilli powder', 'oil for frying, salt'],
    steps: (foods) => [
      'Whisk the besan, spices, salt and water into a thick batter.',
      `Slice the ${foods} thinly and coat in the batter.`,
      'Fry in small batches in medium-hot oil until golden and cooked through.',
    ],
  },
  {
    id: 'sundae', dish: 'Sundae', emoji: '🍨', style: 'Global', minutes: 5, base: ['ice-cream'],
    pool: ['mixed-berries', 'jam', 'cereal'],
    min: 1, max: 3,
    basics: ['a few nuts, if you like'],
    steps: (foods) => ['Scoop the ice cream into two bowls.', `Top with the ${foods}, crunchy things last.`],
  },
];

/** How a food reads inside a dish name, a sentence, and an ingredient list. */
interface FoodWords {
  title?: string;
  text?: string;
  amount: string;
}

export const MIX_WORDS: Record<string, FoodWords> = {
  brinjal: { amount: '1, cubed' },
  bread: { amount: '4 slices' },
  broccoli: { amount: '1 cup of florets' },
  cabbage: { amount: '1 cup, shredded' },
  capsicum: { amount: '1, sliced' },
  carrot: { text: 'carrots', amount: '2, chopped' },
  cauliflower: { amount: '1 cup of florets' },
  cereal: { amount: 'a handful' },
  cheese: { amount: '½ cup, grated' },
  coriander: { amount: 'a handful' },
  cucumber: { amount: '1' },
  curd: { amount: '1 cup' },
  eggs: { title: 'Egg', amount: '3' },
  'frozen-chicken': { title: 'Chicken', text: 'chicken', amount: '200 g, thawed, in small pieces' },
  'frozen-paratha': { amount: '2' },
  'frozen-pizza': { amount: '1' },
  'green-chilli': { title: 'Chilli', text: 'chilli', amount: '1, chopped' },
  'green-peas': { title: 'Peas', text: 'peas', amount: '½ cup' },
  'ice-cream': { amount: '4 scoops' },
  jam: { amount: '2 tbsp' },
  lettuce: { amount: '1 small head' },
  'mixed-berries': { title: 'Berry', text: 'berries', amount: '½ cup' },
  mushroom: { text: 'mushrooms', amount: '8, sliced' },
  okra: { amount: '150 g' },
  onion: { amount: '1, sliced' },
  paneer: { amount: '150 g' },
  'pasta-sauce': { amount: '1 cup' },
  potato: { text: 'potatoes', amount: '2' },
  spinach: { amount: '2 cups, chopped' },
  'sweet-corn': { title: 'Corn', text: 'corn', amount: '½ cup' },
  tomato: { text: 'tomatoes', amount: '2' },
};
