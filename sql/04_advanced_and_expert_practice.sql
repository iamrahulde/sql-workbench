-- ============================================================================
-- 04_advanced_and_expert_practice.sql
-- Advanced & Expert SQL Lessons (CTEs, Window Functions, Recursion, DML/DDL)
-- Prerequisite: Run 01_schema_and_seed.sql first.
-- ============================================================================

-- 12. Subqueries in WHERE
SELECT first_name, last_name, role, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;


-- 13. Correlated Subqueries & EXISTS
SELECT
  e.first_name,
  e.department_id,
  e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees e2
  WHERE e2.department_id = e.department_id
);

SELECT p.name, p.category, p.price
FROM products p
WHERE EXISTS (
  SELECT 1
  FROM order_items oi
  WHERE oi.product_id = p.id
);


-- 14. Common Table Expressions (CTEs)
WITH customer_spend AS (
  SELECT
    c.id,
    c.full_name,
    c.tier,
    COALESCE(SUM(o.total_amount), 0) AS lifetime_spend
  FROM customers c
  LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'completed'
  GROUP BY c.id, c.full_name, c.tier
)
SELECT *
FROM customer_spend
WHERE lifetime_spend > 1000
ORDER BY lifetime_spend DESC;


-- 15. Set Operations (UNION ALL, EXCEPT)
SELECT first_name || ' ' || last_name AS name, email, 'Employee' AS type
FROM employees
UNION ALL
SELECT full_name AS name, email, 'Customer' AS type
FROM customers
LIMIT 12;

-- Products never ordered:
SELECT id FROM products
EXCEPT
SELECT DISTINCT product_id FROM order_items;


-- 16. Window Functions: DENSE_RANK & ROW_NUMBER
SELECT
  d.name AS department,
  e.first_name || ' ' || e.last_name AS employee,
  e.salary,
  DENSE_RANK() OVER (
    PARTITION BY d.name
    ORDER BY e.salary DESC
  ) AS dept_salary_rank
FROM employees e
JOIN departments d ON e.department_id = d.id;


-- 17. Window Functions: Running Totals & LAG
SELECT
  id AS order_id,
  order_date,
  total_amount,
  LAG(total_amount) OVER (ORDER BY order_date, id) AS prev_order_amount,
  ROUND(SUM(total_amount) OVER (ORDER BY order_date, id), 2) AS running_revenue
FROM orders
WHERE status = 'completed';


-- 18. Recursive CTE (Full Org Chart Hierarchy)
WITH RECURSIVE org_chart AS (
  SELECT
    id,
    first_name || ' ' || last_name AS name,
    role,
    manager_id,
    0 AS level,
    first_name || ' ' || last_name AS path
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT
    e.id,
    e.first_name || ' ' || e.last_name,
    e.role,
    e.manager_id,
    oc.level + 1,
    oc.path || ' -> ' || e.first_name || ' ' || e.last_name
  FROM employees e
  INNER JOIN org_chart oc ON e.manager_id = oc.id
)
SELECT level, name, role, path
FROM org_chart
ORDER BY path;


-- 19. DML: UPDATE & INSERT
UPDATE employees
SET salary = ROUND(salary * 1.05, 0)
WHERE department_id = 1;

INSERT INTO products (id, name, category, price, cost, stock_qty)
VALUES (13, 'Webcam 4K', 'Accessories', 129.00, 55.00, 30);


-- 20. DDL: CREATE VIEW
CREATE VIEW IF NOT EXISTS product_margins AS
SELECT
  id,
  name,
  category,
  price,
  cost,
  ROUND(price - cost, 2) AS profit_per_unit
FROM products;

SELECT * FROM product_margins ORDER BY profit_per_unit DESC;


-- 21. Query Performance: EXPLAIN QUERY PLAN
EXPLAIN QUERY PLAN
SELECT c.full_name, o.total_amount
FROM customers c
JOIN orders o ON c.id = o.customer_id
WHERE o.status = 'completed'
ORDER BY o.total_amount DESC;
