// src/utils/quickIdea.js
// "FIBOW Quick Idea": builds a simple meal from EXACTLY the user's ingredients with plain rules
// (no AI, no API call). Always offered, so the user can cook now if longer recipes don't suit them.

const BREADS = ['bread', 'tortilla'];
const PROTEINS = ['tuna', 'chicken', 'eggs', 'beans'];
const CHEESES = ['cheese', 'feta'];
const VEGGIES = ['spinach', 'tomato', 'onion', 'potato', 'bell pepper'];
const GRAINS = ['rice', 'pasta'];

// Rough cost per serving in dollars (used only for the savings estimate)
const COST = {
  eggs: 0.5, chicken: 2, tuna: 1.2, beans: 0.6, cheese: 0.6, feta: 0.7, milk: 0.2, yogurt: 0.5,
  bread: 0.4, tortilla: 0.5, rice: 0.3, pasta: 0.4,
  spinach: 0.5, tomato: 0.4, onion: 0.2, potato: 0.3, 'bell pepper': 0.6,
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
// "Tuna", "Tuna & Onion", "Tuna, Onion & Cheese"
const titleJoin = (list) => {
  const names = list.slice(0, 3).map(capitalize);
  return names.length <= 2 ? names.join(' & ') : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
};
const joinNames = (list) =>
  list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;

/**
 * @param {string[]} ingredients - what the user selected, e.g. ['Tuna', 'Bread', 'Onion']
 * @returns {object|null} a recipe-shaped object (same fields the screens already use) or null
 */
export function createQuickIdea(ingredients) {
  const items = ingredients.map((name) => name.toLowerCase());
  const has = (group) => items.filter((item) => group.includes(item));

  const breads = has(BREADS);
  const proteins = has(PROTEINS);
  const cheeses = has(CHEESES);
  const veggies = has(VEGGIES);
  const grains = has(GRAINS);
  const others = items.filter(
    (item) => ![...BREADS, ...PROTEINS, ...CHEESES, ...VEGGIES, ...GRAINS].includes(item)
  );

  const steps = [];
  let title = '';
  let imageQuery = ''; // short dish name used to find a matching photo with the API
  let photoIngredient = ''; // backup photo: the ingredient that best shows the dish
  let minutes = 5;
  let used = [];

  // Shared "prepare" steps
  const prepSteps = (list) => {
    if (list.includes('eggs')) {
      steps.push('Cook the eggs in a hot pan with a little oil for 3 minutes (scrambled or fried).');
      minutes += 3;
    }
    if (list.includes('chicken')) {
      steps.push('Warm the cooked chicken in a pan or microwave until hot.');
      minutes += 5;
    }
    if (list.includes('potato')) {
      steps.push('Slice the potato thinly and microwave it for 4 minutes until soft.');
      minutes += 5;
    }
    const toSlice = list.filter((item) => ['onion', 'tomato', 'bell pepper'].includes(item));
    if (toSlice.length) steps.push(`Slice the ${joinNames(toSlice)} thinly.`);
  };

  if (breads.length && (proteins.length || cheeses.length || veggies.length || others.length)) {
    // 1) Sandwich or wrap
    const base = breads[0];
    const fillings = [...proteins, ...cheeses, ...veggies, ...others];
    used = [base, ...fillings];
    title = `${titleJoin(fillings)} ${base === 'tortilla' ? 'Wrap' : 'Sandwich'}`;
    imageQuery = `${fillings[0]} ${base === 'tortilla' ? 'wrap' : 'sandwich'}`;
    photoIngredient = fillings[0];
    prepSteps(fillings);
    const main = [...proteins, ...cheeses, ...others];
    const toppings = veggies;
    if (main.length) steps.push(`Put the ${joinNames(main)} on the ${base}.`);
    if (toppings.length) steps.push(`Add the ${joinNames(toppings)} on top.`);
    steps.push(base === 'tortilla' ? 'Roll the tortilla tightly and cut it in half.' : 'Close the sandwich and press it gently.');
    steps.push('Optional: toast it for 2 minutes if you like it warm.');
  } else if (proteins.includes('eggs')) {
    // 2) Omelette
    const extras = [...veggies, ...cheeses, ...proteins.filter((p) => p !== 'eggs'), ...others];
    used = ['eggs', ...extras];
    title = extras.length ? `${titleJoin(extras.slice(0, 2))} Omelette` : 'Simple Omelette';
    imageQuery = extras.length ? `${extras[0]} omelette` : 'omelette';
    steps.push('Whisk the eggs with a pinch of salt.');
    const cookFirst = extras.filter((item) => !CHEESES.includes(item));
    if (cookFirst.length) steps.push(`Chop the ${joinNames(cookFirst)} and cook for 2 minutes in a pan with a little oil.`);
    steps.push('Pour in the eggs and cook for 3 to 4 minutes on medium heat.');
    const cheese = extras.filter((item) => CHEESES.includes(item));
    steps.push(cheese.length ? `Add the ${joinNames(cheese)}, fold the omelette and serve.` : 'Fold the omelette and serve.');
    minutes = 10;
  } else if (grains.length) {
    // 3) Quick bowl (uses cooked rice or quick pasta)
    const grain = grains[0];
    const extras = [...proteins, ...veggies, ...cheeses, ...others];
    used = [grain, ...extras];
    title = `${capitalize(grain)} Bowl${extras.length ? ` with ${titleJoin(extras.slice(0, 2))}` : ''}`;
    imageQuery = extras.length ? `${extras[0]} ${grain}` : `${grain} bowl`;
    photoIngredient = extras[0] ?? grain;
    steps.push(grain === 'rice' ? 'Warm leftover cooked rice in a pan or microwave.' : 'Boil the pasta for 8 to 10 minutes, then drain.');
    minutes = grain === 'rice' ? 8 : 15;
    prepSteps(extras);
    if (extras.length) steps.push(`Mix the ${joinNames(extras)} into the ${grain}.`);
    steps.push('Season with salt, pepper or your favourite sauce and serve.');
  } else if (veggies.length + cheeses.length + others.length >= 2) {
    // 4) Simple salad
    used = [...veggies, ...cheeses, ...proteins, ...others];
    title = `${titleJoin(used)} Salad`;
    imageQuery = `${used[0]} salad`;
    const toChop = used.filter((item) => !CHEESES.includes(item));
    const cheese = used.filter((item) => CHEESES.includes(item));
    if (toChop.length) steps.push(`Wash and chop the ${joinNames(toChop)}.`);
    if (cheese.length) steps.push(`Cut or crumble the ${joinNames(cheese)}.`);
    steps.push('Mix everything in a bowl.');
    steps.push('Add a little oil, lemon, salt and pepper, then serve.');
  } else {
    return null; // not enough to build a sensible meal
  }

  const cost = used.reduce((sum, item) => sum + (COST[item] ?? 0.5), 0);

  // Same shape as a Spoonacular recipe, so RecipeCard and MealDetails work without changes
  return {
    id: 'fibow-quick-idea',
    imageQuery,
    mainIngredient: photoIngredient || used[0],
    isQuickIdea: true,
    title,
    readyInMinutes: minutes,
    servings: 1,
    pricePerServing: cost * 100, // cents, like Spoonacular
    sourceName: 'FIBOW Quick Idea',
    matchPercent: 100,
    usedIngredientCount: used.length,
    missedIngredientCount: 0,
    usedIngredients: used.map((item, index) => ({ id: index, name: item, original: capitalize(item) })),
    missedIngredients: [],
    analyzedInstructions: [{ steps: steps.map((step, index) => ({ number: index + 1, step })) }],
  };
}
