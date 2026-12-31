export const groups = {
  "Air Fryer Recipes": ["Vegetarian", "Chicken", "Fish", "Prawns", "Eggs"],
  Soups: ["Vegetarian Soups", "Non-Vegetarian Soups"],
  Breakfast: [
    "South Indian Breakfast",
    "North Indian Breakfast",
    "Egg Recipes",
    "Oats",
    "High-Protein Breakfast",
  ],
  Lunch: [
    "Rotis",
    "Non-Vegetarian Curries",
    "Rice Items",
    "Vegetarian Curries",
    "Dal Recipes",
  ],
  Dinner: [
    "Vegetarian",
    "Non-Vegetarian",
    "Light Dinner",
    "High-Protein Dinner",
  ],
  Snacks: ["Vegetarian Snacks", "Non-Vegetarian Snacks", "Healthy Snacks"],
  Salads: [
    "Vegetable Salads",
    "Chicken Salads",
    "Fruit Salads",
    "Sprout Salads",
  ],
};
export type Category = keyof typeof groups;
export const categories = Object.keys(groups) as Category[];
export const diets = ["Vegetarian", "Non-Vegetarian", "Egg"];
export const levels = ["Easy", "Moderate", "Advanced"];
export const slots = ["Breakfast", "Lunch", "Evening Snacks", "Dinner"];
export const sections = [
  "Produce",
  "Dairy & eggs",
  "Meat & seafood",
  "Pantry",
  "Spices",
  "Other",
];
export const metrics = [
  "Calories",
  "Protein",
  "Carbs",
  "Fat",
  "Fibre",
  "Sugar",
] as const;
export type Ingredient = {
  name: string;
  qty: number;
  unit: string;
  section: string;
};
export type Step = {
  text: string;
  minutes: number;
  temp: string;
  photo: string;
};
export type Recipe = {
  id: string;
  name: string;
  description: string;
  category: Category;
  sub: string;
  diet: string;
  prep: number;
  cook: number;
  temp: string;
  servings: number;
  level: string;
  photo: string;
  ingredients: Ingredient[];
  steps: Step[];
  nutrition: Record<(typeof metrics)[number], number>;
  tips: string;
  url: string;
  sample: boolean;
};
export type Item = Ingredient & { id: string; done: boolean };
export type Meal = { day: string; slot: string; recipe: string };
export const defaults = {
  name: "",
  photo: "",
  diet: "All",
  appearance: "System",
  servings: 0,
  units: "Original",
  welcome: true,
};
export type Prefs = typeof defaults;
export type Book = {
  recipes: Recipe[];
  fav: string[];
  meals: Meal[];
  items: Item[];
  prefs: Prefs;
};
export function blank(): Recipe {
  return {
    id: "",
    name: "",
    description: "",
    category: categories[0],
    sub: "Vegetarian",
    diet: diets[0],
    prep: 0,
    cook: 0,
    temp: "",
    servings: 2,
    level: "Easy",
    photo: "",
    ingredients: [],
    steps: [],
    nutrition: {
      Calories: 0,
      Protein: 0,
      Carbs: 0,
      Fat: 0,
      Fibre: 0,
      Sugar: 0,
    },
    tips: "",
    url: "",
    sample: false,
  };
}
