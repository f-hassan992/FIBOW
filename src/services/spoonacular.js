// src/services/spoonacular.js
// All Spoonacular API calls live here (screens never call Axios directly)

import axios from 'axios';

// The key is read from the .env file (never hard-coded)
const API_KEY = process.env.EXPO_PUBLIC_SPOONACULAR_KEY;

// A meal is shown only if the user has at least 50% of its ingredients
const MIN_MATCH = 0.5;

// One shared Axios instance for every request
const api = axios.create({
  baseURL: 'https://api.spoonacular.com',
  timeout: 10000, // 10 seconds
  params: { apiKey: API_KEY },
});

/**
 * Find simple meals the user can cook with what they have.
 * Step 1: recipes with the fewest missing ingredients (simple meals first).
 * Step 2: one bulk call to add time, price, servings and steps.
 * Only meals that are ready within the user's time, where the user has at
 * least 50% of the ingredients, and that come with cooking steps, are returned.
 * @param {string[]} ingredients - e.g. ['bread', 'cheese']
 * @param {number} maxReadyTime - minutes the user has
 * @returns {Promise<object[]>} recipes, simplest and closest first
 */
export async function searchRecipes(ingredients, maxReadyTime) {
  const { data: matches } = await api.get('/recipes/findByIngredients', {
    params: {
      ingredients: ingredients.join(','),
      number: 20,         // ask for more, then keep only close and quick ones
      ranking: 2,         // 2 = fewest missing ingredients (simple meals first)
      ignorePantry: true, // ignore salt, water, flour...
    },
  });

  // Keep only meals where the user already has at least half of the ingredients
  const closeMatches = matches.filter((recipe) => {
    const total = recipe.usedIngredientCount + recipe.missedIngredientCount;
    return total > 0 && recipe.usedIngredientCount / total >= MIN_MATCH;
  });

  if (!closeMatches.length) return [];

  const { data: details } = await api.get('/recipes/informationBulk', {
    params: { ids: closeMatches.map((recipe) => recipe.id).join(',') },
  });

  // Merge both responses by recipe id
  const detailsById = {};
  details.forEach((recipe) => {
    detailsById[recipe.id] = recipe;
  });

  const recipes = closeMatches.map((match) => {
    const info = detailsById[match.id] ?? {};
    return {
      ...info,
      ...match, // keeps used / missed ingredients from step 1
      image: match.image || info.image,
      matchPercent: Math.round(
        (match.usedIngredientCount / (match.usedIngredientCount + match.missedIngredientCount)) * 100
      ),
    };
  });

  // Keep only meals that fit the user's time and come with cooking steps
  const ready = recipes.filter(
    (recipe) =>
      recipe.readyInMinutes &&
      recipe.readyInMinutes <= maxReadyTime &&
      (recipe.analyzedInstructions?.[0]?.steps ?? []).length > 0
  );

  // Simplest meals first: highest match, then fewest ingredients
  return ready.sort(
    (a, b) =>
      b.matchPercent - a.matchPercent ||
      a.usedIngredientCount + a.missedIngredientCount - (b.usedIngredientCount + b.missedIngredientCount)
  );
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
