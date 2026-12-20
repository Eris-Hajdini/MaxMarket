CREATE TABLE customer_accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  surname TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  passwordHash TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE customer_sessions (
  sessionHash TEXT PRIMARY KEY,
  customerId TEXT NOT NULL REFERENCES customer_accounts(id) ON DELETE CASCADE,
  expiresAt INTEGER NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE INDEX customer_sessions_expiry ON customer_sessions(expiresAt);

ALTER TABLE orders ADD COLUMN customerId TEXT;

CREATE INDEX orders_customer_created ON orders(customerId, createdAt DESC);
