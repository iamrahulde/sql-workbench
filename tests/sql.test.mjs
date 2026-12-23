import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import initSqlJs from "sql.js";

const datasetsSrc = fs.readFileSync("src/lib/curriculum.ts", "utf8");
const seedMatch = datasetsSrc.match(/export const SEED_SQL = `([\s\S]*?)`;/);

test("SEED_SQL creates all 6 tables with expected row counts", async () => {
  assert.ok(seedMatch, "SEED_SQL not found");
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(seedMatch[1]);

  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")[0].values.flat();
  assert.deepEqual(tables, ["customers", "departments", "employees", "order_items", "orders", "products"]);

  const empCount = db.exec("SELECT COUNT(*) FROM employees;")[0].values[0][0];
  assert.equal(empCount, 15);
  db.close();
});
