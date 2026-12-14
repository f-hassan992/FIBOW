// src/services/spoonacular.js
// All Spoonacular API calls live here (screens never call Axios directly)

import axios from 'axios';

// The key is read from the .env file (never hard-coded)
const API_KEY = process.env.EXPO_PUBLIC_SPOONACULAR_KEY;

// Recipes may take up to 20% more than the user's time (10 min -> up to 12 min), never more
const EXTRA_TIME = 1.2;

// Recipes within the user's time: the user must have at least 50% of the ingredients
const MIN_MATCH = 0.5;

// Recipes a little over the time (up to +20%): at least 20% of the ingredients is enough
const MIN_MATCH_EXTRA = 0.2;

// Main ingredients are searched first (they decide what the meal is)
const MAIN_FIRST = ['chicken', 'tuna', 'eggs', 'beans', 'rice', 'pasta', 'bread', 'tortilla', 'potato'];

// In-memory cache for this session only (saves the daily quota, nothing is saved on the phone)
const searchCache = new Map();

// One shared Axios instance for every request
const api = axios.create({
  baseURL: 'https://api.spoonacular.com',
  timeout: 10000, // 10 seconds
  params: { apiKey: API_KEY },
});

// Does the recipe ingredient match one of the user's ingredients? ("baby spinach" ~ "spinach")
const matches = (ingredientName, userItems) =>
  !!ingredientName && userItems.some((item) => ingredientName.includes(item) || item.includes(ingredientName));

/**
 * One complexSearch call: the API itself keeps only recipes ready within the time
 * that come with instructions, and returns photos, price and steps.
 */
async function recipeSearch(searchItems, maxReadyTime) {
  const { data } = await api.get('/recipes/complexSearch', {
    params: {
      includeIngredients: searchItems.join(','),
      maxReadyTime,                   // time filter is done by the API
      instructionsRequired: true,     // only recipes with steps
      addRecipeInformation: true,     // photo, time, price, steps, ingredients
      fillIngredients: true,
      sort: 'min-missing-ingredients', // simple meals first
      ignorePantry: true,
      number: 10,
    },
  });
  return data.results ?? [];
}

// Compare every recipe with ALL the user's ingredients and keep the close ones
function scoreRecipes(results, userItems) {
  return results
    .map((recipe) => {
      const all = recipe.extendedIngredients ?? [];
      const used = all.filter((ing) => matches((ing.name ?? '').toLowerCase(), userItems));
      const missed = all.filter((ing) => !used.includes(ing));
      const total = used.length + missed.length;
      return {
        ...recipe,
        usedIngredients: used,
        missedIngredients: missed,
        usedIngredientCount: used.length,
        missedIngredientCount: missed.length,
        matchPercent: total ? Math.round((used.length / total) * 100) : 0,
      };
    });
}

/**
 * Find meals the user can cook with what they have.
 * Only recipes ready within the user's time + 20% (e.g. 10 min -> 12 min) are shown.
 * - Within the time: at least 50% of the ingredients
 * - Up to 20% over the time: at least 20% of the ingredients
 * @param {string[]} ingredients - e.g. ['Tuna', 'Bread', 'Onion']
 * @param {number} minutes - minutes the user has
 * @returns {Promise<{ recipes: object[], longerOnly: boolean, maxTime: number }>}
 */
export async function searchRecipes(ingredients, minutes) {
  const userItems = ingredients.map((item) => item.toLowerCase());
  const maxTime = Math.round(minutes * EXTRA_TIME);

  // Same search again? Return the saved result instead of calling the API
  const cacheKey = `${[...userItems].sort().join(',')}|${minutes}`;
  if (searchCache.has(cacheKey)) return searchCache.get(cacheKey);

  // Search with the 2 most important ingredients (protein or grain first)
  const ordered = [...userItems].sort((a, b) => {
    const rank = (item) => (MAIN_FIRST.includes(item) ? MAIN_FIRST.indexOf(item) : 99);
    return rank(a) - rank(b);
  });
  const searchItems = ordered.slice(0, 2);

  // The API only returns recipes ready within maxTime
  let results = await recipeSearch(searchItems, maxTime);
  if (!results.length && searchItems.length > 1) results = await recipeSearch(searchItems.slice(0, 1), maxTime);

  const recipes = scoreRecipes(results, userItems)
    .filter((recipe) => {
      const needed = recipe.readyInMinutes <= minutes ? MIN_MATCH : MIN_MATCH_EXTRA;
      return recipe.matchPercent >= needed * 100;
    })
    // Recipes within the time first, then best match
    .sort((a, b) =>
      (a.readyInMinutes > minutes) - (b.readyInMinutes > minutes) ||
      b.matchPercent - a.matchPercent ||
      a.readyInMinutes - b.readyInMinutes
    );

  // true when every recipe is a little over the user's time
  const longerOnly = recipes.length > 0 && recipes.every((recipe) => recipe.readyInMinutes > minutes);

  const result = { recipes, longerOnly, maxTime };
  searchCache.set(cacheKey, result);
  return result;
}

// Cache for Quick Idea photos (this session only)
const imageCache = new Map();

/**
 * Find a photo for a FIBOW Quick Idea using the API in two ways:
 * 1) a real recipe photo that looks like the dish (e.g. "tuna sandwich")
 * 2) if none, a photo of the main ingredient (e.g. "tuna")
 * @returns {Promise<string|null>} image URL or null
 */
export async function findDishImage(dishQuery, mainIngredient) {
  const cacheKey = `${dishQuery}|${mainIngredient}`;
  if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  let image = null;

  const { data } = await api.get('/recipes/complexSearch', {
    params: { query: dishQuery, number: 1 },
  });
  image = data.results?.[0]?.image ?? null;

  if (!image && mainIngredient) {
    const { data: found } = await api.get('/food/ingredients/autocomplete', {
      params: { query: mainIngredient, number: 1 },
    });
    if (found?.[0]?.image) {
      image = `https://img.spoonacular.com/ingredients_250x250/${found[0].image}`;
    }
  }

  imageCache.set(cacheKey, image);
  return image;
}

/**
 * Get the full details of one recipe (used only if steps are missing).
 */
export async function getRecipeDetails(id) {
  const response = await api.get(`/recipes/${id}/information`);
  return response.data;
}

/**
 * Turn an Axios error into a short, friendly message for the user.
 */
export function getErrorMessage(error) {
  if (error.response?.status === 402) {
    return 'Daily recipe limit reached. Please try again tomorrow.';
  }
  if (error.response?.status === 401) {
    return 'API key problem. Please check the .env file.';
  }
  if (error.code === 'ECONNABORTED') {
    return 'The request took too long. Please try again.';
  }
  if (!error.response) {
    return 'No internet connection. Please check your network.';
  }
  return 'Something went wrong. Please try again.';
}
