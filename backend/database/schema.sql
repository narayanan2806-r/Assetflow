-- AssetFlow Management - MySQL Schema
CREATE DATABASE IF NOT EXISTS assetflow;
USE assetflow;

-- Company profile (single row, org overview)
CREATE TABLE IF NOT EXISTS company (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  industry VARCHAR(100),
  founded_year INT,
  address VARCHAR(255)
);

-- Departments (self-referencing for hierarchy/tree)
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  parent_department_id INT DEFAULT NULL,
  FOREIGN KEY (parent_department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Users (login accounts)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','manager','employee') DEFAULT 'employee',
  department_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Employees (org directory; linked optionally to a login user)
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  designation VARCHAR(100),
  department_id INT,
  user_id INT DEFAULT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Assets
CREATE TABLE IF NOT EXISTS assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_tag VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100),
  status ENUM('available','allocated','booked','maintenance','retired') DEFAULT 'available',
  purchase_date DATE,
  value DECIMAL(12,2) DEFAULT 0,
  location VARCHAR(150),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Allocations (long-term assignment of an asset to an employee)
CREATE TABLE IF NOT EXISTS allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT NOT NULL,
  employee_id INT NOT NULL,
  allocated_date DATE NOT NULL,
  return_date DATE DEFAULT NULL,
  status ENUM('active','returned') DEFAULT 'active',
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Bookings (short-term time-slot reservation of an asset)
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT NOT NULL,
  employee_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  purpose VARCHAR(255),
  status ENUM('confirmed','cancelled') DEFAULT 'confirmed',
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Asset timeline (past -> present -> future events for an asset)
CREATE TABLE IF NOT EXISTS asset_timeline (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT NOT NULL,
  event_type VARCHAR(50) NOT NULL, -- purchased, allocated, returned, booked, maintenance, retired
  event_date DATETIME NOT NULL,
  description VARCHAR(255),
  actor VARCHAR(100),
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
);

-- ---------- Seed data ----------
INSERT INTO company (name, industry, founded_year, address) VALUES
('AssetFlow Technologies Pvt Ltd', 'IT Services', 2015, 'Mumbai, India');

INSERT INTO departments (name, parent_department_id) VALUES
('Executive', NULL);
INSERT INTO departments (name, parent_department_id) VALUES
('Engineering', 1),
('Human Resources', 1),
('Operations', 1);
INSERT INTO departments (name, parent_department_id) VALUES
('Frontend Team', 2),
('Backend Team', 2);

-- NOTE: the admin login user is NOT created here because passwords must be
-- bcrypt-hashed. Run `npm run seed` (backend/database/seed.js) after this
-- schema is loaded — it creates admin@assetflow.com / Admin@123 safely.

INSERT INTO employees (name, designation, department_id, user_id) VALUES
('Admin User', 'IT Administrator', 1, NULL),
('Riya Sharma', 'Frontend Engineer', 5, NULL),
('Karan Mehta', 'Backend Engineer', 6, NULL),
('Sana Iyer', 'HR Manager', 3, NULL);

INSERT INTO assets (asset_tag, name, category, status, purchase_date, value, location, description) VALUES
('AST-1001', 'Dell Latitude 5440', 'Laptop', 'available', '2024-01-15', 75000, 'Mumbai Office', 'Standard issue developer laptop'),
('AST-1002', 'Conference Room Projector', 'Electronics', 'available', '2023-06-10', 32000, 'Mumbai Office - Room A', 'Epson HD projector'),
('AST-1003', 'MacBook Pro 16"', 'Laptop', 'available', '2024-03-01', 210000, 'Mumbai Office', 'For design/engineering leads');

INSERT INTO asset_timeline (asset_id, event_type, event_date, description, actor) VALUES
(1, 'purchased', '2024-01-15 10:00:00', 'Asset purchased and added to inventory', 'Admin User'),
(2, 'purchased', '2023-06-10 10:00:00', 'Asset purchased and added to inventory', 'Admin User'),
(3, 'purchased', '2024-03-01 10:00:00', 'Asset purchased and added to inventory', 'Admin User');
