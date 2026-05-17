-- Meridian — Phase 1 schema
-- Run in Supabase SQL editor (or apply via the Supabase connector).
-- Creates businesses + assets, with Row-Level Security so each user
-- only ever sees their own data.

create extension if not exists "pgcrypto";

create table if not exists public.businesses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null,
  url         text,
  industry    text,
  offering    text,
  audience    text,
  goal        text,
  voice       text,
  brand_json  jsonb,                       -- structured profile learned from the website
  created_at  timestamptz not null default now()
);

create table if not exists public.assets (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  section     text not null,               -- strategy | calendar | social | email | ads
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (business_id, section)
);

create index if not exists businesses_user_idx on public.businesses(user_id);
create index if not exists assets_business_idx on public.assets(business_id);

-- Row-Level Security ------------------------------------------------------
alter table public.businesses enable row level security;
alter table public.assets     enable row level security;

drop policy if exists "own businesses" on public.businesses;
create policy "own businesses" on public.businesses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- assets are reachable only through a business the user owns
drop policy if exists "own assets" on public.assets;
create policy "own assets" on public.assets
  for all using (
    exists (select 1 from public.businesses b
            where b.id = assets.business_id and b.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.businesses b
            where b.id = assets.business_id and b.user_id = auth.uid())
  );
