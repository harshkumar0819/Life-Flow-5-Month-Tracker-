-- ============================================================
-- THE LEVEL UP JOURNAL — 2027
-- Supabase PostgreSQL Schema with Row Level Security (RLS)
--
-- How to use:
-- 1. Create a free project at https://supabase.com
-- 2. Open SQL Editor -> New Query
-- 3. Paste this entire file and click "Run"
-- ============================================================

create table if not exists public.journal_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security so users can ONLY access their own journal
alter table public.journal_state enable row level security;

drop policy if exists "Users can view their own journal" on public.journal_state;
create policy "Users can view their own journal"
  on public.journal_state
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own journal" on public.journal_state;
create policy "Users can insert their own journal"
  on public.journal_state
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own journal" on public.journal_state;
create policy "Users can update their own journal"
  on public.journal_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own journal" on public.journal_state;
create policy "Users can delete their own journal"
  on public.journal_state
  for delete
  using (auth.uid() = user_id);

-- Automatically refresh updated_at on updates
create or replace function public.handle_journal_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists on_journal_state_updated on public.journal_state;
create trigger on_journal_state_updated
  before update on public.journal_state
  for each row
  execute function public.handle_journal_updated_at();
