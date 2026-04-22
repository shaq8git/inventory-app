-- ============================================================
-- Inventory Requisition App — Database Schema & Seed Data
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'requester');
CREATE TYPE req_status AS ENUM ('draft', 'pending', 'approved', 'rejected', 'fulfilled');
CREATE TYPE category_type AS ENUM ('consumable', 'equipment', 'stationery', 'it', 'other');

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name   VARCHAR(120) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    hashed_pw   TEXT NOT NULL,
    role        user_role NOT NULL DEFAULT 'requester',
    photo_url   TEXT,
    department  VARCHAR(80),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Categories ─────────────────────────────────────────────
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(80) UNIQUE NOT NULL,
    type        category_type NOT NULL DEFAULT 'other',
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Suppliers ──────────────────────────────────────────────
CREATE TABLE suppliers (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(120) UNIQUE NOT NULL,
    contact     VARCHAR(120),
    email       VARCHAR(255),
    phone       VARCHAR(30),
    address     TEXT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Store Items ────────────────────────────────────────────
CREATE TABLE items (
    id            SERIAL PRIMARY KEY,
    code          VARCHAR(40) UNIQUE NOT NULL,
    name          VARCHAR(150) NOT NULL,
    description   TEXT,
    category_id   INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    supplier_id   INTEGER REFERENCES suppliers(id)  ON DELETE SET NULL,
    unit          VARCHAR(20) NOT NULL DEFAULT 'pcs',
    unit_price    NUMERIC(12,2) NOT NULL DEFAULT 0,
    stock_qty     INTEGER NOT NULL DEFAULT 0,
    reorder_level INTEGER NOT NULL DEFAULT 10,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Requisitions ───────────────────────────────────────────
CREATE TABLE requisitions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ref_no        VARCHAR(30) UNIQUE NOT NULL,
    requester_id  UUID NOT NULL REFERENCES users(id),
    reviewer_id   UUID REFERENCES users(id),
    status        req_status NOT NULL DEFAULT 'draft',
    notes         TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Requisition Line Items ─────────────────────────────────
CREATE TABLE req_items (
    id              SERIAL PRIMARY KEY,
    requisition_id  UUID NOT NULL REFERENCES requisitions(id) ON DELETE CASCADE,
    item_id         INTEGER NOT NULL REFERENCES items(id),
    qty_requested   INTEGER NOT NULL,
    qty_approved    INTEGER,
    qty_issued      INTEGER,
    unit_price      NUMERIC(12,2),
    remarks         TEXT
);

-- ── Audit Log ──────────────────────────────────────────────
CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    user_id     UUID REFERENCES users(id),
    action      VARCHAR(80) NOT NULL,
    entity      VARCHAR(80),
    entity_id   TEXT,
    detail      TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Auto-update timestamps ─────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_upd   BEFORE UPDATE ON users   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_items_upd   BEFORE UPDATE ON items   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_req_upd     BEFORE UPDATE ON requisitions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- Seed Data
-- ============================================================

-- bcrypt of "password123" — generate via: python -c "from passlib.hash import bcrypt; print(bcrypt.hash('password123'))"
-- Using a pre-hashed value for seeding (change before prod):
INSERT INTO users (full_name, email, hashed_pw, role, department) VALUES
  ('Admin User',       'admin@store.com',     '$2b$12$kSqU8L1Q3B7nHt2Q4cBxuOsR0gUXp4k7vL0x8P9mN1hT5wG6cY3ai', 'admin',     'Management'),
  ('Manager One',      'manager@store.com',   '$2b$12$kSqU8L1Q3B7nHt2Q4cBxuOsR0gUXp4k7vL0x8P9mN1hT5wG6cY3ai', 'manager',   'Operations'),
  ('Requester Alice',  'alice@store.com',     '$2b$12$kSqU8L1Q3B7nHt2Q4cBxuOsR0gUXp4k7vL0x8P9mN1hT5wG6cY3ai', 'requester', 'Finance'),
  ('Requester Bob',    'bob@store.com',       '$2b$12$kSqU8L1Q3B7nHt2Q4cBxuOsR0gUXp4k7vL0x8P9mN1hT5wG6cY3ai', 'requester', 'HR');

INSERT INTO categories (name, type, description) VALUES
  ('Office Supplies', 'stationery', 'Pens, paper, folders, etc.'),
  ('IT Equipment',    'it',         'Laptops, monitors, peripherals'),
  ('Consumables',     'consumable', 'Cleaning materials, toner'),
  ('Furniture',       'equipment',  'Chairs, desks, shelving');

INSERT INTO suppliers (name, contact, email, phone) VALUES
  ('Acme Supplies Ltd',  'John Doe',    'john@acme.com',    '+880-1711-000001'),
  ('TechWorld BD',       'Rina Akter',  'rina@techworld.bd', '+880-1811-000002'),
  ('CleanPro Co.',       'Sami Islam',  'sami@cleanpro.com', '+880-1911-000003');

INSERT INTO items (code, name, category_id, supplier_id, unit, unit_price, stock_qty, reorder_level) VALUES
  ('ITM-001', 'A4 Paper (Ream)',         1, 1, 'ream',  350.00,  120, 20),
  ('ITM-002', 'Ballpoint Pen (Box)',      1, 1, 'box',    80.00,   60, 10),
  ('ITM-003', 'Laptop — Dell Latitude',  2, 2, 'pcs', 85000.00,    5,  2),
  ('ITM-004', 'USB Keyboard',            2, 2, 'pcs',  1200.00,   15,  5),
  ('ITM-005', 'Toner Cartridge HP-85A',  3, 3, 'pcs',  2800.00,    8,  3),
  ('ITM-006', 'Hand Sanitizer 500ml',    3, 3, 'pcs',   150.00,   40, 10),
  ('ITM-007', 'Office Chair (Mesh)',     4, 1, 'pcs',  8500.00,    3,  2);
