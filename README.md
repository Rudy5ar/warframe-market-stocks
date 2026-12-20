# Tenno Desk

A Warframe.market PC companion for checking Syndicate augment prices, Baro ducat ratios, relic expected values, and live listings between missions.

**Live:** [warframe-market-stocks.vercel.app](https://warframe-market-stocks.vercel.app)

## What it does

- **Syndicates (home):** Pick your syndicates once (saved in your browser, with Left 3 and Right 3 presets) to see which augments sell for the most plat right now. Filters low-volume listings by default, shows 48h median and volume, lets you copy mod names for the Orbiter terminal, and checks the top 12 live against warframe.market.
- **Baro Ducats:** Prime parts sorted by ducats per plat from the live `/v1/tools/ducats` feed.
- **Relics:** Intact and Radiant expected platinum values using current part prices.
- **Deals:** Recent in-game listings compared against 48h medians, with rank-skewed mods and arcanes filtered out.
- **Mods & Watchlist:** Optional signed-in lists for tracking excess mods (list vs. dissolve for endo) and pinned items.

## Stack

Next.js 15 (App Router), Tailwind CSS, Supabase Postgres, and Vercel Hobby.

Data comes strictly from the Warframe.market API (v2 for items and orders, v1 for 48h statistics and the ducats feed), capped at 3 req/s.

## Local setup

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Fill `.env.local` using `.env.example`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side writes for scans and cron routes |
| `CRON_SECRET` | Bearer token for `/api/cron/*` |
| `WFM_USER_AGENT` | User-Agent string sent to warframe.market |

Optional threshold overrides (`MIN_SPREAD`, `MIN_ROI_PCT`, etc.) are listed in `.env.example`. Do not commit `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, or `CRON_SECRET`.

## Scheduled scans

```powershell
$secret = "<CRON_SECRET from .env.local>"
Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/cron/sync-items" -Headers @{ Authorization = "Bearer $secret" }
Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/cron/scan" -Headers @{ Authorization = "Bearer $secret" }
```

In production, GitHub Actions hits `/api/cron/scan` every 6 hours UTC (with a daily Vercel cron backup at 06:00 UTC), and Supabase `pg_cron` refreshes syndicate augments every 2 hours.

## Accounts

Email and password auth runs on Supabase Auth. Apply the SQL migrations in `supabase/migrations/` before deploying; watchlist and mod stash tables are scoped per user with RLS (`auth.uid()`).
