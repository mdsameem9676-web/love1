-- Supabase Migration for the Hidden Boyfriend Admin Dashboard & Jealous Boyfriend Zone Game
-- Leaves public.love_memories completely untouched.

create extension if not exists pgcrypto;

-- 1. Uploaded Boy Pictures
create table if not exists public.love_game_boys (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  name text not null,
  caption text,
  description text not null default '',
  image_url text not null,
  blob_pathname text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_love_game_boys_sort
  on public.love_game_boys (sort_order asc, created_at asc);

-- 2. Teasing Questions
create table if not exists public.love_game_questions (
  id uuid primary key default gen_random_uuid(),
  boy_id uuid references public.love_game_boys(id) on delete cascade,
  sort_order integer not null default 0,
  question_text text not null,
  is_enabled boolean not null default true,
  is_required boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_love_game_questions_sort
  on public.love_game_questions (sort_order asc, created_at asc);
create index if not exists idx_love_game_questions_boy
  on public.love_game_questions (boy_id);

-- 3. Answer Options & Custom Boyfriend Reactions (A, B, C, D)
create table if not exists public.love_game_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.love_game_questions(id) on delete cascade,
  option_label text not null check (option_label in ('A', 'B', 'C', 'D')),
  option_text text not null,
  reaction_text text not null,
  expression text not null default 'dramatic',
  jealousy_delta integer not null default 0,
  sort_order integer not null default 0
);

create index if not exists idx_love_game_options_question
  on public.love_game_options (question_id, sort_order asc);

-- 4. Editable Game & Secret Final Question Settings
create table if not exists public.love_game_settings (
  id text primary key default 'default',
  is_game_enabled boolean not null default true,
  intro_heading text not null,
  intro_subtitle text not null,
  intro_speech text not null,
  starting_jealousy integer not null default 15,
  make_happy_message text not null,
  random_reactions jsonb not null default '[]'::jsonb,
  secret_teaser text not null,
  secret_question text not null,
  secret_options jsonb not null default '[]'::jsonb,
  final_heading text not null,
  final_subtitle text not null,
  final_paragraphs jsonb not null default '[]'::jsonb,
  final_closing_line text not null,
  final_hug_button text not null,
  final_hug_reply text not null,
  final_footer text not null,
  updated_at timestamptz not null default now()
);

-- 5. Consented Girlfriend Game Sessions
create table if not exists public.love_game_sessions (
  id uuid primary key default gen_random_uuid(),
  consent_given boolean not null default false,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  is_completed boolean not null default false,
  final_jealousy_level integer not null default 15,
  final_secret_option_label text,
  final_secret_option_text text,
  final_secret_reaction text
);

create index if not exists idx_love_game_sessions_started
  on public.love_game_sessions (started_at desc);

-- 6. Submitted Answers per Session
create table if not exists public.love_game_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.love_game_sessions(id) on delete cascade,
  boy_id uuid references public.love_game_boys(id) on delete set null,
  question_id uuid references public.love_game_questions(id) on delete set null,
  boy_name text not null,
  boy_image_url text not null,
  question_text text not null,
  available_options jsonb not null default '[]'::jsonb,
  selected_label text not null,
  selected_text text not null,
  reaction_displayed text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_love_game_responses_session
  on public.love_game_responses (session_id, submitted_at asc);

-- Enable Row Level Security on all tables (server APIs use SUPABASE_SERVICE_ROLE_KEY)
alter table public.love_game_boys enable row level security;
alter table public.love_game_questions enable row level security;
alter table public.love_game_options enable row level security;
alter table public.love_game_settings enable row level security;
alter table public.love_game_sessions enable row level security;
alter table public.love_game_responses enable row level security;

-- Ensure backend service_role has explicit privileges across all game tables
grant usage on schema public to service_role;
grant all on table
  public.love_game_boys,
  public.love_game_questions,
  public.love_game_options,
  public.love_game_settings,
  public.love_game_sessions,
  public.love_game_responses
  to service_role;
grant usage, select on all sequences in schema public to service_role;
