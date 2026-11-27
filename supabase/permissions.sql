-- KhaddarCity: table permissions (newer Supabase projects need these).
-- Run once in SQL Editor after setup.sql. Safe to run again.
-- The security rules in setup.sql still decide which rows each person can touch.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.settings to anon, authenticated;
grant insert on public.orders, public.subscribers to anon, authenticated;
grant select, insert, update, delete on public.categories, public.products, public.settings, public.orders, public.subscribers to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
