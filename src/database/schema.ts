import { categories, groups } from "../types";
export interface DB {
  execSync(sql: string): void;
  runSync(sql: string, ...args: (string | number)[]): unknown;
  getAllSync<T>(sql: string): T[];
  withTransactionSync(fn: () => void): void;
}
const stamps =
  "created_at TEXT DEFAULT CURRENT_TIMESTAMP,updated_at TEXT DEFAULT CURRENT_TIMESTAMP";
export function migrate(db: DB, seed: () => void) {
  db.execSync("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
  if (
    db.getAllSync<{ user_version: number }>("PRAGMA user_version")[0]
      .user_version
  )
    return;
  db.withTransactionSync(() => {
    const ref = "recipe TEXT REFERENCES recipes(id) ON DELETE CASCADE";
    const tables = {
      categories: "id TEXT PRIMARY KEY",
      subcategories:
        "category TEXT REFERENCES categories(id),name TEXT, PRIMARY KEY(category,name)",
      recipes:
        "id TEXT PRIMARY KEY, category TEXT,sub TEXT,data TEXT, FOREIGN KEY(category,sub) REFERENCES subcategories(category,name)",
      ingredients:
        ref + ",position INTEGER,data TEXT,PRIMARY KEY(recipe,position)",
      cooking_steps:
        ref + ",position INTEGER,data TEXT,PRIMARY KEY(recipe,position)",
      nutrition: ref + ",data TEXT,PRIMARY KEY(recipe)",
      favourites: ref + ",PRIMARY KEY(recipe)",
      meal_plans: ref + ",day TEXT,slot TEXT,PRIMARY KEY(day,slot)",
      grocery_items: "id TEXT PRIMARY KEY,data TEXT",
      user_preferences: "id INTEGER PRIMARY KEY,data TEXT",
    };
    for (const [table, fields] of Object.entries(tables))
      db.execSync("CREATE TABLE " + table + " (" + stamps + "," + fields + ")");
    for (const c of categories) {
      db.runSync("INSERT INTO categories(id) VALUES(?)", c);
      for (const s of groups[c])
        db.runSync(
          "INSERT INTO subcategories(category,name) VALUES(?,?)",
          c,
          s,
        );
    }
    seed();
    db.execSync("PRAGMA user_version=1");
  });
}
