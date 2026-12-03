-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Stores memory metadata and Vercel Blob media URLs persistently across devices.

create table if not exists public.love_memories (
  id text primary key,
  category text not null,
  title text not null,
  date text not null,
  description text not null,
  media_type text not null check (media_type in ('image', 'video')),
  media_url text,
  blob_pathname text,
  sticker text not null default '💖',
  rotation double precision not null default 0,
  is_default boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security; server API routes access this table using
-- SUPABASE_SERVICE_ROLE_KEY strictly on the backend after password login.
alter table public.love_memories enable row level security;

-- Ensure backend service_role has explicit table privileges (anon remains blocked)
grant usage on schema public to service_role;
grant all on table public.love_memories to service_role;
