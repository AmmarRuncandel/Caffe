-- =============================================================================
-- Migration: 004_create_order_items_table.sql
-- Description: Create order_items table for individual line items within an order
-- Compatibility: PostgreSQL 13+ (Supabase, Railway, Vercel Postgres, Neon)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Table: order_items
-- Line item breakdown for each order, referencing menu_items with historical price snapshot
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price BIGINT NOT NULL CHECK (unit_price >= 0),
    subtotal BIGINT NOT NULL CHECK (subtotal >= 0),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance & relational joins
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON order_items(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_menu ON order_items(order_id, menu_item_id);

-- Column comments
COMMENT ON TABLE order_items IS 'Detailed itemized line records linked to orders in Caffe POS.';
COMMENT ON COLUMN order_items.id IS 'Unique identifier for this line item entry (UUID v4).';
COMMENT ON COLUMN order_items.order_id IS 'Foreign key referencing the parent order (orders.id). Cascades on order deletion.';
COMMENT ON COLUMN order_items.menu_item_id IS 'Foreign key referencing the purchased menu product (menu_items.id). Restricted from deletion if referenced.';
COMMENT ON COLUMN order_items.quantity IS 'Number of units ordered (matches quantity in TypeScript).';
COMMENT ON COLUMN order_items.unit_price IS 'Unit price snapshot in IDR at the moment of checkout (matches menuItem.price in TypeScript). Prevents historical distortion when menu prices update.';
COMMENT ON COLUMN order_items.subtotal IS 'Total cost for this item line in IDR (quantity * unit_price).';
COMMENT ON COLUMN order_items.notes IS 'Optional customizations or preparation instructions (e.g., less sugar, extra ice).';
COMMENT ON COLUMN order_items.created_at IS 'Timestamp with timezone when this line item was added.';
