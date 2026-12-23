-- ============================================================================
-- 02_beginner_practice.sql
-- Beginner SQL Lessons & Practice Queries
-- Prerequisite: Run 01_schema_and_seed.sql first.
-- ============================================================================

-- 1. SELECT & Column Aliases (AS)
-- Tip: Use single quotes 'text' for string literals, not double quotes.
SELECT
  first_name || ' ' || last_name AS full_name,
  role,
  salary AS annual_salary
FROM employees
LIMIT 8;

-- Challenge 1 Solution: Select name, category, and price aliased as unit_price
SELECT name, category, price AS unit_price
FROM products;


-- 2. WHERE Filtering (AND, OR, BETWEEN, IN)
-- Tip: Always use parentheses when mixing AND and OR.
SELECT first_name, last_name, role, salary
FROM employees
WHERE is_active = 1
  AND salary BETWEEN 120000 AND 180000;

-- Challenge 2 Solution: Pro/Enterprise customers in USA or India
SELECT full_name, country, tier
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
  AND country IN ('USA', 'India');


-- 3. LIKE Pattern Matching & NULL Handling
-- Tip: Never write "= NULL". Always use "IS NULL" or "IS NOT NULL".
SELECT first_name, last_name, role
FROM employees
WHERE manager_id IS NULL;

-- Challenge 3 Solution: Products containing 'Pro'
SELECT name, category, price
FROM products
WHERE name LIKE '%Pro%';


-- 4. ORDER BY, LIMIT & OFFSET
SELECT first_name, last_name, role, salary
FROM employees
ORDER BY salary DESC
LIMIT 5;

-- Challenge 4 Solution: 3 cheapest in-stock products
SELECT name, price, stock_qty
FROM products
WHERE stock_qty > 0
ORDER BY price ASC
LIMIT 3;


-- 5. DISTINCT & Scalar Functions
SELECT
  name,
  category,
  ROUND((price - cost) / price * 100, 1) AS margin_pct
FROM products
ORDER BY margin_pct DESC;

-- Challenge 5 Solution: Unique customer countries alphabetically
SELECT DISTINCT country
FROM customers
ORDER BY country ASC;
