# MERIDIAN — AUTOMATIC SEO

## What it does
When you turn "Auto-SEO" on for a business and pick a cadence, a scheduled
job generates ONE new SEO landing page (a fresh angle each time — a
different service, location, or buyer segment) and drops it into a review
queue. You Keep or Dismiss each one and can download it as a publish-ready
HTML page.

## What it deliberately does NOT do
- It does NOT publish anything anywhere. Every page is human-reviewed.
  (Auto-publishing needs a CMS integration per platform — separate problem.)
- It does NOT create rankings or traffic. SEO results take weeks-to-months
  and Google decides. This builds the *library of assets* that earns traffic
  once the pages are live and indexed. No tool can honestly automate ranking.
- It is not autonomous spend or autonomous posting. Human stays in the loop.

## Database
Already applied & verified in the `meridian` Supabase project:
`seo_schedules` and `seo_queue` (RLS on, owner-scoped). No SQL for you to run.

## Setup (after the app is deployed)
Two new SERVER-ONLY env vars in Vercel (then redeploy):

1. `SUPABASE_SERVICE_ROLE_KEY`
   - From `meridian` Supabase project → Project Settings → API → service_role.
   - ⚠ This bypasses Row-Level Security. SERVER ONLY. Never NEXT_PUBLIC_.
     It is used by exactly one file — the scheduled cron route — because a
     scheduler has no logged-in user. Treat it like a password.
2. `CRON_SECRET`
   - Any long random string. Vercel Cron automatically sends it so the
     `/api/cron/seo` endpoint cannot be triggered by anyone else.

`vercel.json` already declares the daily cron. The route itself checks each
business's cadence and only generates when due, so a daily trigger works on
any Vercel plan (Hobby allows daily crons).

## Cost reality
Every scheduled generation uses Anthropic API credit, automatically, without
you clicking. More businesses + shorter cadence = more spend, unattended.
Start with a weekly cadence and a small number of businesses, watch the
Anthropic usage, then decide. Set a spend cap in the Anthropic console.

## Honest status
Code is done and the database is live. It cannot run until the app is
deployed and the two env vars above are set. And the same truth as always:
this generates SEO assets faster — it does not prove anyone wants them.
Validate by putting one real page live for a real business and watching
Google for a few weeks before relying on automated volume.
