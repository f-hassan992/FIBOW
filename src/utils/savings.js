// src/utils/savings.js
// All savings math in one place (screens only display the results)

export const WEEKS_PER_MONTH = 4.33;

/**
 * Spoonacular gives pricePerServing in cents (e.g. 347.53 = $3.48).
 */
export function centsToDollars(cents) {
  return cents / 100;
}

/**
 * Compare eating out vs cooking at home.
 * @param {number} eatOutPrice - what the user usually pays outside
 * @param {number} homeCost - estimated home cost per serving
 * @param {number} mealsPerWeek - how often the user would cook it
 */
export function calculateSavings(eatOutPrice, homeCost, mealsPerWeek) {
  const perMeal = eatOutPrice - homeCost;
  const weekly = perMeal * mealsPerWeek;
  return {
    perMeal,
    weekly,
    monthly: weekly * WEEKS_PER_MONTH,
    savesMoney: perMeal >= 0, // false = cooking costs more this time
  };
}

/**
 * Format a number as money, e.g. 9.6 -> "$9.60"
 */
export function formatMoney(value) {
  return `$${Math.abs(value).toFixed(2)}`;
}

/**
 * Convert the time wheel value to minutes for the API.
 */
export function toMinutes(value, unit) {
  return unit === 'hr' ? value * 60 : value;
}