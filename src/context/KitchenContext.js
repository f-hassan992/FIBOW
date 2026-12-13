// src/context/KitchenContext.js
// Shared app state with useReducer + Context (in memory only, no database)

import React, { createContext, useContext, useReducer } from 'react';

const initialState = {
  selected: [],                      // ingredients the user tapped
  customIngredients: [],             // ingredients added with "+ Other ingredient"
  time: { value: 30, unit: 'min' },  // time wheel
  eatOutPrice: 12,                   // savings calculator
  mealsPerWeek: 3,                   // savings calculator
  cookedMeals: [],                   // [{ id, title, saved, date }] for the Savings screen
};

// Every change to the state goes through one named action
function kitchenReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_INGREDIENT': {
      const name = action.payload;
      const isSelected = state.selected.includes(name);
      return {
        ...state,
        selected: isSelected
          ? state.selected.filter((item) => item !== name)
          : [...state.selected, name],
      };
    }

    case 'SET_INGREDIENTS':
      return { ...state, selected: action.payload };

    case 'ADD_CUSTOM_INGREDIENT': {
      const name = action.payload.trim();
      if (!name || state.customIngredients.includes(name)) return state;
      return {
        ...state,
        customIngredients: [...state.customIngredients, name],
        selected: [...state.selected, name],
      };
    }

    case 'SET_TIME':
      return { ...state, time: action.payload };

    case 'SET_EAT_OUT_PRICE':
      return { ...state, eatOutPrice: action.payload };

    case 'SET_MEALS_PER_WEEK':
      return { ...state, mealsPerWeek: action.payload };

    // payload: { title, saved } — saved below 0 counts as 0
    case 'MARK_COOKED': {
      const meal = {
        id: String(Date.now()),
        title: action.payload.title,
        saved: Math.max(0, action.payload.saved),
        date: Date.now(),
      };
      return { ...state, cookedMeals: [meal, ...(state.cookedMeals ?? [])] };
    }

    default:
      return state;
  }
}

const KitchenContext = createContext(null);

// Wraps the whole app (added in App.js)
export function KitchenProvider({ children }) {
  const [state, dispatch] = useReducer(kitchenReducer, initialState);
  return (
    <KitchenContext.Provider value={{ state, dispatch }}>
      {children}
    </KitchenContext.Provider>
  );
}

// Any screen: const { state, dispatch } = useKitchen();
export function useKitchen() {
  const context = useContext(KitchenContext);
  if (!context) {
    throw new Error('useKitchen must be used inside KitchenProvider');
  }
  return context;
}