-- ============================================================================
-- 01_schema_and_seed.sql
-- NovaTech Store & HR Relational Database (SQLite / Standard SQL)
-- Run this file first to create all 6 tables and populate the sample data.
-- ============================================================================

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

INSERT INTO departments (id, name, budget, location) VALUES
  (1, 'Engineering', 1200000, 'San Francisco'),
  (2, 'Product', 650000, 'New York'),
  (3, 'Data Science', 800000, 'San Francisco'),
  (4, 'Sales', 550000, 'Chicago'),
  (5, 'Marketing', 420000, 'Austin'),
  (6, 'Customer Success', 350000, 'Remote');

INSERT INTO employees (id, first_name, last_name, email, department_id, manager_id, role, salary, hire_date, is_active) VALUES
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

INSERT INTO customers (id, full_name, email, country, city, tier, signup_date) VALUES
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

INSERT INTO products (id, name, category, price, cost, stock_qty) VALUES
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

INSERT INTO orders (id, customer_id, order_date, status, total_amount) VALUES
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

INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES
  (1, 101, 1, 1, 2199.00),
  (2, 101, 3, 1, 699.00),
  (3, 102, 2, 1, 1399.00),
  (4, 102, 5, 1, 169.00),
  (5, 103, 1, 1, 2199.00),
  (6, 103, 4, 1, 1199.00),
  (7, 104, 11, 1, 549.00),
  (8, 105, 8, 1, 349.00),
  (9, 105, 6, 1, 89.00),
  (10, 106, 1, 1, 2199.00),
  (11, 107, 5, 1, 169.00),
  (12, 108, 2, 1, 1399.00),
  (13, 109, 4, 1, 1199.00),
  (14, 109, 12, 1, 699.00),
  (15, 110, 3, 1, 699.00),
  (16, 111, 8, 1, 349.00),
  (17, 112, 3, 1, 699.00),
  (18, 112, 10, 1, 229.00),
  (19, 113, 4, 1, 1199.00),
  (20, 114, 11, 1, 549.00),
  (21, 114, 9, 1, 149.00),
  (22, 114, 6, 1, 89.00),
  (23, 115, 5, 1, 169.00),
  (24, 115, 6, 1, 89.00),
  (25, 116, 2, 1, 1399.00),
  (26, 116, 7, 1, 249.00),
  (27, 117, 12, 1, 699.00),
  (28, 118, 7, 1, 249.00);
