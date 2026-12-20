-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.copies (
  palette text primary key,
  n bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.copies enable row level security;
drop policy if exists "anyone can read counts" on public.copies;
create policy "anyone can read counts" on public.copies for select using (true);

-- Visitors can only add 1 to a count, never edit or delete rows directly
create or replace function public.bump_copy(p text)
returns void language sql security definer set search_path = public as $$
  insert into copies (palette, n) values (left(p, 80), 1)
  on conflict (palette) do update set n = copies.n + 1, updated_at = now();
$$;
grant execute on function public.bump_copy(text) to anon;
