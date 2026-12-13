# 🍳 FIBOW — Smart Meal Planning & Money-Saving Kitchen App

> **In a rush? We get it. But saving tastes better.**

FIBOW helps busy students and workers decide what to cook using the ingredients they already have at home. Users tap their ingredients, choose how much time they have, and get real recipes from a live API. A built-in **Savings Calculator** shows how much money they save by cooking at home instead of eating out.

📱 **React Native Final Term Project** — Mobile Application Development, Bow Valley College

---

## 👩‍💻 Team

| Team Name                       | Student      | Role                                                                              |
| ------------------------------- | ------------ | --------------------------------------------------------------------------------- |
| Team FIBOW (individual project) | Fayza Hassan | Sole developer — 100% of planning, design, development, testing and documentation |

---

## 🎯 Project Objectives

- Help users find meals they can cook **right now** with what they already have.
- Filter meals by the **time** the user has.
- Show an honest estimate of **money saved** compared to eating out.
- Reduce food waste and unnecessary grocery purchases.

**Target users:** college students, busy employees, people living alone, and budget-conscious families.

---

## 🌐 Third-Party API

**[Spoonacular Food API](https://spoonacular.com/food-api)**

| Endpoint                        | Used for                                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /recipes/complexSearch`    | Meal ideas filtered by ingredients and max ready time (title, image, time, price per serving, used/missing ingredients) |
| `GET /recipes/{id}/information` | Full recipe details, ingredients and instructions                                                                       |

- Requires a free API key (no credit card).
- The key is stored in a `.env` file and is **never** pushed to GitHub.
- The free plan has a small daily quota, so the app requests only what it needs.

---

## 📱 Planned Screens

| Screen                          | Description                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| **1. My Kitchen** (Home/Search) | Tap ingredients you have and choose your available time with a wheel picker           |
| **2. Meal Ideas** (List)        | `FlatList` of recipes from the API with time, cost, ingredients you have, and savings |
| **3. Meal Details** (Details)   | Ingredients (have / missing), steps, and the Savings Calculator                       |
| **4. Shopping List** (Optional) | Missing ingredients and weekly savings summary                                        |

📁 Wireframes: [`docs/wireframes`](docs/wireframes)
📄 Proposal: [`docs/FIBOW_Phase1_Proposal.docx`](docs/FIBOW_Phase1_Proposal.docx)

---

## 🛠️ Tech Stack

| Requirement         | How FIBOW uses it                                            |
| ------------------- | ------------------------------------------------------------ |
| React Native + Expo | Mobile app framework                                         |
| Axios + async/await | API calls in a separate service file                         |
| React Hooks         | `useState`, `useEffect`, `useReducer`                        |
| Custom Hook         | `useApiData()` for loading, data and error states            |
| React Navigation    | Bottom Tabs + Stack Navigator                                |
| FlatList            | Ingredients, recipes and shopping list                       |
| Reusable Components | Header, Card, Chip, Button, LoadingView, ErrorView           |
| Flexbox + Box Model | `StyleSheet` layouts with flex, padding, margin and position |
| Expo Vector Icons   | Ionicons across tabs and buttons                             |

---

## ⚙️ Setup

```bash
# 1. Clone the repository
git clone https://github.com/f-hassan992/FIBOW.git
cd FIBOW

# 2. Install dependencies
npm install

# 3. Create a .env file in the root folder and add your Spoonacular key
EXPO_PUBLIC_SPOONACULAR_KEY=your_key_here

# 4. Start the app
npx expo start
```

Scan the QR code with **Expo Go** on your phone.

---

## 🗓️ Development Timeline

| Phase                | Tasks                                                | Status         |
| -------------------- | ---------------------------------------------------- | -------------- |
| A — Setup            | Repo, Expo project, libraries, API key, docs         | ✅ In progress |
| B — Architecture     | Theme, API service, custom hook, context, navigation | ⬜             |
| C — Screens          | My Kitchen, Meal Ideas, Meal Details, Shopping List  | ⬜             |
| D — Polish & Testing | Loading/error states, responsive UI, full testing    | ⬜             |
| E — Delivery         | Final README, screenshots, zip, video                | ⬜             |

---

## 📸 Screenshots

_Coming soon — will be added after the app is built._
