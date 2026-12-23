# SQL Workbench (Ponytail Edition)

Lean dark-theme SQL practice workbench powered by **SQLite WASM (`sql.js`)** — zero backend needed, ready for **GitHub** and **Vercel**.

- **Pre-loaded Dataset**: `departments`, `employees`, `customers`, `products`, `orders`, `order_items` (also in `sql/`).
- **11 Progressive Lessons**: Beginner → Expert (`SELECT`, `WHERE`, `GROUP BY`, `HAVING`, `CASE WHEN`, `JOIN`s, `CTE`s, Window Functions, Recursive CTEs, Views & `EXPLAIN`).
- **SQL Syntax Coach**: Diagnoses keyword typos (`SELEC`/`FORM`), unknown tables/columns, ambiguous columns, `WHERE` vs `HAVING`, and shows the right syntax.

```bash
npm install
npm test
npm run dev
```

Deploy by pushing to GitHub and importing at [vercel.com/new](https://vercel.com/new) (or run `npx vercel --prod`).
