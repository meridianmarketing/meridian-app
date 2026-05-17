# Meridian — Deploy Checklist (every step, in order)

Database is already applied to the `haul-it` Supabase project. You do NOT
need to run any SQL. Steps below are purely mechanical.

## A. Run it locally

1. Unzip this project. Open a terminal in the `meridian-app` folder.
2. `npm install`
3. `cp .env.example .env.local`
4. Fill `.env.local` with these 4 values:
   - `NEXT_PUBLIC_SUPABASE_URL`
       Supabase → project `haul-it` → Project Settings → Data API → Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
       Same page → API Keys → `anon` / `public` key
       (use the ANON key — NOT the service_role key)
   - `ANTHROPIC_API_KEY`
       https://console.anthropic.com → API Keys → Create Key
   - `ANTHROPIC_MODEL`
       leave the default unless you want to pin a specific model
5. In Supabase → `haul-it` → Authentication → URL Configuration →
   Redirect URLs, add:  `http://localhost:3000/auth/callback`
6. `npm run dev`  → open http://localhost:3000
7. Sign in with your email, click the link it sends, you're in.

## B. Put it online (Vercel)

8. Push the `meridian-app` folder to a new GitHub repo.
9. vercel.com → Add New → Project → import that repo.
10. In the Vercel project → Settings → Environment Variables, add the same
    4 variables from step 4.
11. Deploy. Copy the production URL Vercel gives you.
12. Back in Supabase → Authentication → URL Configuration → Redirect URLs,
    also add:  `https://YOUR-VERCEL-URL/auth/callback`
13. Done. Visit the production URL, sign in, add a business by URL.

## Notes / gotchas

- Use the **anon** key, never the service_role key, in this app. Row-Level
  Security (already enabled) is what keeps Meridian and Haul It data separate.
- If sign-in links don't work, it's almost always step 5 or 12 — the redirect
  URL must match exactly, including `/auth/callback`.
- Anthropic key is read only on the server. It is never sent to the browser.
