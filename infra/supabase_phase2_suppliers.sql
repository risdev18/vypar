-- ============================================================
-- Vyapro Phase 2: Purchase & Supplier Management Schema + RLS
-- Run in Supabase -> SQL Editor -> New query
-- ============================================================

-- 1. Suppliers
create table if not exists public.suppliers (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  name text not null,
  phone text not null,
  business_name text default '',
  address text default '',
  balance_paise bigint not null default 0,
  total_purchases_paise bigint not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Purchases (append-only, idempotency_key prevents duplicate stock updates)
create table if not exists public.purchases (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  supplier_id text not null references public.suppliers(id) on delete cascade,
  supplier_name text not null,
  purchase_no text not null,
  items jsonb not null default '[]'::jsonb,
  total_paise bigint not null default 0,
  paid_paise bigint not null default 0,
  balance_paise bigint not null default 0,
  payment_mode text not null default 'credit',
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

-- 3. Supplier Khata Ledger (append-only)
create table if not exists public.supplier_ledger (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  supplier_id text not null references public.suppliers(id) on delete cascade,
  type text not null, -- purchase | payment
  amount_paise bigint not null,
  mode text not null default 'cash',
  note text default '',
  purchase_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_suppliers_shop on public.suppliers(shop_id);
create index if not exists idx_purchases_shop on public.purchases(shop_id, created_at desc);
create index if not exists idx_supplier_ledger_supplier on public.supplier_ledger(supplier_id, created_at desc);

alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.supplier_ledger enable row level security;

drop policy if exists "suppliers_shop_rw" on public.suppliers;
create policy "suppliers_shop_rw" on public.suppliers
  for all to authenticated
  using (shop_id = public.current_shop_id())
  with check (shop_id = public.current_shop_id());

drop policy if exists "purchases_shop_rw" on public.purchases;
create policy "purchases_shop_rw" on public.purchases
  for all to authenticated
  using (shop_id = public.current_shop_id())
  with check (shop_id = public.current_shop_id());

drop policy if exists "supplier_ledger_shop_rw" on public.supplier_ledger;
create policy "supplier_ledger_shop_rw" on public.supplier_ledger
  for all to authenticated
  using (shop_id = public.current_shop_id())
  with check (shop_id = public.current_shop_id());
