-- ============================================================
-- Vyapro — Supabase Storage Bucket & Production Security Notes
-- Run in Mumbai Supabase SQL Editor to enable shop logo & bill photo uploads
-- ============================================================

-- 1. Create public bucket for shop logos & supplier bill photos
insert into storage.buckets (id, name, public)
values ('vyapro-uploads', 'vyapro-uploads', true)
on conflict (id) do nothing;

-- 2. Allow uploads & reads inside vyapro-uploads (tighten with auth.uid() before wide launch)
create policy "vyapro_uploads_select"
  on storage.objects for select
  using (bucket_id = 'vyapro-uploads');

create policy "vyapro_uploads_insert"
  on storage.objects for insert
  with check (bucket_id = 'vyapro-uploads');
