-- ============================================================
-- Vyapro (KiranaOS) — HARDENED PRODUCTION RLS MIGRATION
-- Test this on a COPY Supabase project FIRST before applying to production!
--
-- Prerequisites:
-- 1. Disable public email/phone signups in Supabase Auth Settings.
-- 2. Create your App Admin user in Authentication -> Users.
-- 3. Insert your App Admin UUID into public.admin_users (see bottom of file).
-- ============================================================

-- 1. Server-side Admin Users table (NEVER editable by clients!)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

-- 2. Server-side Shop Membership Profiles (role & shop_id live ONLY here, never user_metadata!)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  shop_id text not null references public.shops(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'cashier')),
  full_name text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- 3. Helper functions (security definer, immutable search_path)
create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

create or replace function public.current_shop_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select shop_id from public.profiles
  where user_id = auth.uid() and active = true
  limit 1;
$$;

create or replace function public.current_shop_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles
  where user_id = auth.uid() and active = true
  limit 1;
$$;

-- 4. REVOKE ALL broad anonymous access
revoke all on table public.shops from anon;
revoke all on table public.products from anon;
revoke all on table public.customers from anon;
revoke all on table public.invoices from anon;
revoke all on table public.khata_entries from anon;
revoke all on table public.shop_coupons from anon;
revoke all on table public.audit_logs from anon;
revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.profiles from anon;

-- Allow authenticated users only explicit operations controlled by RLS
grant select on public.admin_users to authenticated;
grant select on public.profiles to authenticated;
grant select, update on public.shops to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update on public.customers to authenticated;
grant select on public.invoices to authenticated;       -- Writes ONLY via finalize-invoice Edge Function!
grant select on public.khata_entries to authenticated;  -- Writes ONLY via finalize-invoice / payment Edge Function!
grant select, insert, update, delete on public.shop_coupons to authenticated;
grant select on public.audit_logs to authenticated;     -- Append-only via Edge Functions!

-- Allow ONLY public registration of a PENDING shop (approved must be false)
grant insert (id, shop_name, owner_name, phone, email, address, industry, monthly_fee_rupees, approved, payment_note)
  on public.shops to anon;

-- 5. DROP ALL permissive MVP policies
drop policy if exists "mvp_all_shops" on public.shops;
drop policy if exists "mvp_all_products" on public.products;
drop policy if exists "mvp_all_customers" on public.customers;
drop policy if exists "mvp_all_invoices" on public.invoices;
drop policy if exists "mvp_all_khata" on public.khata_entries;
drop policy if exists "mvp_all_coupons" on public.shop_coupons;
drop policy if exists "mvp_all_audit" on public.audit_logs;

-- 6. Strict RLS Policies
-- admin_users: user can only check their own admin status; NO client writes
create policy "admin_users_self_read" on public.admin_users
  for select to authenticated
  using (user_id = auth.uid() or public.is_app_admin());

-- profiles: user reads own profile; shop owner reads staff in own shop; admin reads all
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_app_admin()
    or (shop_id = public.current_shop_id() and public.current_shop_role() = 'owner')
  );

-- shops: admin sees/updates all; shop member sees ONLY own shop; anon can only register pending shop
create policy "shops_select" on public.shops
  for select to authenticated
  using (public.is_app_admin() or id = public.current_shop_id());

create policy "shops_admin_update" on public.shops
  for update to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

create policy "shops_owner_update_own" on public.shops
  for update to authenticated
  using (id = public.current_shop_id() and public.current_shop_role() = 'owner')
  with check (id = public.current_shop_id() and approved = (select approved from public.shops s where s.id = public.shops.id));

create policy "shops_public_pending_register" on public.shops
  for insert to anon
  with check (approved = false);

-- products: strictly scoped to own shop; only owner/manager can edit or delete
create policy "products_select_own_shop" on public.products
  for select to authenticated
  using (shop_id = public.current_shop_id() or public.is_app_admin());

create policy "products_write_owner_manager" on public.products
  for all to authenticated
  using (shop_id = public.current_shop_id() and public.current_shop_role() in ('owner', 'manager'))
  with check (shop_id = public.current_shop_id() and public.current_shop_role() in ('owner', 'manager'));

-- Safe view for Cashiers (hides purchase cost & profit!)
create or replace view public.products_cashier as
  select
    id, shop_id, name, name_local, category_id, barcode, hsn_code,
    gst_rate_percent, mrp_paise, sale_price_paise, is_loose,
    base_unit, sale_unit, stock_base_unit, reorder_level_base_unit,
    batch_no, expiry_date, emoji, bg_color
  from public.products
  where shop_id = public.current_shop_id();

grant select on public.products_cashier to authenticated;

-- customers: strictly own shop
create policy "customers_own_shop" on public.customers
  for all to authenticated
  using (shop_id = public.current_shop_id() or public.is_app_admin())
  with check (shop_id = public.current_shop_id());

-- invoices: strictly own shop, READ ONLY from browser (inserts go through finalize-invoice Edge Function!)
create policy "invoices_select_own_shop" on public.invoices
  for select to authenticated
  using (shop_id = public.current_shop_id() or public.is_app_admin());

-- khata_entries: strictly own shop, READ ONLY from browser (immutable ledger!)
create policy "khata_select_own_shop" on public.khata_entries
  for select to authenticated
  using (shop_id = public.current_shop_id() or public.is_app_admin());

-- shop_coupons: anyone in shop can read; ONLY owner can create/edit/delete
create policy "coupons_select_own_shop" on public.shop_coupons
  for select to authenticated
  using (shop_id = public.current_shop_id() or public.is_app_admin());

create policy "coupons_write_owner_only" on public.shop_coupons
  for all to authenticated
  using (shop_id = public.current_shop_id() and public.current_shop_role() = 'owner')
  with check (shop_id = public.current_shop_id() and public.current_shop_role() = 'owner');

-- audit_logs: ONLY shop owner or app admin can read; NO direct browser writes
create policy "audit_select_owner_admin" on public.audit_logs
  for select to authenticated
  using (
    public.is_app_admin()
    or (shop_id = public.current_shop_id() and public.current_shop_role() = 'owner')
  );

-- Step 7 (Run manually with your real admin UUID from Authentication -> Users):
-- insert into public.admin_users (user_id, email) values ('<YOUR-ADMIN-AUTH-UUID>', '<YOUR-ADMIN-EMAIL>');
