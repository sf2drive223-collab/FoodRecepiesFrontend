import { create } from "zustand";
import { Alert } from "react-native";
import { openDatabaseSync } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import { repository } from "@/repositories/book";
import { Book, defaults, Prefs, Ingredient } from "@/types";
import { combine } from "@/services/book";
export const useBook = create<Book & { status: string }>(() => ({
  recipes: [],
  fav: [],
  meals: [],
  items: [],
  prefs: defaults,
  status: "loading",
}));
let db: ReturnType<typeof openDatabaseSync>,
  repo: ReturnType<typeof repository>;
export function init() {
  try {
    db ??= openDatabaseSync("cookbook.db");
    repo = repository(db);
    repo.init();
    useBook.setState({ ...repo.read(), status: "ready" });
  } catch (e) {
    useBook.setState({ status: String(e) });
  }
}
export function write(fn: (r: typeof repo) => void) {
  try {
    db.withTransactionSync(() => fn(repo));
    useBook.setState(repo.read());
    return true;
  } catch (e) {
    Alert.alert("Could not save", String(e));
    return false;
  }
}
export const prefer = (p: Partial<Prefs>) =>
  write((r) => r.prefs({ ...useBook.getState().prefs, ...p }));
export function shop(list: Ingredient[]) {
  const items = useBook.getState().items;
  return write((r) =>
    r.items([
      ...items.filter((x) => x.done),
      ...combine([...items.filter((x) => !x.done), ...list]).map((i) => ({
        ...i,
        id: randomUUID(),
        done: false,
      })),
    ]),
  );
}
