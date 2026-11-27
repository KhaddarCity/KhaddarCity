// ─────────────────────────────────────────────────────────────
// Supabase connection
// Your project's URL and publishable (public) key
// (Supabase → Project Settings → API). Both are safe to keep in
// the code: the database rules in supabase/setup.sql decide who
// can change what.
// To test without a database, set both to '' (everything then saves
// in this browser only).
// ─────────────────────────────────────────────────────────────
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qiynulrmlfzqulowxfil.supabase.co'
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_9WgMMy3SNwrksr-E18_rbg_gn27YbCw'
