import { DB, migrate } from "../database/schema";
import { Recipe, Item, Book, defaults, Prefs, Meal } from "../types";
import { samples } from "../data/samples";
import { valid } from "../services/book";
export function repository(db: DB) {
  const run = (sql: string, ...args: (string | number)[]) =>
    db.runSync(sql, ...args);
  function save(r: Recipe) {
    if (!valid(r) || !r.id) throw Error("Invalid recipe");
    const { ingredients, steps, nutrition, ...base } = r;
    run(
      "INSERT INTO recipes(id,category,sub,data) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET category=excluded.category,sub=excluded.sub,data=excluded.data,updated_at=CURRENT_TIMESTAMP",
      r.id,
      r.category,
      r.sub,
      JSON.stringify(base),
    );
    for (const [table, rows] of [
      ["ingredients", ingredients],
      ["cooking_steps", steps],
    ] as const) {
      run("DELETE FROM " + table + " WHERE recipe=?", r.id);
      rows.forEach((x, i) =>
        run(
          "INSERT INTO " + table + "(recipe,position,data) VALUES(?,?,?)",
          r.id,
          i,
          JSON.stringify(x),
        ),
      );
    }
    run(
      "INSERT INTO nutrition(recipe,data) VALUES(?,?) ON CONFLICT(recipe) DO UPDATE SET data=excluded.data,updated_at=CURRENT_TIMESTAMP",
      r.id,
      JSON.stringify(nutrition),
    );
  }
  function read(): Book {
    const all = <T>(sql: string) => db.getAllSync<T>(sql);
    const recipes: Recipe[] = all<{ data: string }>(
      "SELECT data FROM recipes ORDER BY rowid DESC",
    ).map((x) => ({ ...JSON.parse(x.data), ingredients: [], steps: [] }));
    const map = new Map(recipes.map((r) => [r.id, r]));
    for (const table of ["ingredients", "cooking_steps", "nutrition"]) {
      for (const row of all<{ recipe: string; data: string }>(
        "SELECT recipe,data FROM " +
          table +
          (table === "nutrition" ? "" : " ORDER BY position"),
      )) {
        const r = map.get(row.recipe)!,
          value = JSON.parse(row.data);
        if (table === "nutrition") r.nutrition = value;
        else if (table === "ingredients") r.ingredients.push(value);
        else r.steps.push(value);
      }
    }
    return {
      recipes,
      fav: all<{ recipe: string }>("SELECT recipe FROM favourites").map(
        (x) => x.recipe,
      ),
      items: all<{ data: string }>("SELECT data FROM grocery_items").map((x) =>
        JSON.parse(x.data),
      ),
      meals: all<Meal>("SELECT day,slot,recipe FROM meal_plans"),
      prefs: {
        ...defaults,
        ...JSON.parse(
          all<{ data: string }>("SELECT data FROM user_preferences")[0]?.data ||
            "{}",
        ),
      },
    };
  }
  return {
    init: () => migrate(db, () => samples.forEach(save)),
    read,
    save,
    remove: (id: string) => run("DELETE FROM recipes WHERE id=?", id),
    favorite: (id: string, add: boolean) =>
      run(
        add
          ? "INSERT OR IGNORE INTO favourites(recipe) VALUES(?)"
          : "DELETE FROM favourites WHERE recipe=?",
        id,
      ),
    plan: (day: string, slot: string, id?: string) =>
      id
        ? run(
            "INSERT INTO meal_plans(day,slot,recipe) VALUES(?,?,?) ON CONFLICT(day,slot) DO UPDATE SET recipe=excluded.recipe,updated_at=CURRENT_TIMESTAMP",
            day,
            slot,
            id,
          )
        : run("DELETE FROM meal_plans WHERE day=? AND slot=?", day, slot),
    prefs: (p: Prefs) =>
      run(
        "INSERT INTO user_preferences(id,data) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=CURRENT_TIMESTAMP",
        JSON.stringify(p),
      ),
    items: (items: Item[]) => {
      const keep = new Set(items.map((i) => i.id));
      for (const row of db.getAllSync<{ id: string }>(
        "SELECT id FROM grocery_items",
      ))
        if (!keep.has(row.id))
          run("DELETE FROM grocery_items WHERE id=?", row.id);
      for (const i of items)
        run(
          "INSERT INTO grocery_items(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=CURRENT_TIMESTAMP WHERE data<>excluded.data",
          i.id,
          JSON.stringify(i),
        );
    },
  };
}
