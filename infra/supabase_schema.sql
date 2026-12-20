-- ============================================================
-- Vyapro — Multi-Retail Supabase Database Schema
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Registered Shops (controlled by App Owner approval toggle)
create table if not exists public.shops (
  id text primary key,
  shop_name text not null,
  owner_name text not null,
  phone text not null,
  email text default '',
  address text default '',
  industry text not null default 'kirana',
  gstin text default '',
  gst_scheme text not null default 'regular',
  upi_vpa text default '',
  monthly_fee_rupees integer not null default 400,
  approved boolean not null default false,
  payment_note text default 'Pending offline payment',
  owner_pin text default '',
  cashier_pin text default '',
  customization jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Products Catalog (per shop)
create table if not exists public.products (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  name text not null,
  name_local text default '',
  category_id text not null default 'staples',
  barcode text default '',
  hsn_code text default '',
  gst_rate_percent integer not null default 0,
  mrp_paise bigint not null default 0,
  sale_price_paise bigint not null default 0,
  cost_price_paise bigint not null default 0,
  is_loose boolean not null default false,
  base_unit text not null default 'pcs',
  sale_unit text not null default 'pcs',
  stock_base_unit bigint not null default 0,
  reorder_level_base_unit bigint not null default 5,
  batch_no text,
  expiry_date text,
  emoji text default '📦',
  bg_color text default '#F4F4F6',
  created_at timestamptz not null default now()
);

-- 3. Customers & Udhaar 2.0
create table if not exists public.customers (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  name text not null,
  phone text not null,
  address text default '',
  credit_limit_paise bigint not null default 300000,
  khata_balance_paise bigint not null default 0,
  purchases_count integer not null default 0,
  loyalty_points integer not null default 0,
  reliability text default 'new',
  due_date_label text default 'Not set',
  created_at timestamptz not null default now()
);

-- 4. Invoices (append-only finalized bills)
create table if not exists public.invoices (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  invoice_no text not null,
  seq integer not null,
  customer_id text,
  customer_name text not null,
  customer_phone text default '',
  cashier_name text default 'Cashier Desk',
  gst_scheme text not null default 'regular',
  items jsonb not null default '[]'::jsonb,
  subtotal_paise bigint not null default 0,
  discount_paise bigint not null default 0,
  taxable_paise bigint not null default 0,
  cgst_paise bigint not null default 0,
  sgst_paise bigint not null default 0,
  round_off_paise bigint not null default 0,
  grand_total_paise bigint not null default 0,
  received_paise bigint not null default 0,
  balance_paise bigint not null default 0,
  payments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Khata Ledger Entries (append-only)
create table if not exists public.khata_entries (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  customer_id text not null,
  type text not null, -- credit_sale | payment | adjustment
  amount_paise bigint not null,
  mode text not null default 'cash',
  note text default '',
  invoice_no text,
  created_at timestamptz not null default now()
);

-- 6. Shop Owner Coupon Codes
create table if not exists public.shop_coupons (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  code text not null,
  label text default '',
  percent_off integer not null default 0,
  flat_paise bigint not null default 0,
  active boolean not null default true,
  used_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Anti-Leakage Audit Logs
create table if not exists public.audit_logs (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  actor text not null,
  action text not null,
  summary text not null,
  severity text not null default 'info',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (open for MVP testing; tighten with Supabase Auth before wide launch)
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.invoices enable row level security;
alter table public.khata_entries enable row level security;
alter table public.shop_coupons enable row level security;
alter table public.audit_logs enable row level security;

create policy "mvp_all_shops" on public.shops for all using (true) with check (true);
create policy "mvp_all_products" on public.products for all using (true) with check (true);
create policy "mvp_all_customers" on public.customers for all using (true) with check (true);
create policy "mvp_all_invoices" on public.invoices for all using (true) with check (true);
create policy "mvp_all_khata" on public.khata_entries for all using (true) with check (true);
create policy "mvp_all_coupons" on public.shop_coupons for all using (true) with check (true);
create policy "mvp_all_audit" on public.audit_logs for all using (true) with check (true);

-- Grant table access for Supabase publishable/anon key (required on new Supabase projects)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
