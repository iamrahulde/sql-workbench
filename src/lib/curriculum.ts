export const SEED_SQL = `
PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  budget INTEGER NOT NULL,
  location TEXT NOT NULL
);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES employees(id),
  role TEXT NOT NULL,
  salary INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Free', 'Pro', 'Enterprise')),
  signup_date TEXT NOT NULL
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  cost REAL NOT NULL,
  stock_qty INTEGER NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'pending', 'cancelled', 'refunded')),
  total_amount REAL NOT NULL
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);

INSERT INTO departments VALUES
  (1, 'Engineering', 1200000, 'San Francisco'),
  (2, 'Product', 650000, 'New York'),
  (3, 'Data Science', 800000, 'San Francisco'),
  (4, 'Sales', 550000, 'Chicago'),
  (5, 'Marketing', 420000, 'Austin'),
  (6, 'Customer Success', 350000, 'Remote');

INSERT INTO employees VALUES
  (1, 'Elena', 'Rostova', 'elena@novatech.io', 1, NULL, 'VP of Engineering', 210000, '2020-02-15', 1),
  (2, 'Marcus', 'Chen', 'marcus@novatech.io', 1, 1, 'Staff Engineer', 175000, '2021-04-10', 1),
  (3, 'Priya', 'Patel', 'priya@novatech.io', 1, 1, 'Senior Backend Engineer', 155000, '2021-08-22', 1),
  (4, 'Liam', 'OConnor', 'liam@novatech.io', 1, 2, 'Frontend Engineer', 125000, '2022-06-01', 1),
  (5, 'Sofia', 'Alvarez', 'sofia@novatech.io', 2, NULL, 'Head of Product', 185000, '2020-05-12', 1),
  (6, 'Noah', 'Kim', 'noah@novatech.io', 2, 5, 'Senior Product Manager', 148000, '2022-01-18', 1),
  (7, 'Amara', 'Okafor', 'amara@novatech.io', 3, NULL, 'Lead Data Scientist', 190000, '2020-11-03', 1),
  (8, 'Lucas', 'Silva', 'lucas@novatech.io', 3, 7, 'ML Engineer', 160000, '2022-09-14', 1),
  (9, 'Hannah', 'Meyer', 'hannah@novatech.io', 3, 7, 'Data Analyst', 112000, '2023-03-27', 1),
  (10, 'David', 'Brooks', 'david@novatech.io', 4, NULL, 'Sales Director', 165000, '2021-01-09', 1),
  (11, 'Chloe', 'Dubois', 'chloe@novatech.io', 4, 10, 'Account Executive', 118000, '2023-07-11', 1),
  (12, 'Ethan', 'Wright', 'ethan@novatech.io', 4, 10, 'SDR', 78000, '2024-01-15', 0),
  (13, 'Zara', 'Hassan', 'zara@novatech.io', 5, NULL, 'Marketing Lead', 138000, '2021-10-04', 1),
  (14, 'Oliver', 'Grant', 'oliver@novatech.io', 5, 13, 'Growth Specialist', 96000, '2023-05-19', 1),
  (15, 'Maya', 'Lin', 'maya@novatech.io', 6, NULL, 'Customer Success Manager', 105000, '2022-11-30', 1);

INSERT INTO customers VALUES
  (1, 'Aarav Sharma', 'aarav@example.com', 'India', 'Bengaluru', 'Enterprise', '2023-01-14'),
  (2, 'Emily Watson', 'emily.w@example.com', 'USA', 'Seattle', 'Pro', '2023-02-20'),
  (3, 'Kenji Takahashi', 'kenji@example.com', 'Japan', 'Tokyo', 'Enterprise', '2023-03-05'),
  (4, 'Sarah Jenkins', 'sarah.j@example.com', 'UK', 'London', 'Free', '2023-04-12'),
  (5, 'Mateo Rossi', 'mateo@example.com', 'Italy', 'Milan', 'Pro', '2023-05-19'),
  (6, 'Nadia Lindqvist', 'nadia@example.com', 'Sweden', 'Stockholm', 'Enterprise', '2023-06-25'),
  (7, 'Carlos Mendez', 'carlos@example.com', 'Mexico', 'Mexico City', 'Free', '2023-07-08'),
  (8, 'Rachel Green', 'rachel@example.com', 'USA', 'New York', 'Pro', '2023-08-17'),
  (9, 'Wei Zhang', 'wei.z@example.com', 'Singapore', 'Singapore', 'Enterprise', '2023-09-22'),
  (10, 'Fatima Al-Mansoor', 'fatima@example.com', 'UAE', 'Dubai', 'Pro', '2023-10-30'),
  (11, 'Tom Muller', 'tom.m@example.com', 'Germany', 'Berlin', 'Free', '2023-11-11'),
  (12, 'Julia Novak', 'julia.n@example.com', 'Poland', 'Warsaw', 'Pro', '2024-01-09'),
  (13, 'Daniel Park', 'daniel.p@example.com', 'South Korea', 'Seoul', 'Free', '2024-02-14'),
  (14, 'Laura Gomez', 'laura.g@example.com', 'Spain', 'Madrid', 'Pro', '2024-03-21'),
  (15, 'Samir Verma', 'samir@example.com', 'India', 'Mumbai', 'Free', '2024-04-02');

INSERT INTO products VALUES
  (1, 'NovaBook Pro 16', 'Laptops', 2199.00, 1450.00, 24),
  (2, 'NovaBook Air 14', 'Laptops', 1399.00, 920.00, 40),
  (3, 'UltraWide 34" Monitor', 'Monitors', 699.00, 410.00, 18),
  (4, '4K Studio Display', 'Monitors', 1199.00, 760.00, 12),
  (5, 'MechKey Tactile Pro', 'Accessories', 169.00, 75.00, 85),
  (6, 'ErgoMouse Wireless', 'Accessories', 89.00, 34.00, 120),
  (7, 'Thunderbolt 4 Dock', 'Accessories', 249.00, 130.00, 45),
  (8, 'NoiseCancel ANC Headphones', 'Audio', 349.00, 180.00, 52),
  (9, 'Studio Mic USB-C', 'Audio', 149.00, 62.00, 64),
  (10, 'CloudDrive 2TB SSD', 'Storage', 229.00, 115.00, 73),
  (11, 'ErgoChair Mesh', 'Furniture', 549.00, 290.00, 15),
  (12, 'Standing Desk Dual Motor', 'Furniture', 699.00, 380.00, 9);

INSERT INTO orders VALUES
  (101, 1, '2024-01-10', 'completed', 2898.00),
  (102, 2, '2024-01-15', 'completed', 1568.00),
  (103, 3, '2024-01-22', 'completed', 3398.00),
  (104, 1, '2024-02-04', 'completed', 549.00),
  (105, 5, '2024-02-11', 'completed', 438.00),
  (106, 6, '2024-02-18', 'completed', 2199.00),
  (107, 4, '2024-02-25', 'cancelled', 169.00),
  (108, 8, '2024-03-02', 'completed', 1399.00),
  (109, 9, '2024-03-09', 'completed', 1898.00),
  (110, 10, '2024-03-14', 'pending', 699.00),
  (111, 2, '2024-03-20', 'completed', 349.00),
  (112, 3, '2024-03-27', 'completed', 928.00),
  (113, 6, '2024-04-03', 'refunded', 1199.00),
  (114, 12, '2024-04-11', 'completed', 788.00),
  (115, 14, '2024-04-19', 'completed', 258.00),
  (116, 1, '2024-04-28', 'completed', 1648.00),
  (117, 9, '2024-05-05', 'completed', 699.00),
  (118, 5, '2024-05-12', 'pending', 249.00);

INSERT INTO order_items VALUES
  (1, 101, 1, 1, 2199.00), (2, 101, 3, 1, 699.00), (3, 102, 2, 1, 1399.00),
  (4, 102, 5, 1, 169.00),  (5, 103, 1, 1, 2199.00),(6, 103, 4, 1, 1199.00),
  (7, 104, 11, 1, 549.00), (8, 105, 8, 1, 349.00), (9, 105, 6, 1, 89.00),
  (10, 106, 1, 1, 2199.00),(11, 107, 5, 1, 169.00),(12, 108, 2, 1, 1399.00),
  (13, 109, 4, 1, 1199.00),(14, 109, 12, 1, 699.00),(15, 110, 3, 1, 699.00),
  (16, 111, 8, 1, 349.00), (17, 112, 3, 1, 699.00),(18, 112, 10, 1, 229.00),
  (19, 113, 4, 1, 1199.00),(20, 114, 11, 1, 549.00),(21, 114, 9, 1, 149.00),
  (22, 114, 6, 1, 89.00),  (23, 115, 5, 1, 169.00),(24, 115, 6, 1, 89.00),
  (25, 116, 2, 1, 1399.00),(26, 116, 7, 1, 249.00),(27, 117, 12, 1, 699.00),
  (28, 118, 7, 1, 249.00);
`;

export interface Lesson {
  id: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  title: string;
  syntax: string;
  prompt: string;
  sql: string;
  solution: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "select",
    level: "Beginner",
    title: "1. SELECT & Aliases",
    syntax: "SELECT col1, col2 AS alias FROM table_name LIMIT 8;",
    prompt: "Select `name`, `category`, and `price` AS `unit_price` from `products`.",
    sql: "SELECT first_name || ' ' || last_name AS full_name, role, salary\nFROM employees\nLIMIT 8;",
    solution: "SELECT name, category, price AS unit_price FROM products;",
  },
  {
    id: "where",
    level: "Beginner",
    title: "2. WHERE, BETWEEN & IN",
    syntax: "SELECT * FROM table WHERE col BETWEEN 1 AND 10 AND other IN ('A', 'B');",
    prompt: "Find `customers` in `'USA'` or `'India'` with `tier` in `('Pro', 'Enterprise')`.",
    sql: "SELECT first_name, last_name, role, salary\nFROM employees\nWHERE is_active = 1 AND salary BETWEEN 120000 AND 180000;",
    solution: "SELECT full_name, country, tier FROM customers WHERE tier IN ('Pro', 'Enterprise') AND country IN ('USA', 'India');",
  },
  {
    id: "like-null",
    level: "Beginner",
    title: "3. LIKE & IS NULL",
    syntax: "WHERE name LIKE '%Pro%' AND manager_id IS NULL;",
    prompt: "Find all `products` whose `name` contains `'Pro'`.",
    sql: "SELECT first_name, last_name, role\nFROM employees\nWHERE manager_id IS NULL;",
    solution: "SELECT name, category, price FROM products WHERE name LIKE '%Pro%';",
  },
  {
    id: "order-limit",
    level: "Beginner",
    title: "4. ORDER BY, DISTINCT & Math",
    syntax: "SELECT DISTINCT col FROM table ORDER BY col DESC LIMIT 5;",
    prompt: "List all unique `country` values from `customers` alphabetically.",
    sql: "SELECT name, ROUND((price - cost) / price * 100, 1) AS margin_pct\nFROM products\nORDER BY margin_pct DESC\nLIMIT 5;",
    solution: "SELECT DISTINCT country FROM customers ORDER BY country ASC;",
  },
  {
    id: "group-having",
    level: "Intermediate",
    title: "5. Aggregates, GROUP BY & HAVING",
    syntax: "SELECT grp, COUNT(*) FROM tbl GROUP BY grp HAVING COUNT(*) >= 2;",
    prompt: "Show each `status` in `orders` with count and total_amount where count > 1.",
    sql: "SELECT category, COUNT(*) AS items, ROUND(AVG(price), 2) AS avg_price\nFROM products\nGROUP BY category\nHAVING COUNT(*) >= 2\nORDER BY avg_price DESC;",
    solution: "SELECT status, COUNT(*) AS order_count, ROUND(SUM(total_amount), 2) AS total_value FROM orders GROUP BY status HAVING COUNT(*) > 1;",
  },
  {
    id: "case-when",
    level: "Intermediate",
    title: "6. CASE WHEN Logic",
    syntax: "CASE WHEN cond THEN 'A' ELSE 'B' END AS label",
    prompt: "Bucket `products` into `'Budget'` (<200), `'Mid'` (<1000), and `'Premium'` (>=1000).",
    sql: "SELECT first_name, salary,\n  CASE WHEN salary >= 170000 THEN 'Exec' WHEN salary >= 120000 THEN 'Senior' ELSE 'Mid' END AS band\nFROM employees\nORDER BY salary DESC;",
    solution: "SELECT name, price, CASE WHEN price < 200 THEN 'Budget' WHEN price < 1000 THEN 'Mid' ELSE 'Premium' END AS tier FROM products;",
  },
  {
    id: "joins",
    level: "Intermediate",
    title: "7. INNER, LEFT & Self JOIN",
    syntax: "SELECT a.col, b.col FROM a LEFT JOIN b ON a.id = b.a_id WHERE b.id IS NULL;",
    prompt: "List all `customers` and their order count (including 0 orders).",
    sql: "-- Customers who have never placed an order\nSELECT c.id, c.full_name, c.tier, c.country\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nWHERE o.id IS NULL;",
    solution: "SELECT c.full_name, COUNT(o.id) AS orders, COALESCE(SUM(o.total_amount), 0) AS spent FROM customers c LEFT JOIN orders o ON c.id = o.customer_id GROUP BY c.id, c.full_name ORDER BY spent DESC;",
  },
  {
    id: "subqueries-cte",
    level: "Advanced",
    title: "8. Subqueries, EXISTS & CTEs",
    syntax: "WITH cte AS (SELECT ...) SELECT * FROM cte;",
    prompt: "Use a CTE to compute each department's payroll vs `departments.budget`.",
    sql: "WITH customer_spend AS (\n  SELECT c.full_name, c.tier, COALESCE(SUM(o.total_amount), 0) AS spent\n  FROM customers c\n  LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'completed'\n  GROUP BY c.id, c.full_name, c.tier\n)\nSELECT * FROM customer_spend WHERE spent > 1000 ORDER BY spent DESC;",
    solution: "WITH dept_pay AS (SELECT department_id, SUM(salary) AS payroll FROM employees WHERE is_active = 1 GROUP BY department_id)\nSELECT d.name, d.budget, dp.payroll, d.budget - dp.payroll AS remaining FROM departments d JOIN dept_pay dp ON d.id = dp.department_id;",
  },
  {
    id: "window",
    level: "Advanced",
    title: "9. Window Functions (RANK, LAG, SUM)",
    syntax: "DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC)",
    prompt: "Rank all `orders` by `total_amount` descending using `ROW_NUMBER()`.",
    sql: "SELECT d.name AS department, e.first_name, e.salary,\n  DENSE_RANK() OVER (PARTITION BY d.name ORDER BY e.salary DESC) AS dept_rank\nFROM employees e\nJOIN departments d ON e.department_id = d.id;",
    solution: "SELECT id, order_date, total_amount, ROW_NUMBER() OVER (ORDER BY total_amount DESC) AS rnk FROM orders;",
  },
  {
    id: "recursive",
    level: "Expert",
    title: "10. Recursive CTEs (Org Chart)",
    syntax: "WITH RECURSIVE t AS (base UNION ALL recursive) SELECT * FROM t;",
    prompt: "Build the org chart showing `level`, `name`, and `role`.",
    sql: "WITH RECURSIVE org AS (\n  SELECT id, first_name || ' ' || last_name AS name, role, 0 AS lvl\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.first_name || ' ' || e.last_name, e.role, org.lvl + 1\n  FROM employees e JOIN org ON e.manager_id = org.id\n)\nSELECT lvl, name, role FROM org ORDER BY lvl, name;",
    solution: "WITH RECURSIVE org AS (SELECT id, first_name || ' ' || last_name AS name, 0 AS lvl FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.first_name || ' ' || e.last_name, org.lvl + 1 FROM employees e JOIN org ON e.manager_id = org.id) SELECT * FROM org;",
  },
  {
    id: "dml-ddl",
    level: "Expert",
    title: "11. DML, Views & EXPLAIN",
    syntax: "CREATE VIEW v AS SELECT ...; EXPLAIN QUERY PLAN SELECT ...;",
    prompt: "Create a `vip_customers` view for `tier = 'Enterprise'` and query it.",
    sql: "CREATE VIEW IF NOT EXISTS product_margins AS\nSELECT id, name, category, ROUND(price - cost, 2) AS profit\nFROM products;\n\nSELECT * FROM product_margins ORDER BY profit DESC;",
    solution: "CREATE VIEW IF NOT EXISTS vip_customers AS SELECT id, full_name, country FROM customers WHERE tier = 'Enterprise';\nSELECT * FROM vip_customers;",
  },
];

export const ERROR_DEMO_SQL = `-- Deliberate typos to test the SQL Syntax Coach:\nSELEC first_name, salry\nFORM employee\nWHER salary > 100000;`;
