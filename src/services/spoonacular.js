// src/services/spoonacular.js
// All Spoonacular API calls live here (screens never call Axios directly)

import axios from 'axios';

// The key is read from the .env file (never hard-coded)
const API_KEY = process.env.EXPO_PUBLIC_SPOONACULAR_KEY;

// One shared Axios instance for every request
const api = axios.create({
  baseURL: 'https://api.spoonacular.com',
  timeout: 10000, // 10 seconds
  params: { apiKey: API_KEY },
});

/**
 * Find recipes that use ALL the given ingredients and fit the time limit.
 * @param {string[]} ingredients - e.g. ['eggs', 'spinach']
 * @param {number} maxReadyTime - minutes
 * @returns {Promise<object[]>} list of recipes
 */
export async function searchRecipes(ingredients, maxReadyTime) {
  const response = await api.get('/recipes/complexSearch', {
    params: {
      includeIngredients: ingredients.join(','),
      maxReadyTime,
      sort: 'max-used-ingredients',
      number: 10,                 // keep it small to save the daily quota
      addRecipeInformation: true, // adds image, time and price
      fillIngredients: true,      // adds used / missing ingredients
    },
  });
  return response.data.results;
}

/**
 * Get the full details of one recipe (ingredients + steps).
 * @param {number} id - recipe id
 * @returns {Promise<object>} recipe details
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