import { DatabaseSync } from "node:sqlite";
import { DB } from "../src/database/schema";
export function adapter(path = ":memory:") {
  const sql = new DatabaseSync(path);
  const db: DB = {
    execSync: (s) => sql.exec(s),
    runSync: (s, ...args) => sql.prepare(s).run(...args),
    getAllSync: <T>(s: string) => sql.prepare(s).all() as T[],
    withTransactionSync: (fn) => {
      sql.exec("BEGIN");
      try {
        fn();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
  return { db, sql };
}
