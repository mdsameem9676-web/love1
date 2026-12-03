-- Separate SQL migration for the Jealous Boyfriend Zone picture challenge game.
-- Does NOT modify or touch public.love_memories.

create table if not exists public.jealousy_boys (
  id text primary key,
  sort_order integer not null default 0,
  name text not null,
  caption text,
  description text not null,
  image_url text not null,
  blob_pathname text,
  question text not null,
  options jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.jealousy_boys enable row level security;
