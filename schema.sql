-- MixZone E-Commerce Database Schema for Cloudflare D1

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  oldPrice REAL,
  discountBadge TEXT,
  category TEXT NOT NULL,
  stock INTEGER DEFAULT 50,
  image TEXT,
  description TEXT,
  badge TEXT,
  rating REAL DEFAULT 5.0,
  reviews INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  image TEXT,
  badge TEXT,
  count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  orderId TEXT PRIMARY KEY,
  name TEXT,
  surname TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  items TEXT,
  total REAL,
  status TEXT DEFAULT 'pending',
  transportCompany TEXT,
  paymentMethod TEXT,
  createdAt TEXT
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS users (
  email TEXT PRIMARY KEY,
  name TEXT,
  surname TEXT,
  role TEXT DEFAULT 'client',
  password TEXT
);
