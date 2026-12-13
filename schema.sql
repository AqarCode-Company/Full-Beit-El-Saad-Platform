-- Beit El Saad order desk and studio requests (Cloudflare D1 / SQLite).
-- Apply with: wrangler d1 execute beit-orders --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS inventory (
  product_id TEXT PRIMARY KEY,
  stock INTEGER NOT NULL CHECK (stock >= 0),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  governorate TEXT NOT NULL,
  address_line TEXT NOT NULL,
  delivery_zone TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  order_status TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EGP',
  subtotal_egp INTEGER NOT NULL CHECK (subtotal_egp >= 0),
  shipping_egp INTEGER NOT NULL CHECK (shipping_egp >= 0),
  total_egp INTEGER NOT NULL CHECK (total_egp >= 0),
  fragile_handling INTEGER NOT NULL DEFAULT 0,
  item_count INTEGER NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (total_egp = subtotal_egp + shipping_egp)
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (order_status);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL REFERENCES orders(order_number),
  product_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  finish TEXT NOT NULL,
  unit_price_egp INTEGER NOT NULL CHECK (unit_price_egp >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_number);

CREATE TABLE IF NOT EXISTS studio_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_studio_requests_kind ON studio_requests (kind, created_at DESC);
