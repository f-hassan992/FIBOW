// src/utils/ingredients.js
// Tap-able ingredient chips for the My Kitchen screen (UI options, not app data)

import { colors } from '../theme';

export const INGREDIENT_GROUPS = [
  {
    group: 'Protein',
    color: colors.action,
    items: ['Eggs', 'Chicken', 'Tuna', 'Beans'],
  },
  {
    group: 'Veggies',
    color: colors.teal,
    items: ['Spinach', 'Tomato', 'Onion', 'Potato', 'Bell pepper'],
  },
  {
    group: 'Grains',
    color: '#D9C3A0',
    items: ['Rice', 'Pasta', 'Bread', 'Tortilla'],
  },
  {
    group: 'Dairy',
    color: colors.accent,
    items: ['Feta', 'Cheese', 'Milk', 'Yogurt'],
  },
];

// Time wheel options
export const TIME_OPTIONS = {
  min: [5, 10, 15, 20, 30, 45],
  hr: [1, 2, 3],
};

// Savings calculator quick picks
export const EAT_OUT_PRICES = [8, 12, 18];
export const MEALS_PER_WEEK = [1, 3, 5];
