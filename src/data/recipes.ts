// src/data/recipes.ts
// The built-in recipe book. Every dish serves two. Foods are catalog ids, so a recipe
// can be matched against the fridge; anything else it needs is a cupboard basic.

import { Recipe } from '../domain/types';

export const RECIPES: Recipe[] = [
  // Carrot
  {
    id: 'gajar-halwa', name: 'Gajar Halwa', emoji: '🥕', style: 'Indian', minutes: 40,
    uses: { carrot: '500 g, grated', milk: '500 ml' },
    extras: { butter: '1 tbsp' },
    basics: ['4 tbsp sugar', '2 tbsp ghee', 'cardamom', 'a few nuts'],
    steps: [
      'Fry the grated carrot in the ghee for 5 minutes, until it smells sweet.',
      'Pour in the milk and simmer for 25 minutes, stirring now and then, until it is almost dry.',
      'Stir in the sugar and cardamom and cook until glossy.',
      'Top with nuts and serve warm.',
    ],
  },
  {
    id: 'gajar-matar', name: 'Gajar Matar Sabzi', emoji: '🥕', style: 'Indian', minutes: 20,
    uses: { carrot: '3, diced', 'green-peas': '1 cup' },
    extras: { ginger: '1 inch, chopped', 'green-chilli': '1, slit', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp coriander powder', 'oil, salt'],
    steps: [
      'Crackle the cumin in hot oil, with the ginger and chilli if you have them.',
      'Add the carrot, turmeric, coriander powder and salt. Cover and cook for 8 minutes.',
      'Add the peas and cook for 5 more minutes, until tender.',
      'Finish with coriander and eat with roti.',
    ],
  },
  {
    id: 'carrot-ginger-soup', name: 'Carrot Ginger Soup', emoji: '🍲', style: 'Global', minutes: 25,
    uses: { carrot: '4, chopped', ginger: '1 inch, sliced' },
    extras: { onion: '1, chopped', garlic: '2 cloves', butter: '1 tbsp' },
    basics: ['2 cups water or stock', 'salt, pepper', 'oil'],
    steps: [
      'Soften the onion, garlic and ginger in butter or oil for 3 minutes.',
      'Add the carrot and water. Simmer for 15 minutes, until the carrot is soft.',
      'Blend until smooth, then season well.',
    ],
  },
  {
    id: 'orange-glazed-carrots', name: 'Orange Glazed Carrots', emoji: '🍊', style: 'Global', minutes: 20,
    uses: { carrot: '4, in sticks', 'orange-juice': '½ cup', butter: '1 tbsp' },
    basics: ['1 tsp honey or sugar', 'salt, pepper'],
    steps: [
      'Put everything in a wide pan and bring it to a simmer.',
      'Cook for 12 minutes, until the juice is nearly gone.',
      'Turn the heat up and shake the pan until the carrots are shiny.',
    ],
  },
  {
    id: 'kachumber', name: 'Kachumber', emoji: '🥗', style: 'Indian', minutes: 10,
    uses: { cucumber: '1, diced', tomato: '1, diced', carrot: '1, grated' },
    extras: { onion: '1 small, chopped', lemon: '½, juiced', coriander: 'a handful', 'green-chilli': '1, chopped' },
    basics: ['salt', 'a pinch of roasted cumin powder'],
    steps: ['Toss all the vegetables in a bowl.', 'Season with lemon, salt and cumin just before eating.'],
  },

  // Potato
  {
    id: 'aloo-gobi', name: 'Aloo Gobi', emoji: '🥔', style: 'Indian', minutes: 30,
    uses: { potato: '2, cubed', cauliflower: '1 small, in florets' },
    extras: { onion: '1, sliced', tomato: '1, chopped', ginger: '1 inch', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp garam masala', 'oil, salt'],
    steps: [
      'Crackle the cumin in oil and soften the onion, ginger and chilli.',
      'Add the potato, turmeric and salt. Cover and cook for 8 minutes.',
      'Add the cauliflower and tomato. Cover and cook for 12 minutes on low heat.',
      'Uncover, sprinkle garam masala and let the edges brown.',
    ],
  },
  {
    id: 'jeera-aloo', name: 'Jeera Aloo', emoji: '🥔', style: 'Indian', minutes: 20,
    uses: { potato: '4, boiled and cubed' },
    extras: { coriander: 'a handful', 'green-chilli': '1, chopped', lemon: '½, juiced' },
    basics: ['2 tsp cumin seeds', '½ tsp turmeric', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Crackle the cumin in hot oil.',
      'Add the potato, turmeric, chilli powder and salt.',
      'Fry without stirring too much, until the edges are crisp.',
      'Finish with lemon and coriander.',
    ],
  },
  {
    id: 'aloo-paratha', name: 'Aloo Paratha', emoji: '🫓', style: 'Indian', minutes: 35,
    uses: { potato: '3, boiled and mashed' },
    extras: { onion: '1 small, chopped', 'green-chilli': '1, chopped', coriander: 'a handful', curd: 'to serve', butter: 'to serve' },
    basics: ['2 cups wheat flour', '½ tsp garam masala', 'ghee or oil, salt'],
    steps: [
      'Knead the flour with water and a pinch of salt. Rest it for 10 minutes.',
      'Season the mash with garam masala, salt, onion, chilli and coriander.',
      'Roll a small disc, fill it, pinch it shut and roll it flat.',
      'Cook on a hot tawa with ghee until both sides have golden spots.',
    ],
  },

  // Spinach
  {
    id: 'palak-paneer', name: 'Palak Paneer', emoji: '🥬', style: 'Indian', minutes: 30,
    uses: { spinach: '1 large bunch', paneer: '200 g, cubed' },
    extras: { onion: '1, chopped', garlic: '4 cloves', ginger: '1 inch', tomato: '1, chopped', 'green-chilli': '1' },
    basics: ['1 tsp cumin seeds', '½ tsp garam masala', 'oil, salt'],
    steps: [
      'Blanch the spinach for 2 minutes, cool it in cold water and blend.',
      'Fry the cumin, onion, garlic, ginger and chilli until golden. Add the tomato and soften it.',
      'Stir in the spinach and simmer for 5 minutes.',
      'Add garam masala and the paneer, and warm through.',
    ],
  },
  {
    id: 'dal-palak', name: 'Dal Palak', emoji: '🍲', style: 'Indian', minutes: 30,
    uses: { spinach: '2 cups, chopped' },
    extras: { garlic: '4 cloves, sliced', tomato: '1, chopped', onion: '1, chopped', 'green-chilli': '1', lemon: '½, juiced' },
    basics: ['¾ cup moong or toor dal', '½ tsp turmeric', '1 tsp cumin seeds', 'ghee, salt'],
    steps: [
      'Pressure cook the dal with turmeric, salt and 2½ cups of water until soft.',
      'Stir in the spinach and simmer for 5 minutes.',
      'Fry the cumin, garlic, onion, chilli and tomato in ghee.',
      'Pour it over the dal and serve with rice.',
    ],
  },
  {
    id: 'palak-raita', name: 'Garlic Palak Raita', emoji: '🥣', style: 'Indian', minutes: 10,
    uses: { spinach: '1 cup, chopped', curd: '1 cup' },
    extras: { garlic: '2 cloves, sliced' },
    basics: ['½ tsp cumin seeds', 'oil, salt'],
    steps: [
      'Fry the cumin and garlic in a little oil until golden.',
      'Add the spinach and cook until it wilts and dries out. Let it cool.',
      'Stir it into whisked, salted curd.',
    ],
  },
  {
    id: 'spinach-corn-toast', name: 'Spinach Corn Toast', emoji: '🍞', style: 'Global', minutes: 15,
    uses: { spinach: '1 cup, chopped', 'sweet-corn': '½ cup', bread: '4 slices' },
    extras: { cheese: '½ cup, grated', garlic: '1 clove', milk: '¼ cup', butter: '1 tbsp' },
    basics: ['1 tbsp flour', 'salt, pepper'],
    steps: [
      'Cook the garlic, spinach and corn in butter or oil for 3 minutes.',
      'Stir in the flour, then the milk or a splash of water, until creamy.',
      'Spread it on the bread, top with cheese and toast until golden.',
    ],
  },

  // Brinjal
  {
    id: 'baingan-bharta', name: 'Baingan Bharta', emoji: '🍆', style: 'Indian', minutes: 35,
    uses: { brinjal: '1 large', tomato: '2, chopped' },
    extras: { onion: '1, chopped', garlic: '4 cloves', ginger: '1 inch', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Roast the brinjal over a flame or in a hot oven until it collapses. Peel and mash it.',
      'Fry the cumin, onion, garlic, ginger and chilli until golden.',
      'Add the tomato, chilli powder and salt, and cook until thick.',
      'Stir in the brinjal, cook for 5 minutes and finish with coriander.',
    ],
  },
  {
    id: 'begun-bhaja', name: 'Crispy Baingan Fry', emoji: '🍆', style: 'Indian', minutes: 15,
    uses: { brinjal: '1, in thick rounds' },
    extras: { lemon: 'a squeeze' },
    basics: ['½ tsp turmeric', '½ tsp chilli powder', '2 tbsp rice flour or semolina', 'oil, salt'],
    steps: [
      'Rub the rounds with turmeric, chilli powder and salt. Leave for 5 minutes.',
      'Dust them with the flour.',
      'Shallow fry for 3 to 4 minutes a side, until soft inside and crisp outside.',
    ],
  },
  {
    id: 'aloo-baingan', name: 'Aloo Baingan', emoji: '🍆', style: 'Indian', minutes: 25,
    uses: { brinjal: '1, cubed', potato: '2, cubed' },
    extras: { tomato: '1, chopped', onion: '1, sliced', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp coriander powder', 'oil, salt'],
    steps: [
      'Crackle the cumin in oil and soften the onion.',
      'Add the potato and spices, cover and cook for 7 minutes.',
      'Add the brinjal and tomato, cover and cook for 10 minutes, until soft.',
    ],
  },
  {
    id: 'brinjal-bake', name: 'Cheesy Brinjal Bake', emoji: '🧀', style: 'Global', minutes: 35,
    uses: { brinjal: '1 large, sliced', 'pasta-sauce': '1 cup', cheese: '1 cup, grated' },
    basics: ['oil, salt'],
    steps: [
      'Brush the slices with oil, salt them and fry or roast until golden.',
      'Layer the brinjal, sauce and cheese in a dish, ending with cheese.',
      'Bake at 200°C for 15 minutes, until bubbling.',
    ],
  },

  // Okra
  {
    id: 'bhindi-masala', name: 'Bhindi Masala', emoji: '🌿', style: 'Indian', minutes: 25,
    uses: { okra: '300 g, sliced', onion: '1, sliced' },
    extras: { tomato: '1, chopped', 'green-chilli': '1', lemon: 'a squeeze' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp coriander powder', 'oil, salt'],
    steps: [
      'Wash and dry the okra completely before slicing, so it does not turn sticky.',
      'Fry the okra in oil for 10 minutes without a lid. Set it aside.',
      'Crackle the cumin, brown the onion, then add the tomato and spices.',
      'Return the okra, salt it and cook for 4 more minutes.',
    ],
  },
  {
    id: 'kurkuri-bhindi', name: 'Kurkuri Bhindi', emoji: '🌿', style: 'Indian', minutes: 20,
    uses: { okra: '250 g, in thin strips' },
    extras: { lemon: 'a squeeze' },
    basics: ['3 tbsp besan', '1 tbsp rice flour', '½ tsp chilli powder', 'oil for frying, salt'],
    steps: [
      'Toss the okra with besan, rice flour, chilli powder and salt.',
      'Fry in hot oil in small batches until crisp.',
      'Drain and eat right away.',
    ],
  },
  {
    id: 'dahi-bhindi', name: 'Dahi Bhindi', emoji: '🥣', style: 'Indian', minutes: 30,
    uses: { okra: '250 g, in 2 cm pieces', curd: '1 cup, whisked' },
    extras: { onion: '1, chopped', ginger: '1 inch', 'green-chilli': '1' },
    basics: ['1 tsp cumin seeds', '1 tsp besan', '½ tsp turmeric', 'oil, salt'],
    steps: [
      'Fry the okra in oil until lightly browned. Set it aside.',
      'Fry the cumin, onion, ginger and chilli.',
      'Whisk the besan and turmeric into the curd, add it on low heat and keep stirring.',
      'Add the okra and simmer gently for 5 minutes.',
    ],
  },

  // Tomato
  {
    id: 'tomato-soup', name: 'Roasted Tomato Soup', emoji: '🍅', style: 'Global', minutes: 25,
    uses: { tomato: '6, halved' },
    extras: { garlic: '3 cloves', onion: '1, chopped', butter: '1 tbsp', bread: 'to serve' },
    basics: ['1 tsp sugar', 'salt, pepper', 'oil'],
    steps: [
      'Fry the tomato, garlic and onion in oil until soft and a little charred.',
      'Add a cup of water and simmer for 10 minutes.',
      'Blend, strain if you like, then season with sugar, salt and pepper.',
    ],
  },
  {
    id: 'tomato-chutney', name: 'Tomato Garlic Chutney', emoji: '🍅', style: 'Indian', minutes: 15,
    uses: { tomato: '4, chopped', garlic: '4 cloves' },
    extras: { onion: '1, chopped', 'green-chilli': '1' },
    basics: ['1 tsp mustard seeds', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Fry the garlic, onion and tomato until thick and jammy.',
      'Cool and blend it with chilli powder and salt.',
      'Pour crackled mustard seeds on top.',
    ],
  },

  // Eggs
  {
    id: 'egg-curry', name: 'Egg Curry', emoji: '🥚', style: 'Indian', minutes: 30,
    uses: { eggs: '4, hard-boiled', tomato: '3, chopped', onion: '2, chopped' },
    extras: { ginger: '1 inch', garlic: '4 cloves', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['½ tsp turmeric', '1 tsp chilli powder', '1 tsp garam masala', 'oil, salt'],
    steps: [
      'Brown the onion with the ginger, garlic and chilli.',
      'Add the tomato and spices and cook until the oil separates.',
      'Add a cup of water and simmer for 5 minutes.',
      'Halve the eggs and warm them in the gravy.',
    ],
  },
  {
    id: 'egg-bhurji', name: 'Egg Bhurji', emoji: '🍳', style: 'Indian', minutes: 12,
    uses: { eggs: '4', onion: '1, chopped' },
    extras: { tomato: '1, chopped', 'green-chilli': '1', coriander: 'a handful', butter: '1 tbsp', bread: 'to serve' },
    basics: ['¼ tsp turmeric', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Soften the onion, chilli and tomato in butter or oil.',
      'Add the spices, then the beaten eggs.',
      'Stir until the eggs are fully set, and finish with coriander.',
    ],
  },
  {
    id: 'french-toast', name: 'French Toast', emoji: '🍞', style: 'Global', minutes: 12,
    uses: { bread: '4 slices', eggs: '2', milk: '½ cup' },
    extras: { butter: '1 tbsp', jam: 'to serve', 'mixed-berries': 'to serve' },
    basics: ['1 tbsp sugar', 'a pinch of cinnamon'],
    steps: [
      'Whisk the eggs, milk, sugar and cinnamon.',
      'Soak each slice for 20 seconds a side.',
      'Fry in butter or oil until golden and cooked through.',
    ],
  },
  {
    id: 'shakshuka', name: 'Shakshuka', emoji: '🍳', style: 'Global', minutes: 25,
    uses: { eggs: '4', tomato: '4, chopped', capsicum: '1, sliced' },
    extras: { onion: '1, sliced', garlic: '2 cloves', coriander: 'a handful', bread: 'to serve' },
    basics: ['1 tsp cumin powder', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Soften the onion, capsicum and garlic in oil.',
      'Add the tomato, spices and salt. Simmer for 10 minutes, until thick.',
      'Make four wells, crack in the eggs and cover until they set.',
    ],
  },

  // Broccoli
  {
    id: 'garlic-broccoli', name: 'Garlic Broccoli Stir-fry', emoji: '🥦', style: 'Global', minutes: 12,
    uses: { broccoli: '1 head, in florets', garlic: '4 cloves, sliced' },
    extras: { mushroom: '6, sliced', capsicum: '1, sliced', lemon: 'a squeeze' },
    basics: ['1 tbsp soy sauce', 'chilli flakes', 'oil'],
    steps: [
      'Sizzle the garlic in hot oil for 30 seconds.',
      'Add the vegetables and stir-fry for 5 minutes on high heat.',
      'Add the soy sauce and a splash of water, cover for 2 minutes and serve.',
    ],
  },
  {
    id: 'broccoli-cheese-soup', name: 'Broccoli Cheese Soup', emoji: '🍲', style: 'Global', minutes: 25,
    uses: { broccoli: '1 head, chopped', milk: '1 cup', cheese: '½ cup, grated' },
    extras: { onion: '1, chopped', garlic: '2 cloves', butter: '1 tbsp' },
    basics: ['1 tbsp flour', '1 cup water', 'salt, pepper'],
    steps: [
      'Soften the onion and garlic in butter or oil, then stir in the flour.',
      'Add the milk, water and broccoli. Simmer for 12 minutes.',
      'Blend half of it, then melt in the cheese off the heat.',
    ],
  },
  {
    id: 'malai-broccoli', name: 'Tandoori Broccoli', emoji: '🥦', style: 'Indian', minutes: 30,
    uses: { broccoli: '1 head, in florets', curd: '½ cup, thick' },
    extras: { ginger: '1 inch, grated', garlic: '3 cloves, grated', lemon: '½, juiced' },
    basics: ['1 tsp chilli powder', '1 tsp garam masala', '1 tbsp besan', 'oil, salt'],
    steps: [
      'Mix the curd with the besan, spices, ginger, garlic and lemon.',
      'Coat the broccoli and leave it for 10 minutes.',
      'Roast at 220°C or in a hot pan until the tips char.',
    ],
  },

  // Paneer
  {
    id: 'kadai-paneer', name: 'Kadai Paneer', emoji: '🍛', style: 'Indian', minutes: 30,
    uses: { paneer: '200 g, cubed', capsicum: '1, in squares', tomato: '3, chopped' },
    extras: { onion: '1, in petals', ginger: '1 inch', garlic: '3 cloves', coriander: 'a handful' },
    basics: ['1 tbsp coriander seeds', '2 dried red chillies', 'oil, salt'],
    steps: [
      'Toast the coriander seeds and chillies, then crush them.',
      'Fry the onion and capsicum on high heat for 3 minutes. Set aside.',
      'Cook the ginger, garlic and tomato with the crushed spice until thick.',
      'Return the vegetables with the paneer and toss for 3 minutes.',
    ],
  },
  {
    id: 'matar-paneer', name: 'Matar Paneer', emoji: '🍛', style: 'Indian', minutes: 30,
    uses: { paneer: '200 g, cubed', 'green-peas': '1 cup', tomato: '3, puréed' },
    extras: { onion: '1, chopped', ginger: '1 inch', garlic: '3 cloves', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp garam masala', 'oil, salt'],
    steps: [
      'Fry the cumin, onion, ginger and garlic until golden.',
      'Add the tomato and spices and cook until the oil separates.',
      'Add the peas with a cup of water and simmer for 8 minutes.',
      'Add the paneer and warm through.',
    ],
  },
  {
    id: 'paneer-tikka', name: 'Paneer Tikka', emoji: '🍢', style: 'Indian', minutes: 30,
    uses: { paneer: '200 g, in cubes', curd: '½ cup, thick', capsicum: '1, in squares' },
    extras: { onion: '1, in petals', lemon: '½, juiced', ginger: '1 inch, grated', garlic: '3 cloves, grated' },
    basics: ['1 tsp chilli powder', '1 tsp garam masala', '1 tbsp besan', 'oil, salt'],
    steps: [
      'Mix the curd, besan, spices, ginger, garlic, lemon and salt.',
      'Coat the paneer and vegetables. Leave for 10 minutes.',
      'Skewer them and char in a hot pan or oven, turning often.',
    ],
  },
  {
    id: 'paneer-bhurji', name: 'Paneer Bhurji', emoji: '🍳', style: 'Indian', minutes: 15,
    uses: { paneer: '200 g, crumbled', onion: '1, chopped' },
    extras: { tomato: '1, chopped', capsicum: '1, chopped', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '½ tsp garam masala', 'oil, salt'],
    steps: [
      'Fry the cumin, onion, chilli and capsicum for 4 minutes.',
      'Add the tomato and spices and cook until soft.',
      'Fold in the paneer for 2 minutes and finish with coriander.',
    ],
  },

  // Capsicum
  {
    id: 'besan-capsicum', name: 'Besan Shimla Mirch', emoji: '🫑', style: 'Indian', minutes: 20,
    uses: { capsicum: '3, diced' },
    extras: { onion: '1, chopped', lemon: 'a squeeze' },
    basics: ['4 tbsp besan', '1 tsp mustard seeds', '½ tsp turmeric', '½ tsp chilli powder', 'oil, salt'],
    steps: [
      'Roast the besan in a dry pan until it smells nutty. Set aside.',
      'Crackle the mustard seeds in oil and fry the onion and capsicum for 6 minutes.',
      'Add the spices and besan, sprinkle in water and steam for 3 minutes.',
    ],
  },
  {
    id: 'stuffed-capsicum', name: 'Stuffed Capsicum', emoji: '🫑', style: 'Indian', minutes: 35,
    uses: { capsicum: '4, tops off', potato: '3, boiled and mashed' },
    extras: { cheese: 'to top', coriander: 'a handful', 'green-chilli': '1', 'green-peas': '½ cup' },
    basics: ['1 tsp cumin seeds', '½ tsp garam masala', 'oil, salt'],
    steps: [
      'Fry the cumin, chilli and peas, then mix in the mash and spices.',
      'Fill the capsicums and top with cheese.',
      'Cook in a covered pan on low heat for 15 minutes, turning them once or twice.',
    ],
  },

  // Cauliflower
  {
    id: 'gobi-manchurian', name: 'Gobi Manchurian', emoji: '🥡', style: 'Indian', minutes: 35,
    uses: { cauliflower: '1 small, in florets', capsicum: '1, diced', garlic: '5 cloves, chopped' },
    extras: { ginger: '1 inch, chopped', 'green-chilli': '2, chopped', onion: '1, diced' },
    basics: ['½ cup cornflour and flour, mixed', '2 tbsp soy sauce', '2 tbsp ketchup', 'oil for frying'],
    steps: [
      'Coat the florets in a thick batter of the flours, salt and water. Fry until crisp.',
      'Fry the garlic, ginger, chilli, onion and capsicum on high heat.',
      'Add the soy sauce, ketchup and a splash of water.',
      'Toss in the florets and serve at once.',
    ],
  },
  {
    id: 'gobi-paratha', name: 'Gobi Paratha', emoji: '🫓', style: 'Indian', minutes: 35,
    uses: { cauliflower: '2 cups, finely grated' },
    extras: { ginger: '1 inch, grated', 'green-chilli': '1, chopped', coriander: 'a handful', curd: 'to serve' },
    basics: ['2 cups wheat flour', '½ tsp garam masala', 'ghee or oil, salt'],
    steps: [
      'Knead a soft dough and rest it for 10 minutes.',
      'Salt the cauliflower, squeeze out the water and season it.',
      'Fill, seal and roll out each paratha.',
      'Cook on a hot tawa with ghee until golden on both sides.',
    ],
  },
  {
    id: 'roast-cauliflower', name: 'Lemon Roast Cauliflower', emoji: '🍋', style: 'Global', minutes: 30,
    uses: { cauliflower: '1, in florets', lemon: '1' },
    extras: { garlic: '3 cloves', curd: 'to serve' },
    basics: ['1 tsp cumin powder', 'oil, salt, pepper'],
    steps: [
      'Toss the florets with oil, cumin, garlic, salt and pepper.',
      'Roast at 220°C for 22 minutes, until browned.',
      'Squeeze the lemon over and serve with curd.',
    ],
  },

  // Cabbage
  {
    id: 'cabbage-peas', name: 'Patta Gobi Matar', emoji: '🥬', style: 'Indian', minutes: 20,
    uses: { cabbage: '3 cups, shredded', 'green-peas': '½ cup' },
    extras: { ginger: '1 inch', 'green-chilli': '1', coriander: 'a handful', tomato: '1, chopped' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', 'oil, salt'],
    steps: [
      'Crackle the cumin with the ginger and chilli.',
      'Add the cabbage, peas, turmeric and salt.',
      'Cook uncovered for 10 minutes, so it keeps some bite.',
    ],
  },
  {
    id: 'curd-coleslaw', name: 'Curd Coleslaw', emoji: '🥗', style: 'Global', minutes: 10,
    uses: { cabbage: '2 cups, shredded', carrot: '1, grated', curd: '½ cup, thick' },
    extras: { lemon: '½, juiced', onion: '½, sliced' },
    basics: ['1 tsp mustard', '1 tsp sugar', 'salt, pepper'],
    steps: [
      'Whisk the curd, lemon, mustard, sugar, salt and pepper.',
      'Toss with the vegetables and chill for 5 minutes.',
    ],
  },
  {
    id: 'cabbage-chilla', name: 'Cabbage Chilla', emoji: '🥞', style: 'Indian', minutes: 20,
    uses: { cabbage: '1 cup, finely shredded', onion: '1, chopped' },
    extras: { 'green-chilli': '1', coriander: 'a handful', ginger: '1 inch, grated' },
    basics: ['1 cup besan', '½ tsp turmeric', '½ tsp ajwain', 'oil, salt'],
    steps: [
      'Whisk the besan, spices, salt and water into a pouring batter.',
      'Stir in all the vegetables.',
      'Cook thin pancakes on a hot pan, 3 minutes a side.',
    ],
  },

  // Cucumber
  {
    id: 'cucumber-raita', name: 'Cucumber Raita', emoji: '🥒', style: 'Indian', minutes: 8,
    uses: { cucumber: '1, grated', curd: '1 cup' },
    extras: { coriander: 'a handful', 'green-chilli': '½, chopped' },
    basics: ['½ tsp roasted cumin powder', 'salt'],
    steps: ['Squeeze the water out of the cucumber.', 'Whisk the curd with salt and cumin, then fold everything in.'],
  },
  {
    id: 'cucumber-sandwich', name: 'Chutney Cucumber Sandwich', emoji: '🥪', style: 'Indian', minutes: 10,
    uses: { cucumber: '1, thinly sliced', bread: '4 slices', butter: '1 tbsp, soft' },
    extras: { coriander: 'a handful, for chutney', 'green-chilli': '1', tomato: '1, sliced', cheese: '2 slices' },
    basics: ['chaat masala', 'salt'],
    steps: [
      'Blend the coriander, chilli and salt with a little water for a quick chutney.',
      'Butter the bread and spread the chutney.',
      'Layer the cucumber, tomato and cheese. Sprinkle with chaat masala and press shut.',
    ],
  },
  {
    id: 'cucumber-cooler', name: 'Cucumber Lemon Cooler', emoji: '🥤', style: 'Global', minutes: 5,
    uses: { cucumber: '1, chopped', lemon: '1, juiced' },
    extras: { ginger: '½ inch' },
    basics: ['2 tsp sugar', 'a pinch of black salt', 'cold water'],
    steps: ['Blend everything with 2 cups of cold water.', 'Strain and pour over ice.'],
  },

  // Lettuce
  {
    id: 'garden-salad', name: 'Garden Salad', emoji: '🥗', style: 'Global', minutes: 10,
    uses: { lettuce: '1 head, torn', cucumber: '1, sliced', tomato: '1, in wedges' },
    extras: { lemon: '½, juiced', onion: '½, sliced', carrot: '1, grated', cheese: 'a little, crumbled', 'sweet-corn': '¼ cup' },
    basics: ['2 tbsp olive oil', 'salt, pepper'],
    steps: [
      'Refresh limp lettuce in iced water for 5 minutes, then dry it.',
      'Shake the lemon, oil, salt and pepper in a jar.',
      'Toss everything just before eating.',
    ],
  },
  {
    id: 'lettuce-wraps', name: 'Paneer Lettuce Wraps', emoji: '🌯', style: 'Global', minutes: 20,
    uses: { lettuce: '6 large leaves', paneer: '150 g, crumbled', capsicum: '1, finely diced' },
    extras: { garlic: '2 cloves', carrot: '1, grated', lemon: 'a squeeze' },
    basics: ['1 tbsp soy sauce', '1 tsp chilli sauce', 'oil'],
    steps: [
      'Fry the garlic and capsicum for 2 minutes.',
      'Add the paneer and sauces and cook for 3 minutes.',
      'Spoon into lettuce leaves, top with carrot and roll up.',
    ],
  },
  {
    id: 'lettuce-pea-soup', name: 'Lettuce and Pea Soup', emoji: '🍲', style: 'Global', minutes: 20,
    uses: { lettuce: '1 head, shredded', 'green-peas': '1 cup' },
    extras: { onion: '1, chopped', butter: '1 tbsp', milk: '½ cup' },
    basics: ['2 cups water or stock', 'salt, pepper', 'oil'],
    steps: [
      'Soften the onion in butter or oil.',
      'Add the peas and water and simmer for 6 minutes.',
      'Add the lettuce for 2 minutes. It is fine if it was wilting.',
      'Blend with the milk and season.',
    ],
  },

  // Mushroom
  {
    id: 'mushroom-matar', name: 'Mushroom Matar', emoji: '🍄', style: 'Indian', minutes: 25,
    uses: { mushroom: '200 g, quartered', 'green-peas': '½ cup' },
    extras: { onion: '1, chopped', tomato: '2, chopped', ginger: '1 inch', garlic: '3 cloves', coriander: 'a handful' },
    basics: ['1 tsp cumin seeds', '½ tsp turmeric', '1 tsp garam masala', 'oil, salt'],
    steps: [
      'Fry the cumin, onion, ginger and garlic until golden.',
      'Add the tomato and spices and cook until thick.',
      'Add the mushroom and peas, cover and cook for 10 minutes.',
    ],
  },
  {
    id: 'garlic-mushrooms', name: 'Garlic Butter Mushrooms', emoji: '🍄', style: 'Global', minutes: 12,
    uses: { mushroom: '200 g, halved', garlic: '4 cloves, chopped', butter: '2 tbsp' },
    extras: { lemon: 'a squeeze', coriander: 'a little', bread: 'to serve' },
    basics: ['salt, pepper'],
    steps: [
      'Fry the mushrooms in a hot dry pan until their water is gone.',
      'Add the butter and garlic and cook for 2 minutes.',
      'Finish with lemon, salt and pepper.',
    ],
  },
  {
    id: 'mushroom-soup', name: 'Creamy Mushroom Soup', emoji: '🍲', style: 'Global', minutes: 25,
    uses: { mushroom: '200 g, sliced', milk: '1½ cups', onion: '1, chopped' },
    extras: { garlic: '2 cloves', butter: '1 tbsp' },
    basics: ['1 tbsp flour', 'salt, pepper', 'oil'],
    steps: [
      'Brown the mushroom, onion and garlic in butter or oil.',
      'Stir in the flour, then the milk, a little at a time.',
      'Simmer for 8 minutes, blend half and season.',
    ],
  },

  // Coriander, ginger, garlic, chilli, lemon
  {
    id: 'green-chutney', name: 'Green Chutney', emoji: '🌿', style: 'Indian', minutes: 5,
    uses: { coriander: '1 bunch', 'green-chilli': '2' },
    extras: { lemon: '½, juiced', ginger: '1 inch', garlic: '1 clove' },
    basics: ['½ tsp cumin seeds', 'salt'],
    steps: [
      'Blend everything with 2 tablespoons of cold water until smooth.',
      'Freeze what you will not use this week in an ice tray.',
    ],
  },
  {
    id: 'kothimbir-vadi', name: 'Kothimbir Vadi', emoji: '🌿', style: 'Indian', minutes: 35,
    uses: { coriander: '2 cups, chopped' },
    extras: { ginger: '1 inch, grated', 'green-chilli': '2, chopped' },
    basics: ['1 cup besan', '2 tbsp rice flour', '½ tsp turmeric', '1 tbsp sesame seeds', 'oil, salt'],
    steps: [
      'Mix everything with just enough water for a thick batter.',
      'Steam in a greased tin for 15 minutes. Cool and cut into squares.',
      'Pan-fry the squares until crisp.',
    ],
  },
  {
    id: 'coriander-rice', name: 'Coriander Rice', emoji: '🍚', style: 'Indian', minutes: 25,
    uses: { coriander: '1 bunch', onion: '1, sliced' },
    extras: { garlic: '3 cloves', ginger: '1 inch', 'green-chilli': '2', 'green-peas': '½ cup' },
    basics: ['1 cup rice', '1 tsp cumin seeds', '2 cloves', 'oil, salt'],
    steps: [
      'Blend the coriander, garlic, ginger and chilli with a little water.',
      'Fry the cumin, cloves and onion, then the green paste for 3 minutes.',
      'Add the rice, peas, salt and 2 cups of water. Cover and cook until fluffy.',
    ],
  },
  {
    id: 'ginger-lemon-tea', name: 'Ginger Lemon Tea', emoji: '🍵', style: 'Global', minutes: 8,
    uses: { ginger: '1 inch, sliced', lemon: '½, juiced' },
    basics: ['2 cups water', 'honey to taste'],
    steps: ['Simmer the ginger in the water for 5 minutes.', 'Strain, then stir in lemon and honey.'],
  },
  {
    id: 'ginger-garlic-cubes', name: 'Ginger Garlic Freezer Cubes', emoji: '🧊', style: 'Indian', minutes: 10,
    uses: { ginger: '100 g, peeled', garlic: '1 bulb, peeled' },
    basics: ['1 tbsp oil', 'a pinch of salt'],
    steps: [
      'Blend the ginger and garlic with the oil and salt.',
      'Spoon into an ice tray and freeze.',
      'Drop a cube straight into any curry for the next 3 months.',
    ],
  },
  {
    id: 'adrak-chai', name: 'Adrak Chai', emoji: '☕', style: 'Indian', minutes: 8,
    uses: { ginger: '1 inch, crushed', milk: '1 cup' },
    basics: ['1 cup water', '2 tsp tea leaves', 'sugar', 'cardamom'],
    steps: ['Boil the water, ginger and cardamom for 2 minutes.', 'Add tea, sugar and milk. Boil up twice and strain.'],
  },
  {
    id: 'lemon-rice', name: 'Lemon Rice', emoji: '🍋', style: 'Indian', minutes: 15,
    uses: { lemon: '1, juiced' },
    extras: { 'green-chilli': '2, slit', coriander: 'a handful', carrot: '1, grated', ginger: '½ inch' },
    basics: ['2 cups cooked rice', '1 tsp mustard seeds', '2 tbsp peanuts', 'curry leaves', '½ tsp turmeric', 'oil, salt'],
    steps: [
      'Fry the mustard seeds, peanuts, curry leaves, chilli and ginger.',
      'Add the turmeric and carrot, then the rice and salt.',
      'Turn off the heat and stir in the lemon juice.',
    ],
  },
  {
    id: 'nimbu-pani', name: 'Masala Nimbu Pani', emoji: '🥤', style: 'Indian', minutes: 5,
    uses: { lemon: '2, juiced' },
    extras: { ginger: 'a little, grated' },
    basics: ['3 tsp sugar', 'black salt', 'roasted cumin powder', 'cold water'],
    steps: ['Stir everything into 3 cups of cold water until the sugar dissolves.', 'Serve over ice.'],
  },
  {
    id: 'garlic-bread', name: 'Garlic Bread', emoji: '🥖', style: 'Global', minutes: 12,
    uses: { garlic: '4 cloves, grated', bread: '4 slices', butter: '3 tbsp, soft' },
    extras: { coriander: 'a little, chopped', cheese: '½ cup, grated' },
    basics: ['chilli flakes', 'salt'],
    steps: ['Mix the butter, garlic, coriander and salt.', 'Spread on the bread and top with cheese.', 'Toast until golden and bubbling.'],
  },
  {
    id: 'dal-tadka', name: 'Lehsuni Dal Tadka', emoji: '🍲', style: 'Indian', minutes: 25,
    uses: { garlic: '6 cloves, sliced' },
    extras: { tomato: '1, chopped', onion: '1, chopped', 'green-chilli': '1', coriander: 'a handful' },
    basics: ['1 cup toor dal', '½ tsp turmeric', '1 tsp cumin seeds', '2 dried red chillies', 'ghee, salt'],
    steps: [
      'Pressure cook the dal with turmeric, salt and 3 cups of water.',
      'Fry the onion and tomato and stir them in.',
      'Brown the garlic, cumin and red chillies in ghee and pour over the top.',
    ],
  },
  {
    id: 'mirchi-pickle', name: 'Instant Mirchi Pickle', emoji: '🌶️', style: 'Indian', minutes: 10,
    uses: { 'green-chilli': '10, slit', lemon: '1, juiced' },
    basics: ['1 tbsp crushed mustard seeds', '½ tsp turmeric', '1 tsp salt', '2 tbsp hot oil'],
    steps: ['Mix the chillies with mustard, turmeric and salt.', 'Pour over the hot oil and the lemon juice.', 'Keep in the fridge and finish within a week.'],
  },
  {
    id: 'thecha', name: 'Mirchi Thecha', emoji: '🌶️', style: 'Indian', minutes: 10,
    uses: { 'green-chilli': '8', garlic: '6 cloves' },
    extras: { coriander: 'a handful', lemon: 'a squeeze' },
    basics: ['2 tbsp peanuts', 'oil, salt'],
    steps: ['Blister the chillies, garlic and peanuts in a little oil.', 'Pound them coarsely with salt and coriander.'],
  },

  // Onion
  {
    id: 'kanda-bhaji', name: 'Kanda Bhaji', emoji: '🧅', style: 'Indian', minutes: 20,
    uses: { onion: '3, thinly sliced' },
    extras: { 'green-chilli': '2, chopped', coriander: 'a handful' },
    basics: ['1 cup besan', '½ tsp ajwain', '½ tsp chilli powder', 'oil for frying, salt'],
    steps: [
      'Salt the onion and leave it for 5 minutes to release water.',
      'Mix in the besan and spices. Add no extra water.',
      'Fry small clumps in medium-hot oil until deep golden.',
    ],
  },
  {
    id: 'rava-uttapam', name: 'Onion Tomato Uttapam', emoji: '🥞', style: 'Indian', minutes: 20,
    uses: { onion: '1, chopped', tomato: '1, chopped', curd: '½ cup' },
    extras: { 'green-chilli': '1', coriander: 'a handful', capsicum: '½, chopped' },
    basics: ['1 cup semolina', 'oil, salt'],
    steps: [
      'Mix the semolina, curd, salt and ½ cup of water. Rest for 10 minutes.',
      'Pour thick rounds on a hot pan and scatter the vegetables on top.',
      'Cook for 3 minutes a side with a little oil.',
    ],
  },
  {
    id: 'onion-cheese-toast', name: 'Sticky Onion Cheese Toast', emoji: '🧅', style: 'Global', minutes: 25,
    uses: { onion: '2, sliced', bread: '4 slices', cheese: '½ cup, grated' },
    extras: { butter: '1 tbsp' },
    basics: ['1 tsp sugar', 'oil, salt, pepper'],
    steps: [
      'Cook the onion slowly in butter or oil with the sugar for 15 minutes, until sticky.',
      'Pile it on the bread and cover with cheese.',
      'Toast until the cheese melts.',
    ],
  },

  // Milk and curd
  {
    id: 'rice-kheer', name: 'Rice Kheer', emoji: '🍮', style: 'Indian', minutes: 45,
    uses: { milk: '1 litre' },
    basics: ['¼ cup rice', '4 tbsp sugar', 'cardamom', 'a few nuts'],
    steps: [
      'Bring the milk to a boil, add the washed rice and lower the heat.',
      'Simmer for 35 minutes, stirring often, until thick and creamy.',
      'Add the sugar, cardamom and nuts.',
    ],
  },
  {
    id: 'homemade-paneer', name: 'Homemade Paneer', emoji: '🧀', style: 'Indian', minutes: 25,
    uses: { milk: '1 litre', lemon: '1, juiced' },
    basics: ['a clean cloth', 'a pinch of salt'],
    steps: [
      'Boil the milk, then turn off the heat.',
      'Add lemon juice a little at a time, until it splits.',
      'Strain through the cloth, rinse and squeeze.',
      'Press under something heavy for 15 minutes. Use within 3 days.',
    ],
  },
  {
    id: 'kadhi', name: 'Kadhi', emoji: '🍲', style: 'Indian', minutes: 30,
    uses: { curd: '1 cup' },
    extras: { ginger: '1 inch', 'green-chilli': '1', onion: '1, sliced', coriander: 'a handful' },
    basics: ['3 tbsp besan', '½ tsp turmeric', '1 tsp cumin seeds', '¼ tsp fenugreek seeds', 'ghee, salt'],
    steps: [
      'Whisk the curd, besan, turmeric, salt and 3 cups of water until smooth.',
      'Fry the cumin, fenugreek, ginger, chilli and onion in ghee.',
      'Pour in the curd mix and stir until it boils, then simmer for 20 minutes.',
    ],
  },
  {
    id: 'curd-rice', name: 'Curd Rice', emoji: '🍚', style: 'Indian', minutes: 15,
    uses: { curd: '1 cup' },
    extras: { milk: '¼ cup', carrot: '1, grated', cucumber: '½, chopped', 'green-chilli': '1', ginger: '½ inch', coriander: 'a little' },
    basics: ['1½ cups cooked rice', '1 tsp mustard seeds', 'curry leaves', 'oil, salt'],
    steps: [
      'Mash the rice lightly and mix in the curd, milk and salt.',
      'Fold in the carrot and cucumber.',
      'Crackle the mustard seeds, curry leaves, chilli and ginger, and pour over.',
    ],
  },
  {
    id: 'masala-chaas', name: 'Masala Chaas', emoji: '🥛', style: 'Indian', minutes: 5,
    uses: { curd: '1 cup' },
    extras: { coriander: 'a little', ginger: '½ inch', 'green-chilli': '¼' },
    basics: ['2 cups cold water', 'roasted cumin powder', 'black salt'],
    steps: ['Blend everything until frothy.', 'Serve cold.'],
  },

  // Bread, cheese, butter
  {
    id: 'bread-upma', name: 'Bread Upma', emoji: '🍞', style: 'Indian', minutes: 15,
    uses: { bread: '5 slices, cubed', onion: '1, chopped', tomato: '1, chopped' },
    extras: { 'green-chilli': '1', coriander: 'a handful', lemon: 'a squeeze', 'green-peas': '¼ cup' },
    basics: ['1 tsp mustard seeds', 'curry leaves', '½ tsp turmeric', 'oil, salt'],
    steps: [
      'Crackle the mustard seeds and curry leaves, then soften the onion and chilli.',
      'Add the tomato, peas, turmeric and salt and cook until mushy.',
      'Toss in the bread for 3 minutes. Slightly stale bread is best.',
    ],
  },
  {
    id: 'shahi-tukda', name: 'Shahi Tukda', emoji: '🍮', style: 'Indian', minutes: 30,
    uses: { bread: '4 slices', milk: '500 ml' },
    extras: { butter: 'for frying' },
    basics: ['4 tbsp sugar', 'ghee', 'cardamom', 'a few nuts'],
    steps: [
      'Simmer the milk with sugar and cardamom until it halves.',
      'Fry the bread triangles in ghee or butter until crisp.',
      'Pour the thick milk over and top with nuts.',
    ],
  },
  {
    id: 'chilli-cheese-toast', name: 'Chilli Cheese Toast', emoji: '🧀', style: 'Indian', minutes: 10,
    uses: { cheese: '1 cup, grated', bread: '4 slices' },
    extras: { capsicum: '½, chopped', onion: '½, chopped', 'green-chilli': '1, chopped', butter: '1 tbsp' },
    basics: ['chilli flakes', 'pepper'],
    steps: ['Mix the cheese with the capsicum, onion and chilli.', 'Butter the bread and pile it on.', 'Toast until the cheese blisters.'],
  },
  {
    id: 'mac-and-cheese', name: 'Stovetop Mac and Cheese', emoji: '🍝', style: 'Global', minutes: 20,
    uses: { cheese: '1½ cups, grated', milk: '1 cup' },
    extras: { butter: '1 tbsp', broccoli: 'a few florets', 'sweet-corn': '½ cup' },
    basics: ['200 g macaroni', '1 tbsp flour', 'salt, pepper'],
    steps: [
      'Boil the pasta, adding any vegetables for the last 3 minutes. Drain.',
      'Cook the flour in butter or oil for a minute, then whisk in the milk until thick.',
      'Melt in the cheese and fold the pasta through.',
    ],
  },
  {
    id: 'butter-biscuits', name: 'Butter Biscuits', emoji: '🍪', style: 'Global', minutes: 30,
    uses: { butter: '100 g, soft' },
    extras: { jam: 'a little, to fill' },
    basics: ['1 cup flour', '¼ cup sugar', 'a pinch of salt'],
    steps: [
      'Rub everything into a dough and rest it for 10 minutes.',
      'Shape small rounds. Press a thumb in and fill with jam if you like.',
      'Bake at 170°C for 15 minutes, until pale gold.',
    ],
  },

  // Sauce, cereal, jam, juice
  {
    id: 'quick-pasta', name: 'Weeknight Pasta', emoji: '🍝', style: 'Global', minutes: 15,
    uses: { 'pasta-sauce': '1 cup' },
    extras: { cheese: 'to top', garlic: '2 cloves', mushroom: '6, sliced', spinach: 'a handful', capsicum: '½, sliced' },
    basics: ['200 g pasta', 'chilli flakes', 'oil, salt'],
    steps: [
      'Boil the pasta and save a cup of its water.',
      'Fry the garlic and any vegetables, then add the sauce.',
      'Toss in the pasta with a splash of its water and top with cheese.',
    ],
  },
  {
    id: 'bread-pizza', name: 'Bread Pizza', emoji: '🍕', style: 'Global', minutes: 12,
    uses: { bread: '4 slices', 'pasta-sauce': '4 tbsp', cheese: '1 cup, grated' },
    extras: { capsicum: '½, diced', onion: '½, sliced', 'sweet-corn': '¼ cup', mushroom: '3, sliced' },
    basics: ['oregano', 'chilli flakes'],
    steps: ['Spread the sauce over the bread.', 'Add the toppings and cheese.', 'Cook covered on low heat until the base is crisp and the cheese melts.'],
  },
  {
    id: 'cereal-parfait', name: 'Crunchy Curd Parfait', emoji: '🍨', style: 'Global', minutes: 5,
    uses: { cereal: '1 cup', curd: '1 cup, chilled' },
    extras: { 'mixed-berries': '½ cup', jam: '1 tbsp' },
    basics: ['honey'],
    steps: ['Layer the curd, cereal and fruit or jam in a glass.', 'Drizzle with honey and eat while it is crunchy.'],
  },
  {
    id: 'cereal-bars', name: 'No-bake Cereal Bars', emoji: '🍫', style: 'Global', minutes: 15,
    uses: { cereal: '2 cups', butter: '3 tbsp' },
    extras: { jam: '1 tbsp' },
    basics: ['4 tbsp honey', '2 tbsp peanut butter'],
    steps: ['Melt the butter, honey and peanut butter together.', 'Stir in the cereal and press into a lined tin.', 'Chill for an hour and slice.'],
  },
  {
    id: 'cereal-chivda', name: 'Cereal Chivda', emoji: '🥜', style: 'Indian', minutes: 12,
    uses: { cereal: '3 cups, plain cornflakes' },
    extras: { 'green-chilli': '2, chopped' },
    basics: ['3 tbsp peanuts', 'curry leaves', '½ tsp turmeric', '1 tsp sugar', 'oil, salt'],
    steps: ['Fry the peanuts, curry leaves and chilli until crisp.', 'Add the turmeric, salt and sugar.', 'Toss in the cereal, cool and store in a jar.'],
  },
  {
    id: 'jam-pockets', name: 'Jam Toast Pockets', emoji: '🥪', style: 'Global', minutes: 10,
    uses: { jam: '4 tbsp', bread: '4 slices', butter: '1 tbsp' },
    basics: ['a pinch of cinnamon sugar'],
    steps: ['Spread jam on half the slices, close them and seal the edges with a fork.', 'Fry in butter until golden.', 'Roll in cinnamon sugar.'],
  },
  {
    id: 'jam-lassi', name: 'Jam Lassi', emoji: '🥛', style: 'Indian', minutes: 5,
    uses: { jam: '2 tbsp', curd: '1 cup' },
    extras: { milk: '¼ cup' },
    basics: ['ice'],
    steps: ['Blend the curd, jam, milk and ice until frothy.', 'Swirl a little extra jam around the glass and pour.'],
  },
  {
    id: 'orange-ginger-fizz', name: 'Orange Ginger Fizz', emoji: '🍹', style: 'Global', minutes: 5,
    uses: { 'orange-juice': '1 cup', ginger: '1 inch, grated' },
    extras: { lemon: 'a squeeze' },
    basics: ['1 cup soda water', 'ice'],
    steps: ['Squeeze the ginger juice into the orange juice.', 'Top up with soda and ice.'],
  },
  {
    id: 'orange-pops', name: 'Orange Ice Pops', emoji: '🍡', style: 'Global', minutes: 5,
    uses: { 'orange-juice': '2 cups' },
    extras: { 'mixed-berries': 'a handful' },
    basics: ['ice pop moulds or small cups', '1 tbsp sugar'],
    steps: ['Stir the sugar into the juice until it dissolves.', 'Drop the berries into the moulds and pour the juice over.', 'Freeze overnight.'],
  },

  // Freezer
  {
    id: 'berry-smoothie', name: 'Berry Smoothie', emoji: '🫐', style: 'Global', minutes: 5,
    uses: { 'mixed-berries': '1 cup', milk: '1 cup' },
    extras: { curd: '¼ cup' },
    basics: ['1 tbsp honey'],
    steps: ['Blend everything straight from the freezer until thick.', 'Drink right away.'],
  },
  {
    id: 'berry-compote', name: 'Berry Compote', emoji: '🫐', style: 'Global', minutes: 12,
    uses: { 'mixed-berries': '2 cups' },
    extras: { lemon: '½, juiced' },
    basics: ['3 tbsp sugar'],
    steps: ['Simmer the berries, sugar and lemon for 10 minutes.', 'Cool. Spoon over toast, curd or ice cream.'],
  },
  {
    id: 'berry-sundae', name: 'Warm Berry Sundae', emoji: '🍨', style: 'Global', minutes: 8,
    uses: { 'ice-cream': '4 scoops', 'mixed-berries': '1 cup' },
    extras: { cereal: 'a handful, for crunch' },
    basics: ['1 tbsp sugar'],
    steps: ['Warm the berries with the sugar until they burst.', 'Pour over the ice cream and top with cereal.'],
  },
  {
    id: 'thick-shake', name: 'Ice Cream Thick Shake', emoji: '🥤', style: 'Global', minutes: 5,
    uses: { 'ice-cream': '3 scoops', milk: '¾ cup' },
    extras: { 'mixed-berries': '¼ cup' },
    basics: ['ice'],
    steps: ['Blend for 20 seconds, so it stays thick.', 'Serve with a wide straw.'],
  },
  {
    id: 'affogato', name: 'Affogato', emoji: '☕', style: 'Global', minutes: 5,
    uses: { 'ice-cream': '2 scoops' },
    basics: ['2 shots of strong hot coffee'],
    steps: ['Scoop the ice cream into two cups.', 'Pour the hot coffee over at the table.'],
  },
  {
    id: 'masala-corn', name: 'Butter Masala Corn', emoji: '🌽', style: 'Indian', minutes: 8,
    uses: { 'sweet-corn': '2 cups', butter: '1 tbsp' },
    extras: { lemon: '½, juiced', coriander: 'a little' },
    basics: ['½ tsp chilli powder', 'chaat masala', 'salt'],
    steps: ['Steam or boil the corn for 4 minutes and drain.', 'Toss with the butter, spices and lemon while hot.'],
  },
  {
    id: 'sweet-corn-soup', name: 'Sweet Corn Soup', emoji: '🍲', style: 'Global', minutes: 20,
    uses: { 'sweet-corn': '1½ cups' },
    extras: { carrot: '1, finely diced', cabbage: '½ cup, shredded', ginger: '½ inch', garlic: '2 cloves' },
    basics: ['3 cups water or stock', '1 tbsp cornflour', '1 tsp vinegar', 'salt, pepper'],
    steps: ['Blend half the corn with a little water.', 'Simmer it with the rest of the corn and the vegetables for 8 minutes.', 'Thicken with cornflour mixed in water, then season.'],
  },
  {
    id: 'corn-cheese-balls', name: 'Corn Cheese Balls', emoji: '🧀', style: 'Global', minutes: 35,
    uses: { 'sweet-corn': '1 cup', cheese: '1 cup, grated', potato: '2, boiled and mashed' },
    extras: { 'green-chilli': '1, chopped', coriander: 'a little' },
    basics: ['½ cup breadcrumbs', '2 tbsp cornflour', 'oil for frying, salt'],
    steps: ['Mash everything except the breadcrumbs together.', 'Roll into balls and coat in breadcrumbs.', 'Fry until golden, or bake at 200°C for 18 minutes.'],
  },
  {
    id: 'masala-fries', name: 'Masala Fries', emoji: '🍟', style: 'Indian', minutes: 20,
    uses: { 'french-fries': '300 g' },
    extras: { lemon: 'a squeeze', coriander: 'a little' },
    basics: ['½ tsp chilli powder', 'chaat masala', 'oil'],
    steps: ['Bake or fry the fries from frozen until crisp.', 'Shake with the spices while still hot.'],
  },
  {
    id: 'chilli-fries', name: 'Honey Chilli Fries', emoji: '🍟', style: 'Indian', minutes: 25,
    uses: { 'french-fries': '300 g', capsicum: '1, sliced', garlic: '4 cloves, chopped' },
    extras: { onion: '1, sliced', 'green-chilli': '1', ginger: '½ inch' },
    basics: ['2 tbsp soy sauce', '2 tbsp ketchup', '1 tbsp honey', 'sesame seeds', 'oil'],
    steps: ['Cook the fries until very crisp.', 'Stir-fry the garlic, capsicum and onion for 2 minutes.', 'Add the sauces and honey, then toss in the fries.'],
  },
  {
    id: 'loaded-fries', name: 'Loaded Cheese Fries', emoji: '🍟', style: 'Global', minutes: 22,
    uses: { 'french-fries': '300 g', cheese: '1 cup, grated' },
    extras: { 'sweet-corn': '¼ cup', onion: '½, chopped', tomato: '1, diced', 'green-chilli': '1' },
    basics: ['chilli flakes'],
    steps: ['Bake the fries until crisp.', 'Scatter over the cheese and corn and bake for 3 more minutes.', 'Top with fresh tomato and onion.'],
  },
  {
    id: 'paneer-pizza', name: 'Paneer Topped Pizza', emoji: '🍕', style: 'Indian', minutes: 20,
    uses: { 'frozen-pizza': '1', paneer: '100 g, cubed' },
    extras: { capsicum: '½, sliced', onion: '½, sliced', 'green-chilli': '1' },
    basics: ['½ tsp chilli powder', '½ tsp garam masala', 'oil, salt'],
    steps: ['Toss the paneer with the spices, salt and a little oil.', 'Scatter it over the frozen pizza with the vegetables.', 'Bake as the pack says, until crisp.'],
  },
  {
    id: 'veggie-pizza', name: 'Loaded Veggie Pizza', emoji: '🍕', style: 'Global', minutes: 18,
    uses: { 'frozen-pizza': '1', capsicum: '½, sliced' },
    extras: { onion: '½, sliced', mushroom: '4, sliced', 'sweet-corn': '¼ cup', tomato: '1, sliced', cheese: 'a little extra' },
    basics: ['oregano', 'chilli flakes'],
    steps: ['Pile the vegetables and extra cheese on the frozen pizza.', 'Bake as the pack says, plus 2 or 3 minutes.'],
  },
  {
    id: 'paneer-kathi-roll', name: 'Paneer Kathi Roll', emoji: '🌯', style: 'Indian', minutes: 20,
    uses: { 'frozen-paratha': '2', paneer: '150 g, in strips', onion: '1, sliced' },
    extras: { capsicum: '½, sliced', lemon: 'a squeeze', coriander: 'a little', curd: '2 tbsp' },
    basics: ['½ tsp chilli powder', '½ tsp garam masala', 'oil, salt'],
    steps: ['Cook the parathas from frozen until golden.', 'Fry the paneer, onion and capsicum with the spices.', 'Fill, squeeze over the lemon and roll up.'],
  },
  {
    id: 'egg-roll', name: 'Kolkata Egg Roll', emoji: '🌯', style: 'Indian', minutes: 15,
    uses: { 'frozen-paratha': '2', eggs: '2', onion: '1, sliced' },
    extras: { 'green-chilli': '1', cucumber: '½, in strips', lemon: 'a squeeze' },
    basics: ['ketchup', 'chaat masala', 'oil, salt'],
    steps: ['Cook the paratha on one side.', 'Pour a beaten egg on the pan, press the paratha on top and cook until set.', 'Fill with onion, cucumber and chilli, and roll up.'],
  },
  {
    id: 'paratha-quesadilla', name: 'Paratha Quesadilla', emoji: '🫓', style: 'Global', minutes: 12,
    uses: { 'frozen-paratha': '2', cheese: '1 cup, grated' },
    extras: { 'sweet-corn': '¼ cup', capsicum: '½, chopped', onion: '½, chopped', 'green-chilli': '1' },
    basics: ['chilli flakes'],
    steps: ['Half-cook the parathas from frozen.', 'Cover one with the cheese and vegetables and lay the other on top.', 'Press and cook both sides until the cheese melts. Cut into wedges.'],
  },
  {
    id: 'chicken-curry', name: 'Home-style Chicken Curry', emoji: '🍛', style: 'Indian', minutes: 45,
    uses: { 'frozen-chicken': '500 g, thawed', onion: '2, chopped', tomato: '2, chopped' },
    extras: { ginger: '1 inch', garlic: '5 cloves', 'green-chilli': '1', curd: '2 tbsp', coriander: 'a handful' },
    basics: ['½ tsp turmeric', '1 tsp chilli powder', '1 tsp garam masala', 'oil, salt'],
    steps: [
      'Thaw the chicken in the fridge overnight, not on the counter.',
      'Brown the onion well, then add the ginger, garlic and chilli.',
      'Add the tomato, spices and curd and cook until thick.',
      'Add the chicken and a cup of water. Cover and simmer for 25 minutes, until no pink is left.',
    ],
  },
  {
    id: 'butter-chicken', name: 'Butter Chicken', emoji: '🍛', style: 'Indian', minutes: 50,
    uses: { 'frozen-chicken': '500 g, thawed', butter: '3 tbsp', tomato: '5, puréed', curd: '½ cup' },
    extras: { ginger: '1 inch', garlic: '5 cloves', lemon: '½, juiced', milk: '¼ cup' },
    basics: ['1 tbsp chilli powder', '1 tsp garam masala', '1 tsp kasuri methi', '1 tsp sugar', 'salt'],
    steps: [
      'Coat the thawed chicken in curd, chilli powder, lemon and salt for 15 minutes.',
      'Sear it in a hot pan until charred at the edges.',
      'Cook the ginger, garlic and tomato in the butter for 15 minutes.',
      'Add the chicken, garam masala, sugar and kasuri methi. Simmer until no pink is left.',
    ],
  },
  {
    id: 'lemon-chicken', name: 'Lemon Garlic Chicken', emoji: '🍗', style: 'Global', minutes: 35,
    uses: { 'frozen-chicken': '400 g, thawed', lemon: '1', garlic: '5 cloves, chopped' },
    extras: { butter: '1 tbsp', broccoli: 'a few florets', potato: '2, thinly sliced' },
    basics: ['oil, salt, pepper', 'dried herbs'],
    steps: [
      'Season the thawed chicken and brown it on both sides.',
      'Add the garlic, lemon juice, butter and a splash of water.',
      'Cover and cook for 15 to 20 minutes, until the juices run clear.',
    ],
  },
];
