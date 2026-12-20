-- ============================================================
-- Vyapro — Dukaan Circle (Premium In-App Shopkeeper Community)
-- Strict Subscription + Registration + Admin Approval RLS
-- ============================================================

-- 1. Extend shops with subscription & community gating fields
alter table public.shops
  add column if not exists subscription_status text not null default 'free'
    check (subscription_status in ('free', 'active', 'expired', 'pending', 'failed', 'cancelled')),
  add column if not exists subscription_expires_at timestamptz,
  add column if not exists community_enabled boolean not null default false,
  add column if not exists community_suspended boolean not null default false;

-- 2. Industry-specific Community Groups
create table if not exists public.community_groups (
  id text primary key,
  name text not null,
  description text not null default '',
  industry text not null check (industry in ('kirana', 'medical', 'garments', 'electronics', 'general')),
  is_private boolean not null default false,
  is_announcement_only boolean not null default false,
  created_by text not null default 'App Admin',
  created_at timestamptz not null default now()
);
alter table public.community_groups enable row level security;

-- 3. Group Memberships & Roles (member | moderator | admin)
create table if not exists public.community_members (
  id text primary key,
  group_id text not null references public.community_groups(id) on delete cascade,
  shop_id text not null references public.shops(id) on delete cascade,
  member_name text not null,
  role text not null default 'member' check (role in ('member', 'moderator', 'admin')),
  suspended boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (group_id, shop_id)
);
alter table public.community_members enable row level security;

-- 4. In-App Messages (text, image, document, poll, dm)
create table if not exists public.community_messages (
  id text primary key,
  group_id text not null references public.community_groups(id) on delete cascade,
  sender_shop_id text not null references public.shops(id) on delete cascade,
  sender_name text not null,
  msg_type text not null default 'text' check (msg_type in ('text', 'image', 'document', 'poll', 'dm')),
  body text not null default '',
  media_name text,
  reply_to_id text,
  reactions jsonb not null default '{}'::jsonb,
  poll_options jsonb,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.community_messages enable row level security;

-- 5. Community Access Audit Log
create table if not exists public.community_access_audit (
  id text primary key,
  shop_id text not null,
  actor text not null,
  action text not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);
alter table public.community_access_audit enable row level security;

-- 6. Server-side Subscription + Admin Gate Function
create or replace function public.has_community_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.shops s on s.id = p.shop_id
    where p.user_id = auth.uid()
      and p.active = true
      and s.approved = true
      and s.subscription_status = 'active'
      and (s.subscription_expires_at is null or s.subscription_expires_at > now())
      and s.community_enabled = true
      and s.community_suspended = false
  );
$$;

create or replace function public.current_shop_industry()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select s.industry
  from public.profiles p
  join public.shops s on s.id = p.shop_id
  where p.user_id = auth.uid() and p.active = true
  limit 1;
$$;

-- 7. Strict RLS Policies (NO unauthorized user can read group names, messages, or members!)
create policy "community_groups_select" on public.community_groups
  for select to authenticated
  using (
    public.is_app_admin()
    or (
      public.has_community_access()
      and industry = public.current_shop_industry()
      and (
        is_private = false
        or exists (
          select 1 from public.community_members m
          where m.group_id = community_groups.id
            and m.shop_id = public.current_shop_id()
            and m.suspended = false
        )
      )
    )
  );

create policy "community_groups_admin_all" on public.community_groups
  for all to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

create policy "community_members_select" on public.community_members
  for select to authenticated
  using (
    public.is_app_admin()
    or (
      public.has_community_access()
      and exists (
        select 1 from public.community_groups g
        where g.id = community_members.group_id
          and g.industry = public.current_shop_industry()
      )
    )
  );

create policy "community_messages_select" on public.community_messages
  for select to authenticated
  using (
    public.is_app_admin()
    or (
      public.has_community_access()
      and exists (
        select 1 from public.community_groups g
        where g.id = community_messages.group_id
          and g.industry = public.current_shop_industry()
      )
    )
  );

create policy "community_messages_insert" on public.community_messages
  for insert to authenticated
  with check (
    public.is_app_admin()
    or (
      public.has_community_access()
      and sender_shop_id = public.current_shop_id()
      and exists (
        select 1 from public.community_groups g
        where g.id = community_messages.group_id
          and g.industry = public.current_shop_industry()
          and g.is_announcement_only = false
      )
    )
  );

create policy "community_audit_admin_select" on public.community_access_audit
  for select to authenticated
  using (public.is_app_admin());
