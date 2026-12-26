-- Optional cloud sync for DreamSage. The app works fully without this.
-- Run in the Supabase SQL editor, then enable Anonymous sign-in under Authentication.

create table if not exists dreamsage_journals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table dreamsage_journals enable row level security;

drop policy if exists "Users manage their own journal" on dreamsage_journals;
create policy "Users manage their own journal"
  on dreamsage_journals
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
