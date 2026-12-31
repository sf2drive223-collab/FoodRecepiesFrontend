import {
  Recipe,
  Ingredient,
  metrics,
  groups,
  categories,
  diets,
  levels,
  sections,
} from "../types";
export const time = (r: Recipe) => r.prep + r.cook;
export function matches(r: Recipe, q: string, filter = "All") {
  return (
    [r.name, ...r.ingredients.map((i) => i.name)].some((x) =>
      x.toLowerCase().includes(q.trim().toLowerCase()),
    ) &&
    (filter === "All" ||
      r.diet === filter ||
      (filter === "Quick Recipes" && time(r) <= 30) ||
      (filter === "High Protein" && r.nutrition.Protein >= 20))
  );
}
export function valid(r: Recipe) {
  const str = (v: unknown) => typeof v === "string",
    num = (v: number) => Number.isFinite(v) && v >= 0;
  return (
    [r.name, r.description, r.temp, r.tips, r.url, r.photo].every(str) &&
    r.name.trim() &&
    categories.includes(r.category) &&
    groups[r.category].includes(r.sub) &&
    diets.includes(r.diet) &&
    levels.includes(r.level) &&
    num(r.prep) &&
    num(r.cook) &&
    Number.isInteger(r.servings) &&
    r.servings > 0 &&
    (!r.url ||
      /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+$/i.test(r.url)) &&
    metrics.every((k) => num(r.nutrition[k])) &&
    Array.isArray(r.ingredients) &&
    r.ingredients.length > 0 &&
    r.ingredients.every(
      (i) =>
        str(i.name) &&
        i.name.trim() &&
        str(i.unit) &&
        i.unit.trim() &&
        num(i.qty) &&
        i.qty > 0 &&
        sections.includes(i.section),
    ) &&
    Array.isArray(r.steps) &&
    r.steps.length > 0 &&
    r.steps.every(
      (s) =>
        str(s.text) &&
        s.text.trim() &&
        num(s.minutes) &&
        str(s.temp) &&
        str(s.photo),
    )
  );
}
const measures: Record<string, [string, number]> = {
  g: ["g", 1],
  kg: ["g", 1000],
  ml: ["ml", 1],
  l: ["ml", 1000],
  tsp: ["ml", 5],
  tbsp: ["ml", 15],
  cup: ["ml", 240],
  cups: ["ml", 240],
  oz: ["g", 28.3495],
  lb: ["g", 453.592],
  "fl oz": ["ml", 29.5735],
};
export function convert(i: Ingredient, mode: string) {
  const u = i.unit.trim().toLowerCase(),
    m = Object.hasOwn(measures, u) ? measures[u] : null;
  if (!m || mode === "Original") return { ...i, unit: u };
  const [base, factor] = m,
    unit = mode === "US" ? (base === "g" ? "oz" : "fl oz") : base;
  return { ...i, qty: (i.qty * factor) / measures[unit][1], unit };
}
export function combine(list: Ingredient[]) {
  const map = new Map<string, Ingredient>();
  for (const item of list) {
    const i = convert(item, "Metric"),
      k = JSON.stringify([i.name.trim().toLowerCase(), i.unit]),
      prev = map.get(k);
    if (prev) prev.qty += i.qty;
    else map.set(k, i);
  }
  return [...map.values()];
}
export function amount(i: Ingredient, mode: string) {
  const v = convert(i, mode);
  return Number(v.qty.toPrecision(4)) + " " + v.unit;
}
