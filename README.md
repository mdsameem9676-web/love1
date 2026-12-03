# My Love Universe ❤️

A romantic, playful, interactive web universe crafted with React, TypeScript, Tailwind CSS, Motion for React, Vercel Serverless Functions, Vercel Blob, and Supabase.

## Two Separate Experiences

1. **Girlfriend Website (`/`)** — Unlocked with `LOVE_SECRET_PASSWORD` (`28-08-26`). Includes Home, Our Memories, Reasons I Love You, Jealous Boyfriend Zone (with response consent before saving answers), Secret Love Locker, and Final Love Letter.
2. **Hidden Boyfriend Admin Dashboard (`/admin`)** — Completely hidden from the girlfriend's navigation. Unlocked only with `OWNER_DASHBOARD_PASSWORD` (`10-11-06`). Allows managing uploaded boy pictures, creating/editing/reordering questions and reactions, editing game settings & the secret final question, and viewing/exporting her consented responses.

## Environment Variables

Copy `.env.example` to `.env.local` for local development and set all variables in **Vercel Project Settings -> Environment Variables**:

```env
# Girlfriend website password (DD-MM-YY)
LOVE_SECRET_PASSWORD=28-08-26

# Hidden Boyfriend Admin Dashboard password
OWNER_DASHBOARD_PASSWORD=10-11-06

# Long random HMAC secret for HttpOnly session cookies
AUTH_TOKEN_SECRET=replace_with_a_long_random_32_byte_hex_secret

# Public Vercel Blob Read/Write token for photos & videos (server-side only)
PUBLIC_BLOB_READ_WRITE_TOKEN=replace_with_public_vercel_blob_rw_token

# Supabase Project URL & Secret / Service Role key (server-side only)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=replace_with_supabase_service_role_key
```

Never prefix any of these variables with `VITE_`, and never commit `.env` or `.env.local`.

## Supabase Migrations

Run both SQL files in your Supabase **SQL Editor**:
1. [`supabase/schema.sql`](supabase/schema.sql) (`public.love_memories`)
2. [`supabase/admin_dashboard_migration.sql`](supabase/admin_dashboard_migration.sql) (`love_game_boys`, `love_game_questions`, `love_game_options`, `love_game_settings`, `love_game_sessions`, `love_game_responses`)

## Local Development & Build

```bash
npm install
npm run typecheck
npm run build
```

## GitHub & Vercel Deployment

```bash
git add .
git commit -m "Add Hidden Boyfriend Admin Dashboard"
git push
```

In Vercel, verify all environment variables above are set in **Project Settings -> Environment Variables**, then deploy or redeploy.
