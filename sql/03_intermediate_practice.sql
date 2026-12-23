-- ============================================================================
-- 03_intermediate_practice.sql
-- Intermediate SQL Lessons & Practice Queries
-- Prerequisite: Run 01_schema_and_seed.sql first.
-- ============================================================================

-- 6. Aggregate Functions (COUNT, SUM, AVG, MIN, MAX)
SELECT
  COUNT(*) AS total_employees,
  SUM(salary) AS total_payroll,
  ROUND(AVG(salary), 0) AS avg_salary,
  MIN(salary) AS min_salary,
  MAX(salary) AS max_salary
FROM employees
WHERE is_active = 1;

-- Challenge 6 Solution: Completed orders count, total revenue, avg order value
SELECT
  COUNT(*) AS completed_orders,
  ROUND(SUM(total_amount), 2) AS total_revenue,
  ROUND(AVG(total_amount), 2) AS avg_order_value
FROM orders
WHERE status = 'completed';


-- 7. GROUP BY & HAVING
-- Tip: WHERE filters rows BEFORE grouping; HAVING filters groups AFTER grouping.
SELECT
  category,
  COUNT(*) AS product_count,
  ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY avg_price DESC;

-- Challenge 7 Solution: Order statuses with more than 1 order
SELECT
  status,
  COUNT(*) AS order_count,
  ROUND(SUM(total_amount), 2) AS total_value
FROM orders
GROUP BY status
HAVING COUNT(*) > 1;


-- 8. CASE WHEN Conditional Logic
SELECT
  first_name,
  salary,
  CASE
    WHEN salary >= 170000 THEN 'Executive / Staff'
    WHEN salary >= 120000 THEN 'Senior'
    ELSE 'Mid / Junior'
  END AS salary_band
FROM employees
ORDER BY salary DESC;

-- Challenge 8 Solution: Product price tiers
SELECT
  name,
  price,
  CASE
    WHEN price < 200 THEN 'Budget'
    WHEN price < 1000 THEN 'Mid-Range'
    ELSE 'Premium'
  END AS price_tier
FROM products
ORDER BY price;


-- 9. INNER JOIN Across Tables
-- Tip: Always prefix shared column names (like id) with table aliases (e.id, d.id).
SELECT
  e.first_name || ' ' || e.last_name AS employee,
  e.role,
  d.name AS department,
  d.location
FROM employees e
INNER JOIN departments d ON e.department_id = d.id
ORDER BY d.name, e.salary DESC;

-- Challenge 9 Solution: Completed orders with customer names
SELECT
  o.id AS order_id,
  c.full_name,
  o.order_date,
  o.total_amount
FROM orders o
INNER JOIN customers c ON o.customer_id = c.id
WHERE o.status = 'completed'
ORDER BY o.order_date DESC;


-- 10. LEFT JOIN & Finding Unmatched Rows
SELECT
  c.id,
  c.full_name,
  c.tier,
  c.country
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;

-- Challenge 10 Solution: All customers with order count & total spent
SELECT
  c.full_name,
  c.tier,
  COUNT(o.id) AS order_count,
  COALESCE(SUM(o.total_amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.full_name, c.tier
ORDER BY total_spent DESC;


-- 11. Self Joins (Employee -> Manager Hierarchy)
SELECT
  e.first_name || ' ' || e.last_name AS employee,
  e.role,
  COALESCE(m.first_name || ' ' || m.last_name, '-- Top Level --') AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY manager, employee;

-- Challenge 11 Solution: Direct report count per manager
SELECT
  m.first_name || ' ' || m.last_name AS manager,
  COUNT(e.id) AS direct_reports
FROM employees m
INNER JOIN employees e ON e.manager_id = m.id
GROUP BY m.id, manager
ORDER BY direct_reports DESC;
