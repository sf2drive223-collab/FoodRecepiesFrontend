import test from "node:test";
import assert from "node:assert/strict";
import { adapter } from "./db";
import { repository } from "../src/repositories/book";
import { samples } from "../src/data/samples";
import { categories, defaults } from "../src/types";
import { amount, valid, combine, matches } from "../src/services/book";
import { key, week } from "../src/utils/dates";
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("migrate, create, favourite, edit, replace, reopen and cascade delete", () => {
  const dir = mkdtempSync(join(tmpdir(), "cookbook-")),
    file = join(dir, "test.db");
  const { db, sql } = adapter(file),
    repo = repository(db);
  repo.init();
  repo.init();
  assert.equal(repo.read().recipes.length, samples.length);
  const r = { ...samples[0], id: "custom", name: "Chef’s dinner" };
  db.withTransactionSync(() => {
    repo.save(r);
    repo.favorite(r.id, true);
    repo.plan("2026-12-25", "Dinner", samples[2].id);
    repo.plan("2026-12-25", "Dinner", r.id);
    repo.save({ ...r, name: "Edited", steps: r.steps.slice(1) });
    repo.items([{ ...r.ingredients[0], done: true, id: "i" }]);
    repo.prefs({ ...defaults, name: "Chef" });
  });
  assert.throws(() =>
    db.withTransactionSync(() => {
      repo.remove(r.id);
      repo.favorite("missing", true);
    }),
  );
  sql.close();
  const next = adapter(file),
    restored = repository(next.db);
  restored.init();
  const book = restored.read();
  assert.equal(book.recipes[0].name, "Edited");
  assert.deepEqual(book.recipes[0].steps, r.steps.slice(1));
  assert.equal(book.prefs.name, "Chef");
  assert.equal(book.items[0].done, true);
  assert.deepEqual(book.fav, [r.id]);
  assert.equal(book.meals.length, 1);
  assert.equal(book.meals[0].recipe, r.id);
  restored.remove(r.id);
  restored.items([]);
  restored.init();
  assert.deepEqual(restored.read().fav, []);
  assert.deepEqual(restored.read().meals, []);
  assert.deepEqual(restored.read().items, []);
  assert.deepEqual(next.db.getAllSync("PRAGMA foreign_key_check"), []);
  next.sql.close();
  unlinkSync(file);
  rmdirSync(dir);
});
test("category coverage, validation, search and filters", () => {
  assert.ok(samples.every(valid));
  assert.ok(categories.every((c) => samples.some((r) => r.category === c)));
  assert.ok(!valid({ ...samples[0], steps: [] }));
  assert.ok(!valid({ ...samples[0], url: "file:///bad" }));
  assert.ok(matches(samples[0], " YogURT ", "High Protein"));
  assert.ok(matches(samples[0], "", "Quick Recipes"));
  assert.ok(!matches(samples[0], "", "Vegetarian"));
});
test("compatible quantities only", () => {
  const i = { name: " Flour ", unit: "kg", qty: 0.5, section: "Pantry" };
  const merged = combine([
    i,
    { ...i, name: "flour", unit: "g", qty: 250 },
    { ...i, unit: "tsp", qty: 3 },
    { ...i, unit: "tbsp", qty: 1 },
  ]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].qty, 750);
  assert.equal(merged[1].qty, 30);
  assert.equal(amount({ ...i, qty: 1 }, "US"), "35.27 oz");
});
test("local Monday week crosses year boundary", () => {
  const days = week(new Date(2027, 0, 1));
  assert.equal(key(days[0]), "2026-12-28");
  assert.equal(key(days[6]), "2027-01-03");
});
