-- Vyapro Phase 3 Production Migration
-- Run this in Supabase SQL Editor AFTER supabase_schema.sql, supabase_rls_hardened.sql, and supabase_phase2_suppliers.sql.
-- Adds batch/expiry tracking, stock movement audit trail, purchase cancellation & invoice fields, and shop-scoped RLS.

-- 1. Purchases table extensions (invoice no, purchase date, status for safe cancellation)
alter table if exists public.purchases
  add column if not exists supplier_invoice_no text,
  add column if not exists purchase_date text,
  add column if not exists status text not null default 'active';

-- 2. Inventory Batches (FEFO & Expiry tracking)
create table if not exists public.inventory_batches (
  id text primary key,
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id text not null,
  batch_no text,
  expiry_date text,
  cost_price_paise bigint not null default 0,
  qty_base numeric not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_inventory_batches_shop_product
  on public.inventory_batches(shop_id, product_id, expiry_date);

alter table public.inventory_batches enable row level security;

drop policy if exists "inventory_batches_shop_isolation" on public.inventory_batches;
create policy "inventory_batches_shop_isolation"
  on public.inventory_batches
  for all
  to authenticated
  using (shop_id = public.current_shop_id())
  with check (shop_id = public.current_shop_id());

-- 3. Stock Movements (Traceable audit trail: sale, purchase, damaged, expired, adjustment, reversal)
create table if not exists public.stock_movements (
  id text primary key,
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  type text not null check (type in ('sale', 'purchase', 'damaged', 'expired', 'adjustment', 'reversal')),
  qty_delta_base numeric not null,
  note text not null default '',
  ref_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_movements_shop_created
  on public.stock_movements(shop_id, created_at desc);

alter table public.stock_movements enable row level security;

drop policy if exists "stock_movements_shop_isolation" on public.stock_movements;
create policy "stock_movements_shop_isolation"
  on public.stock_movements
  for all
  to authenticated
  using (shop_id = public.current_shop_id())
  with check (shop_id = public.current_shop_id());

-- 4. Duplicate bill / purchase idempotency guard
create unique index if not exists idx_purchases_shop_idempotency
  on public.purchases(shop_id, idempotency_key);
