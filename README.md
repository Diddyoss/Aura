# Aurum

Personal numerology, zodiac and tarot — obsidian & gold. Next.js 14 (App
Router) · TypeScript · Tailwind · Framer Motion · Zustand · Supabase ·
OpenRouter.

All divination math lives in `/lib` as pure, unit-tested functions (vitest).
The AI only writes prose over pre-computed data — it never calculates.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

The app degrades gracefully: with no keys it runs local-only (profile in
localStorage, computed fallback copy instead of AI prose).

### Supabase (optional, enables sync + AI caching)

1. Create a project; enable **Authentication → Providers → Anonymous**.
2. Run `supabase/migrations/001_init.sql` in the SQL editor.
3. Set `NEXT_PUBLIC_SUPABASE_URL` (the `https://<ref>.supabase.co` API URL,
   not the dashboard URL), `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `SUPABASE_SERVICE_ROLE_KEY`.

### OpenRouter (optional, enables AI prose)

Set `OPENROUTER_API_KEY`; override the model with `OPENROUTER_MODEL`
(default `google/gemini-3-flash-preview`, falls back to DeepSeek).
AI routes are rate-limited to 20 requests/user/day.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm test` | Engine unit tests (vitest) |
| `npm run generate-facts` | Regenerate `/discover` content bank via OpenRouter (run locally, commit the JSON) |
| `npx tsx scripts/generate-icons.ts` | Regenerate PWA icons (dependency-free PNG encoder) |

## Deploying to Vercel

Set the same env vars in Project Settings → Environment Variables (changes
need a redeploy), including `NEXT_PUBLIC_APP_URL=https://<your-app>.vercel.app`.
