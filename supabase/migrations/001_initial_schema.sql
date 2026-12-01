-- AutoCommerce AI: Complete Multi-Tenant PostgreSQL Schema with Row Level Security
-- Currency: BDT | Timezone: Asia/Dhaka

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sequence for human-readable order codes (AC-1001, AC-1002, ...)
CREATE SEQUENCE IF NOT EXISTS order_code_seq START WITH 1001;

-- 1. Shops (Tenants)
CREATE TABLE IF NOT EXISTS shops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID,
  default_courier TEXT NOT NULL DEFAULT 'steadfast' CHECK (default_courier IN ('steadfast', 'pathao')),
  delivery_charge_inside_dhaka NUMERIC(10,2) NOT NULL DEFAULT 80,
  delivery_charge_outside_dhaka NUMERIC(10,2) NOT NULL DEFAULT 130,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Profiles (Users & RBAC)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE,
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'moderator', 'reseller', 'customer')),
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Products & Variants
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  cost_price NUMERIC(10,2) NOT NULL CHECK (cost_price >= 0),
  sell_price NUMERIC(10,2) NOT NULL CHECK (sell_price >= 0),
  image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (shop_id, sku)
);

CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color TEXT NOT NULL,
  size TEXT NOT NULL,
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  UNIQUE (product_id, color, size)
);

-- 4. Customers & Long-term AI Memory
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT 'Dhaka',
  area TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'messenger' CHECK (channel IN ('messenger', 'whatsapp', 'web', 'live')),
  total_orders INTEGER NOT NULL DEFAULT 0,
  total_returns INTEGER NOT NULL DEFAULT 0,
  risk_score INTEGER NOT NULL DEFAULT 10 CHECK (risk_score >= 0 AND risk_score <= 100),
  memory JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (shop_id, phone)
);

-- 5. Conversations & Messages (Short-term context)
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('messenger', 'whatsapp', 'web', 'live')),
  status TEXT NOT NULL DEFAULT 'ai_active' CHECK (status IN ('ai_active', 'needs_human', 'closed')),
  language TEXT NOT NULL DEFAULT 'bn',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('customer', 'ai', 'human')),
  content TEXT NOT NULL,
  extracted JSONB,
  is_ai BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Resellers
CREATE TABLE IF NOT EXISTS resellers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  commission_pct NUMERIC(5,2) NOT NULL DEFAULT 10,
  referral_code TEXT UNIQUE NOT NULL,
  balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_earned NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Orders & Order Items
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_code TEXT UNIQUE NOT NULL DEFAULT ('AC-' || nextval('order_code_seq')::text),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id),
  conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
  reseller_id UUID REFERENCES resellers(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('messenger', 'whatsapp', 'web', 'live')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('draft', 'awaiting_confirmation', 'confirmed', 'booked', 'picked', 'in_transit', 'delivered', 'returned', 'cancelled')),
  payment_method TEXT NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod', 'bkash', 'nagad', 'bank')),
  payment_status TEXT NOT NULL DEFAULT 'cod_pending' CHECK (payment_status IN ('unpaid', 'cod_pending', 'collected', 'settled', 'refunded')),
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  delivery_charge NUMERIC(10,2) NOT NULL CHECK (delivery_charge >= 0),
  discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
  cogs NUMERIC(12,2) NOT NULL DEFAULT 0,
  courier TEXT CHECK (courier IN ('steadfast', 'pathao')),
  tracking_id TEXT,
  courier_consignment_id TEXT,
  idempotency_key TEXT UNIQUE NOT NULL,
  duplicate_of UUID REFERENCES orders(id),
  ai_confidence NUMERIC(4,3) NOT NULL DEFAULT 0.95,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  unit_cost NUMERIC(10,2) NOT NULL CHECK (unit_cost >= 0)
);

-- 8. Inventory Transactions (Atomic audit of stock movements)
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Courier Bookings (Idempotent)
CREATE TABLE IF NOT EXISTS courier_bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  courier TEXT NOT NULL CHECK (courier IN ('steadfast', 'pathao')),
  request JSONB NOT NULL,
  response JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 1,
  last_error TEXT,
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Financial Ledger & Expenses
CREATE TABLE IF NOT EXISTS payments_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('expected', 'cod_collected', 'courier_fee', 'settled', 'refund', 'expense', 'reseller_commission')),
  amount NUMERIC(12,2) NOT NULL,
  reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  incurred_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Live Selling
CREATE TABLE IF NOT EXISTS live_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'ended')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS live_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES live_sessions(id) ON DELETE CASCADE,
  commenter TEXT NOT NULL,
  comment TEXT NOT NULL,
  parsed JSONB,
  ai_reply TEXT,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Knowledge Base & Automations
CREATE TABLE IF NOT EXISTS knowledge_base (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('faq', 'policy', 'delivery_zone', 'tone')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  trigger TEXT NOT NULL,
  condition JSONB NOT NULL DEFAULT '{}'::jsonb,
  action TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. AI Agent Runs & Append-Only Audit Logs
CREATE TABLE IF NOT EXISTS ai_agent_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL,
  input TEXT NOT NULL,
  output TEXT NOT NULL,
  tool_calls JSONB NOT NULL DEFAULT '[]'::jsonb,
  confidence NUMERIC(4,3) NOT NULL DEFAULT 0.95,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  tokens INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success',
  human_override BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('user', 'ai_agent', 'system')),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before JSONB,
  after JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Consents, Integration Settings & Notifications
CREATE TABLE IF NOT EXISTS consents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS integration_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('steadfast', 'pathao', 'messenger', 'whatsapp', 'google_sheets', 'bkash', 'nagad')),
  status TEXT NOT NULL DEFAULT 'sandbox' CHECK (status IN ('connected', 'sandbox', 'configuration_required', 'failed')),
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (shop_id, provider)
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_shop_created ON orders(shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_customers_shop_phone ON customers(shop_id, phone);
CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_shop ON audit_logs(shop_id, created_at DESC);

-- Enable Row Level Security on all tables
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE resellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE courier_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Tenant isolation helper
CREATE OR REPLACE FUNCTION current_user_shop_id()
RETURNS UUID AS $$
  SELECT shop_id FROM profiles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Tenant RLS Policies (example core policies)
CREATE POLICY tenant_isolation_products ON products
  FOR ALL USING (shop_id = current_user_shop_id());

CREATE POLICY tenant_isolation_orders ON orders
  FOR ALL USING (shop_id = current_user_shop_id());

CREATE POLICY tenant_isolation_customers ON customers
  FOR ALL USING (shop_id = current_user_shop_id());

-- Append-only enforcement on audit_logs: allow SELECT and INSERT only, no UPDATE or DELETE
CREATE POLICY audit_select ON audit_logs
  FOR SELECT USING (shop_id = current_user_shop_id());

CREATE POLICY audit_insert ON audit_logs
  FOR INSERT WITH CHECK (shop_id = current_user_shop_id());

-- Transactional Order Creation Function (Atomic stock deduction + order + ledger)
CREATE OR REPLACE FUNCTION create_confirmed_order_tx(
  p_shop_id UUID,
  p_customer_id UUID,
  p_variant_id UUID,
  p_qty INTEGER,
  p_channel TEXT,
  p_payment_method TEXT,
  p_delivery_charge NUMERIC,
  p_idempotency_key TEXT
) RETURNS UUID AS $$
DECLARE
  v_order_id UUID;
  v_price NUMERIC;
  v_cost NUMERIC;
  v_stock INTEGER;
  v_subtotal NUMERIC;
  v_total NUMERIC;
BEGIN
  -- Idempotency check
  SELECT id INTO v_order_id FROM orders WHERE idempotency_key = p_idempotency_key;
  IF v_order_id IS NOT NULL THEN
    RETURN v_order_id;
  END IF;

  -- Lock variant row
  SELECT pv.stock_qty, p.sell_price, p.cost_price
  INTO v_stock, v_price, v_cost
  FROM product_variants pv
  JOIN products p ON p.id = pv.product_id
  WHERE pv.id = p_variant_id AND pv.shop_id = p_shop_id
  FOR UPDATE;

  IF v_stock IS NULL THEN
    RAISE EXCEPTION 'Product variant not found';
  END IF;
  IF v_stock < p_qty THEN
    RAISE EXCEPTION 'Insufficient stock: available %, requested %', v_stock, p_qty;
  END IF;

  v_subtotal := v_price * p_qty;
  v_total := v_subtotal + p_delivery_charge;

  INSERT INTO orders (
    shop_id, customer_id, channel, status, payment_method, payment_status,
    subtotal, delivery_charge, total, cogs, idempotency_key, confirmed_at
  ) VALUES (
    p_shop_id, p_customer_id, p_channel, 'confirmed', p_payment_method,
    CASE WHEN p_payment_method = 'cod' THEN 'cod_pending' ELSE 'unpaid' END,
    v_subtotal, p_delivery_charge, v_total, v_cost * p_qty, p_idempotency_key, NOW()
  ) RETURNING id INTO v_order_id;

  INSERT INTO order_items (shop_id, order_id, variant_id, qty, unit_price, unit_cost)
  VALUES (p_shop_id, v_order_id, p_variant_id, p_qty, v_price, v_cost);

  UPDATE product_variants SET stock_qty = stock_qty - p_qty WHERE id = p_variant_id;

  INSERT INTO inventory_transactions (shop_id, variant_id, order_id, delta, reason)
  VALUES (p_shop_id, p_variant_id, v_order_id, -p_qty, 'Order confirmed');

  INSERT INTO payments_ledger (shop_id, order_id, type, amount, reference)
  VALUES (p_shop_id, v_order_id, 'expected', v_total, 'Confirmed order');

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
