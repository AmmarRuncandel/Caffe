-- =============================================================================
-- Migration: 002_create_menu_items_table.sql
-- Description: Create menu_items table for catalog of beverage & food offerings
-- Compatibility: PostgreSQL 13+ (Supabase, Railway, Vercel Postgres, Neon)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Table: menu_items
-- Stores product catalog items including name, unit price in IDR, and availability
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE,
    name VARCHAR(100) NOT NULL,
    price BIGINT NOT NULL CHECK (price >= 0),
    category VARCHAR(50) NOT NULL DEFAULT 'coffee',
    description TEXT,
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_menu_items_name ON menu_items(name);
CREATE INDEX IF NOT EXISTS idx_menu_items_code ON menu_items(code);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_is_available ON menu_items(is_available);

-- Column comments
COMMENT ON TABLE menu_items IS 'Catalog of cafe beverages and food items available for order in Caffe POS.';
COMMENT ON COLUMN menu_items.id IS 'Unique identifier for the menu item (UUID v4).';
COMMENT ON COLUMN menu_items.code IS 'Optional human-readable unique slug or SKU (e.g., americano, kopi-susu).';
COMMENT ON COLUMN menu_items.name IS 'Display name of the menu item (e.g., Americano, Kopi Susu).';
COMMENT ON COLUMN menu_items.price IS 'Selling unit price in Indonesian Rupiah (IDR), stored as integer without decimals (e.g., 8000, 10000).';
COMMENT ON COLUMN menu_items.category IS 'Item classification (e.g., coffee, non-coffee, pastry, snack).';
COMMENT ON COLUMN menu_items.description IS 'Optional detailed description or ingredients of the menu item.';
COMMENT ON COLUMN menu_items.image_url IS 'Optional URL or relative path to item illustration/photo.';
COMMENT ON COLUMN menu_items.is_available IS 'Whether the item is currently available for ordering (in stock).';
COMMENT ON COLUMN menu_items.created_at IS 'Timestamp with timezone when this menu item was added.';
COMMENT ON COLUMN menu_items.updated_at IS 'Timestamp with timezone when this menu item was last updated.';

-- -----------------------------------------------------------------------------
-- Seed Data: Initial menu items
-- Matches catalog defined in app/lib/constants.ts
-- Deterministic UUIDs are assigned for consistent referencing in seeds & tests
-- -----------------------------------------------------------------------------
INSERT INTO menu_items (id, code, name, price, category, is_available)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'americano', 'Americano', 8000, 'coffee', true),
    ('a0000000-0000-0000-0000-000000000002', 'kopi-susu', 'Kopi Susu', 10000, 'coffee', true)
ON CONFLICT (code) DO UPDATE
SET
    name = EXCLUDED.name,
    price = EXCLUDED.price,
    category = EXCLUDED.category,
    is_available = EXCLUDED.is_available,
    updated_at = CURRENT_TIMESTAMP;
