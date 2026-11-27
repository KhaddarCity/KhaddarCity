-- ════════════════════════════════════════════════════════════════
-- KhaddarCity: Supabase setup
-- Run this ONCE: Supabase → SQL Editor → New query → paste → Run.
-- Then change the email at the bottom to your own and run that line.
-- ════════════════════════════════════════════════════════════════

-- Tables (each row keeps its details as JSON so new fields never need a migration)
create table if not exists public.categories (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
create table if not exists public.products (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);
create table if not exists public.orders (
  key text primary key,
  data jsonb not null,
  created_at timestamptz default now()
);
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text not null,
  created_at timestamptz default now()
);
create table if not exists public.admins (
  email text primary key
);

-- Who is an admin? Anyone logged in whose email is in the admins table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Row level security: the rules for who can read/change what
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.settings    enable row level security;
alter table public.orders      enable row level security;
alter table public.subscribers enable row level security;
alter table public.admins      enable row level security;

-- Everyone can see the shop; only admins can change it
drop policy if exists "shop read categories" on public.categories;
create policy "shop read categories" on public.categories for select using (true);
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "shop read products" on public.products;
create policy "shop read products" on public.products for select using (true);
drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "shop read settings" on public.settings;
create policy "shop read settings" on public.settings for select using (true);
drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Customers can place orders and sign up for the newsletter, but cannot read them
drop policy if exists "customers place orders" on public.orders;
create policy "customers place orders" on public.orders for insert with check (true);
drop policy if exists "admin manage orders" on public.orders;
create policy "admin manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers subscribe" on public.subscribers;
create policy "customers subscribe" on public.subscribers for insert with check (true);
drop policy if exists "admin manage subscribers" on public.subscribers;
create policy "admin manage subscribers" on public.subscribers for all using (public.is_admin()) with check (public.is_admin());

-- (admins table: no policies, so nobody can read or change it from the website)

-- Photo storage: a public "images" bucket that only admins can upload to
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = true;

drop policy if exists "anyone can view images" on storage.objects;
create policy "anyone can view images" on storage.objects for select using (bucket_id = 'images');
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin change images" on storage.objects;
create policy "admin change images" on storage.objects for update using (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects for delete using (bucket_id = 'images' and public.is_admin());

-- Table permissions (newer Supabase projects don't add these by themselves)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.settings to anon, authenticated;
grant insert on public.orders, public.subscribers to anon, authenticated;
grant select, insert, update, delete on public.categories, public.products, public.settings, public.orders, public.subscribers to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ════════════════════════════════════════════════════════════════
-- LAST STEP: put the email you will log in with here, then run it.
-- ════════════════════════════════════════════════════════════════
insert into public.admins (email) values ('YOUR-EMAIL@example.com') on conflict do nothing;
