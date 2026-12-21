-- ============================================================
-- Vyapro — Shared Crowdsourced Barcode Library (global_barcodes)
-- Paste into Supabase Dashboard -> SQL Editor -> New query -> Run
-- Indexed on barcode (primary key) for ~2ms lookup across lakhs of items!
-- ============================================================

create table if not exists public.global_barcodes (
  barcode text primary key,
  name text not null,
  brand text not null default '',
  hsn_code text not null default '2106',
  gst_rate_percent integer not null default 5,
  price_paise bigint not null default 0,
  sale_unit text not null default 'pkt',
  created_at timestamptz not null default now()
);

alter table public.global_barcodes
  add column if not exists price_paise bigint not null default 0;

alter table public.global_barcodes enable row level security;

drop policy if exists "global_barcodes_read_all" on public.global_barcodes;
create policy "global_barcodes_read_all" on public.global_barcodes
  for select to anon, authenticated
  using (true);

drop policy if exists "global_barcodes_insert_new" on public.global_barcodes;
create policy "global_barcodes_insert_new" on public.global_barcodes
  for insert to anon, authenticated
  with check (length(trim(barcode)) >= 4 and length(trim(name)) >= 2);

grant select, insert on public.global_barcodes to anon, authenticated, service_role;
