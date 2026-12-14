# FIBOW: Smart Meal Planning and Money-Saving Kitchen App

FIBOW is a React Native (Expo) app for busy students. You pick the ingredients you have and how much time you have, and FIBOW finds meals you can make right now. It also tracks how much money you save by cooking at home instead of eating out.

**Course:** Mobile Application (React Native), Bow Valley College
**Project:** Final Term Project, Phase 2
**Team:** Team FIBOW (individual project): Fayza Hassan

---

## Problem

Students often run out of time in the morning and end up buying food on campus, even when they have ingredients at home. FIBOW answers one question: *what can I make with what I have, in the time I have, and how much do I save?*

## Features

- **Kitchen:** pick ingredients by group (Protein, Veggies, Grains, Dairy), add your own, and choose your time with a time wheel (minutes or hours).
- **Meal Ideas:** live recipes from the Spoonacular API, ready in your time or up to 20% longer (10 min means up to 12 min). Each card shows a photo, the time, and how many of the ingredients you already have.
- **FIBOW Quick Idea:** a simple meal built from exactly your ingredients (sandwich, wrap, omelette, bowl or salad), always shown first. The API finds a matching photo for it.
- **Meal Details:** ingredients you have and are missing, step-by-step instructions, and how much you save compared to eating out.
- **Savings:** today's savings with the date, this week's total with a daily bar chart, and a list of the meals you cooked.
- **States:** loading, empty results, no internet, and API limit reached are all handled with clear messages and a Try again button.

## Screens

| Home | Kitchen | Meal Ideas | Meal Details | Savings |
| --- | --- | --- | --- | --- |
| ![Home](docs/screenshots/00-home.jpg) | ![Kitchen](docs/screenshots/01-kitchen.jpg) | ![Meal Ideas](docs/screenshots/02-meal-ideas.jpg) | ![Meal Details](docs/screenshots/03-meal-details.jpg) | ![Savings](docs/screenshots/04-savings.jpg) |

## API

FIBOW uses the [Spoonacular API](https://spoonacular.com/food-api) with **Axios** and **async/await**. All calls are in `src/services/spoonacular.js`.

| Endpoint | Used for |
| --- | --- |
| `GET /recipes/complexSearch` (with `includeIngredients`, `maxReadyTime`) | Recipes that match the user's ingredients and time, with photo, price and steps |
| `GET /recipes/complexSearch` (with `query`) | A photo for the FIBOW Quick Idea, e.g. "tuna sandwich" |
| `GET /food/ingredients/autocomplete` | A photo of the main ingredient when no dish photo is found |
| `GET /recipes/{id}/information` | Full recipe details when steps are missing |

The app uses no local database. Results are kept in memory only while the app is open (a cache), to save the free plan's daily limit.

## How the requirements are met

| Requirement | Where |
| --- | --- |
| Live third-party API with Axios + async/await | `src/services/spoonacular.js` |
| 3+ screens with React Navigation | `App.js`: bottom tabs (Kitchen, Meals, Savings) + a stack (Meal Ideas, Meal Details) |
| FlatList | `src/screens/MealIdeasScreen.js`, `src/screens/SavingsScreen.js` |
| useState, useEffect | `src/hooks/useApiData.js`, screens |
| useReducer + Context | `src/context/KitchenContext.js` |
| Custom hook | `src/hooks/useApiData.js` (data, loading, error, refetch) |
| Reusable components | `src/components/` (RecipeCard, IngredientChip, PrimaryButton, TimeWheel, SavingsCard, ...) |
| Flexbox, Box Model, position | All styles; absolute position for the floating tab bar and badges |
| Expo Vector Icons + images | Ionicons across the app; recipe and ingredient photos from the API |

## Project structure

```
src/
  components/   reusable UI pieces
  context/      KitchenContext (useReducer + Context)
  hooks/        useApiData (custom hook)
  screens/      Kitchen, MealIdeas, MealDetails, Savings
  services/     spoonacular.js (all API calls)
  theme/        colors, fonts, spacing
  utils/        ingredients, quickIdea, savings, layout
docs/           Phase 1 proposal, wireframes, screenshots
```

## Setup

1. Install [Node.js](https://nodejs.org) and the **Expo Go** app on your phone.
2. Clone the repo and install packages:
   ```bash
   git clone https://github.com/f-hassan992/FIBOW.git
   cd FIBOW
   npm install
   ```
3. Get a free API key from [spoonacular.com/food-api](https://spoonacular.com/food-api), then create a file named `.env` in the project folder:
   ```
   EXPO_PUBLIC_SPOONACULAR_KEY=your_key_here
   ```
   `.env` is in `.gitignore`, so the key is never uploaded.
4. Start the app and scan the QR code with your phone:
   ```bash
   npx expo start -c
   ```

**Note:** the free plan has a daily limit of about 50 points. If you see "Daily recipe limit reached", the limit resets at midnight UTC.

## Changes from the Phase 1 proposal

- The **Shopping List** screen was replaced by a **Savings** screen, because saving money is FIBOW's main goal. Missing ingredients still show on each recipe.
- The **FIBOW Quick Idea** was added, so the user always gets a meal, even when the API finds nothing that fits.
- The design moved to a green theme and a time wheel to make the app quicker to use.

## Challenges and solutions

| Challenge | Solution |
| --- | --- |
| Only the Quick Idea appeared, because most recipes take 30+ minutes and time was filtered on the phone | The API filters time with `maxReadyTime`, and recipes up to 20% over the user's time are allowed |
| The free plan's daily limit (error 402) was reached during testing | In-memory cache, fewer calls per search, and a clear message when the limit is reached |
| Results were long, complex recipes | Sorted by fewest missing ingredients, with a minimum ingredient match |
| The app crashed after adding cooked meals (undefined values) | Default values in the reducer and savings functions |

## Tech stack

React Native, Expo, React Navigation (bottom tabs + native stack), Axios, Expo Vector Icons, react-native-svg, Expo Google Fonts (Fraunces, Figtree).

## Team contributions

| Member | Contribution |
| --- | --- |
| Fayza Hassan | 100%: research, proposal and wireframes, UI design, all code, API integration, testing, README and video |

## Demo video

Submitted on D2L with this project.
