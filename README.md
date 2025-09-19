# Parlay Builder (Mock-Mode Ready)

A one-stop Parlay Builder web app with **Sportsbooks (10+)**, **PrizePicks**, **Underdog**, **Chalkboard (mock share)**, and **Kalshi-style** contracts.  
Runs **instantly** in Mock Mode (no keys, no DB). Add API keys later to go live.

## Quick Start (No-Code)

### Option A — Vercel (One-Click)
1. Create a free account at vercel.com (if you don't have one).
2. In Vercel Dashboard → **Add New… → Project** → **Import** this repository (upload the ZIP you downloaded).
3. No environment variables are required for Mock Mode. Click **Deploy**.
4. Open your URL → you’re live.

### Option B — Netlify
1. Create free account at netlify.com.
2. **Add new site** → **Deploy manually** → drag-n-drop this ZIP.
3. Netlify auto-detects Next.js → Deploy.
4. Open your URL.

### Local (optional)
```bash
npm i
npm run dev
# open http://localhost:3000
```

## Mock Mode
- Uses realistic seeded odds & payout tables (`src/lib/mockData.ts`).
- UI polls and randomly drifts lines every 15s.
- **Admin panel** at `/admin` stores keys in **localStorage** (for demo).  
- In production, add real ENV keys to switch providers from mock → live.

## Add Real Providers (Later)
Set these in your hosting environment (Vercel → Project → Settings → Environment Variables):

```
THEODDS_API_KEY=...
SPORTSDATAIO_API_KEY=...
SPORTRADAR_API_KEY=...
PRIZEPICKS_COOKIE=...
UNDERDOG_COOKIE=...
KALSHI_API_KEY=...
DATABASE_URL=postgresql://...
POLL_MS=20000
```

Then replace mock fetchers with live adapters (scaffold points are marked in code comments).

## Database (Prisma + PostgreSQL/Neon)
- Schema lives in `prisma/schema.prisma` (Teams, Players, Events, PayoutTable).
- **Mock Mode does not require a DB.**
- For live mode:
  1. Create a free Neon Postgres instance.
  2. Set `DATABASE_URL` in your host.
  3. Run migrations locally (`npx prisma migrate dev`) or via CI.
  4. Seed payout tables as needed.

## EV Engines
- **Sportsbooks**: Converts American → decimal, removes vig (two-way approx), multiplies decimals for parlay payout, EV over stake.
- **Pick’em**: Uses fixed payout tables for PrizePicks (Power/Flex) and Underdog (Insurance/Flex), EV = P(hit^N)*(payout-1)*stake - otherwise stake.
- **Kalshi**: EV = p_win*(profit*(1-fee)) - (1-p_win)*cost. Price ~ implied probability; fee adjustable in `/admin`.

## Correlation Rules
- Simple detection of multiple legs within the same game triggers a warning banner.  
- In live mode, extend to enforce platform-specific SGP/pick’em restrictions.

## Deep-Links
- Export betslip JSON includes handy links to: DraftKings, FanDuel, BetMGM, Caesars, ESPN BET, PrizePicks, Underdog, Chalkboard, Kalshi.  
- These are **mock convenience links**; live deep-links vary by region/account and may require partner programs.

## Testing

**Note:** Playwright end-to-end tests are dev-only and were moved to `/dev-only` so they don’t break Vercel builds.
They are not required for deployment.


- **Vitest** unit test: `src/__tests__/ev.test.ts`
- **Playwright** e2e smoke: `tests/e2e.spec.ts` (opens home, adds legs).

Run:
```bash
npm run test
npm run e2e
```

## Design / Tech
- **Next.js 14 + TypeScript**
- **Tailwind** (dark, mobile-first)
- Minimal custom components (shadcn-like flavor) to avoid setup friction
- Admin toggles & key storage in browser for Mock Mode
- Expandable provider list (Bet365, Pinnacle where legal)

## Acceptance Test Guide (Mock Mode)
1. Home → add **3 sportsbook legs** → see 10+ books per leg, compare **Best Price plan vs Naive SGP**, EV shows.
2. Switch to **PrizePicks** → add **3 props** → see **Power/Flex payouts & EV**.
3. Switch to **Underdog** → add **4 props** + choose Insurance/Flex → EV + breakeven logic from hit prob.
4. Switch to **Kalshi** → add **Yes** contract → adjust Price/Prob/Fee → see implied prob and EV.
5. Click **Share to Chalkboard (Mock)** → downloads a PNG.  
6. Click **Export betslip JSON** → downloads JSON with per-platform deep-links.

## Where to Put Real Keys Later
- `/admin` shows placeholders. In real deployments, **do not** store secrets in localStorage.
- Instead set ENV vars in host (Vercel/Netlify). The app should read them via `process.env.*` in your future adapters.

---

### Legal / Compliance
This project is for **educational and personal** use. Real-money wagering may be regulated in your jurisdiction.  
You are responsible for complying with all applicable laws, terms of service, and age/location restrictions for each platform.
