// src/context/KitchenContext.js
// Shared app state with useReducer + Context (in memory only, no database)

import React, { createContext, useContext, useReducer } from 'react';

const initialState = {
  selected: [],                      // ingredients the user tapped
  customIngredients: [],             // ingredients added with "+ Other ingredient"
  time: { value: 30, unit: 'min' },  // time wheel
  eatOutPrice: 12,                   // savings calculator
  mealsPerWeek: 3,                   // savings calculator
  shoppingList: [],                  // [{ id, name, recipeTitle, done }]
  cookedCount: 0,
  totalSaved: 0,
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

    // Used by the "Cook with fewer ingredients" suggestion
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

    // payload: [{ name, recipeTitle }]; skips items already in the list
    case 'ADD_TO_LIST': {
      const existing = state.shoppingList.map((item) => item.name.toLowerCase());
      const newItems = action.payload
        .filter((item) => !existing.includes(item.name.toLowerCase()))
        .map((item, index) => ({
          id: `${item.name}-${Date.now()}-${index}`,
          name: item.name,
          recipeTitle: item.recipeTitle,
          done: false,
        }));
      return { ...state, shoppingList: [...state.shoppingList, ...newItems] };
    }

    case 'TOGGLE_LIST_ITEM':
      return {
        ...state,
        shoppingList: state.shoppingList.map((item) =>
          item.id === action.payload ? { ...item, done: !item.done } : item
        ),
      };

    // payload: money saved on this meal (negative values count as 0)
    case 'MARK_COOKED':
      return {
        ...state,
        cookedCount: state.cookedCount + 1,
        totalSaved: state.totalSaved + Math.max(0, action.payload),
      };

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