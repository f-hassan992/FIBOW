// src/utils/savings.js
// All savings math and date helpers in one place (screens only display the results)

export const WEEKS_PER_MONTH = 4.33;

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

// ---------- Date helpers ----------

export function startOfDay(date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

// Weeks start on Monday
export function startOfWeek(date = new Date()) {
  const day = startOfDay(date);
  const daysSinceMonday = (day.getDay() + 6) % 7;
  day.setDate(day.getDate() - daysSinceMonday);
  return day;
}

// "Saturday, Dec 12"
export function formatLongDate(date) {
  const d = new Date(date);
  return `${DAY_NAMES[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// "Dec 12"
export function formatShortDate(date) {
  const d = new Date(date);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// "7:45 PM"
export function formatTime(date) {
  const d = new Date(date);
  const hours = d.getHours() % 12 || 12;
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
}

/**
 * Totals for today and for this week (Monday to Sunday), plus one bar per day.
 * @param {object[]} meals - [{ id, title, saved, date }]
 */
export function getSavingsSummary(meals, now = new Date()) {
  const todayStart = startOfDay(now).getTime();
  const weekStart = startOfWeek(now);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const days = SHORT_DAYS.map((label, index) => {
    const dayStart = new Date(weekStart);
    dayStart.setDate(dayStart.getDate() + index);
    const from = dayStart.getTime();
    const to = from + 24 * 60 * 60 * 1000;
    const total = meals.filter((m) => m.date >= from && m.date < to).reduce((sum, m) => sum + m.saved, 0);
    return { label, total, isToday: from === todayStart };
  });

  const todayMeals = meals.filter((m) => m.date >= todayStart);
  const weekMeals = meals.filter((m) => m.date >= weekStart.getTime());

  return {
    today: todayMeals.reduce((sum, m) => sum + m.saved, 0),
    todayCount: todayMeals.length,
    week: weekMeals.reduce((sum, m) => sum + m.saved, 0),
    weekCount: weekMeals.length,
    weekLabel: `${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}`,
    days,
  };
}
