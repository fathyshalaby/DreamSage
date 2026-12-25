-- Signups and daily visit counts for the landing pages. Safe to run more than once.
create table if not exists signups (
  email text not null check (length(email) between 5 and 254),
  page text not null check (page in ('sharp', 'dreams')),
  answer text check (answer in ('sleep', 'dreams', 'both')),
  source text, medium text, campaign text, content text,
  created_at timestamptz not null default now(),
  primary key (email, page)
);
-- Counts only. No row here belongs to a person.
create table if not exists visits (
  day date not null default current_date, page text not null check (page in ('sharp', 'dreams')), source text not null default '',
  seen integer not null default 0, primary key (day, page, source)
);
-- How many dreams the AI read per day, for the daily limit. Counts only.
create table if not exists reads (day date primary key default current_date, n integer not null default 0);
