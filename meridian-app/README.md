# Meridian — Phase 1 (hosted app)

The reliable, always-on version of the marketing studio. The AI runs **server-side**,
so there is no sandbox network wall and no per-call output limit — the truncation /
"Load failed" failures from the in-chat prototype are gone. It also **learns from a
business's website**: paste a URL, the server fetches and reads it, and every plan is
grounded in the real site.

Stack: Next.js 14 (App Router) · Supabase (Postgres + Auth, with RLS) · Anthropic API.

---

## What you need (one-time)

1. **Node 18+** installed.
2. A **Supabase project** (free tier is fine) — you have Supabase connected, so the
   schema can be applied for you; otherwise run `supabase/schema.sql` in the Supabase
   SQL editor.
3. An **Anthropic API key** from https://console.anthropic.com (you supply this in an
   env var — it is never hardcoded and never leaves your server).
4. A **Vercel** account for hosting (free tier is fine).

## Setup

```bash
cd meridian-app
npm install
cp .env.example .env.local      # then fill in the values
npm run dev                      # http://localhost:3000
```

`.env.local` values:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase → Project Settings → API
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — same page
- `ANTHROPIC_API_KEY` — your Anthropic key (server-only, not `NEXT_PUBLIC_`)
- `ANTHROPIC_MODEL` — optional; defaults to a current Sonnet. Set to whatever the
  current model string is per https://docs.claude.com if you want to pin it.

## Database

Either let the Supabase connector apply `supabase/schema.sql`, or open the Supabase
SQL editor and run that file. It creates `businesses` and `assets` tables and
Row-Level Security so each signed-in user only ever sees their own data.

## Auth

Email magic-link via Supabase Auth — no passwords to manage. In Supabase →
Authentication → URL Configuration, add your local and production URLs to the
redirect allow-list.

## Deploy

```bash
# push this folder to a Git repo, then in Vercel:
# 1. Import the repo
# 2. Add the same env vars from .env.local to the Vercel project
# 3. Deploy
```

That's it — a permanent, multi-business, reliable studio with website-grounded plans.

---

## How it maps to the bigger plan

This is **Phase 1** only: reliable generation + ingestion + persistence + auth.
It deliberately does **not** auto-publish or auto-spend. Those are Phases 2–4 and
sit on top of this foundation (execution integrations → performance loop → the
autonomous decision agent + approval queue). Each phase is independently useful;
this one already fully replaces the in-chat prototype.

What I (Claude) can and can't do: I wrote all of this code. I can't deploy it,
hold your keys, or run the server — you (or a developer) do the deploy steps above.
