# Zynex — ZY REST API

**Production-grade REST API gateway reseller platform.** One master upstream key (Neoxr) behind a reseller storefront: users sign in with Google, buy a quota package, receive their own scoped API key, and call a metered gateway. The upstream key never leaves the server.

![Next.js](https://img.shields.io/badge/Next.js-14.2-0055FF?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?logo=tailwindcss&logoColor=white)
![Upstash Redis](https://img.shields.io/badge/Upstash-Redis-DC382D?logo=redis&logoColor=white)
![NextAuth](https://img.shields.io/badge/Auth-Google-0A0A0A)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Features

- **Google-only authentication** with automatic user provisioning (`limit = 0`, key `zynex_api_xxxx`).
- **Reseller packages** with QRIS payment-proof upload; transactions expire after 24 hours.
- **Telegram approval workflow** — proof forwarded to the owner with inline Approve / Reject buttons.
- **Metered gateway** `GET /api/v1/{category}/{endpoint}?params` — key validation, quota check, upstream proxy, deduct-on-success, request logs.
- **Dual design system** — bold editorial neobrutalism on public pages, precise developer-grade dashboard.
- **Two isolated Upstash Redis databases** (profiles/keys vs transactions/logs/telegram state).
- **Fail-fast environment validation**, zod-validated inputs on client and server, rate limiting on sensitive routes.
- **API Docs** catalog with live "Try It" panel, cURL / JS / Python tabs.
- Full SEO metadata, OpenGraph/Twitter cards, JSON-LD pricing schema, WCAG AA accessible markup.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router, RSC, TypeScript strict) |
| Styling | Tailwind CSS 3.4, tailwind-merge, clsx |
| Animation | Framer Motion 11 |
| Icons | lucide-react (no emojis) |
| Database | @upstash/redis (REST client, two databases) |
| Auth | next-auth v4, Google Provider only (JWT session) |
| Validation | zod (shared client/server schemas) |
| Charts | Recharts |
| Runtime | Node.js 20 on Vercel |
| Package manager | pnpm 9 |

## Prerequisites

- Node.js **>= 20** and pnpm **>= 9** (`corepack enable && corepack prepare pnpm@9.12.3 --activate`).
- Two [Upstash Redis](https://upstash.com) databases (REST URL + token each).
- A Google Cloud OAuth Client ID / Secret (Web application type).
- A Telegram bot token from [@BotFather](https://t.me/BotFather) and your numeric Telegram ID.
- The upstream Neoxr base URL and master API key.

## Installation

```bash
# 1. Install dependencies (generates pnpm-lock.yaml on first run)
pnpm install

# 2. Configure environment
cp .env.example .env.local
# fill every value; never commit .env.local

# 3. Generate a NextAuth secret
openssl rand -hex 32
# paste into NEXTAUTH_SECRET

# 4. Development
pnpm dev
# open http://localhost:3000
```

`pnpm install` resolves the dependency tree and writes `pnpm-lock.yaml`; commit that lockfile so Vercel installs reproducibly. Do not hand-write the lockfile.

### Environment variables

See [`.env.example`](./.env.example). Variables are validated at build time by `lib/env.ts`; the build fails fast when a required variable is missing or malformed. Only `NEXT_PUBLIC_*` values reach the browser.

## Upstash setup

Create **two** Redis databases in the Upstash console and copy the `REST API` URL and token:

| Database | Variables | Purpose |
| --- | --- | --- |
| Redis 1 | `UPSTASH_REDIS_REST_URL_1`, `UPSTASH_REDIS_REST_TOKEN_1` | User profiles, API keys, key index, quota counters |
| Redis 2 | `UPSTASH_REDIS_REST_URL_2`, `UPSTASH_REDIS_REST_TOKEN_2` | Transactions, request logs, Telegram state, rate-limit counters |

`lib/redis.ts` exposes two wrappers (`redis1`, `redis2`). Business logic must never read or write both keys through the wrong client.

## Google OAuth setup

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create Credentials → OAuth client ID → Web application**.
2. **Authorized redirect URI**: `https://<your-domain>/api/auth/callback/google` (use `http://localhost:3000/api/auth/callback/google` locally).
3. Copy Client ID and Client Secret into `.env.local`; set `OWNER_EMAIL` to the email that receives the owner role.

## Telegram bot setup

1. Talk to [@BotFather](https://t.me/BotFather) → `/newbot` → copy the token into `TELEGRAM_BOT_TOKEN`.
2. Send your numeric ID (e.g. via [@userinfobot](https://t.me/userinfobot)) into `TELEGRAM_OWNER_ID`.
3. Register the webhook after deploying:

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -d "url=https://api.zynex-apis.biz.id/api/telegram/webhook"
```

Payment-proof photos are sent to the owner with inline **Approve** / **Reject** buttons handled by `app/api/telegram/webhook/route.ts`.

## Vercel deployment

1. Push the repository to GitHub/GitLab and import it in Vercel; framework preset **Next.js**, Node.js **20.x**.
2. Add every variable from `.env.example` in **Project → Settings → Environment Variables** (production + preview).
3. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the production URL (no trailing slash).
4. Deploy. The build runs `pnpm install && next build`; missing env vars fail the build deliberately.

## API overview

Base URL: `https://api.zynex-apis.biz.id/api/v1`

Every request requires the `x-api-key` header issued in the dashboard.

```bash
curl "https://api.zynex-apis.biz.id/ai-detector?text=hello%20world" \
  -H "x-api-key: zynex_api_ab12"
```

```js
const res = await fetch("https://api.zynex-apis.biz.id/quran?surah=1&verse=1", {
  headers: { "x-api-key": process.env.ZYNEX_API_KEY },
});
const data = await res.json();
```

Success envelope (upstream payload under `data`, gateway metadata under `meta`):

```json
{ "success": true, "data": { "status": true, "data": {} }, "meta": { "deducted": 1, "remaining": 4999 } }
```

Error envelope:

```json
{ "success": false, "error": { "code": "LIMIT_EXHAUSTED", "message": "Limit habis. Silakan beli paket." } }
```

Common codes: `UNAUTHORIZED` (401, invalid/missing key), `LIMIT_EXHAUSTED` (403), `UPSTREAM_ERROR` (502/504), `VALIDATION_ERROR` (400).

Quota is deducted only when the upstream returns `2xx`; failed upstream calls consume nothing.

## Folder structure

```
zy-rest-api/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                # Landing page (neobrutalism)
│   │   ├── pricing/page.tsx       # Pricing grid + featured card
│   │   └── layout.tsx
│   ├── dashboard/
│   │   ├── layout.tsx              # Shell: sidebar + topbar
│   │   ├── page.tsx                # Overview (stats, chart, table)
│   │   ├── api-docs/page.tsx       # Catalog + Try It panel
│   │   ├── history/page.tsx        # Transactions + filters
│   │   └── settings/page.tsx       # Account, key, danger zone
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── v1/[...path]/route.ts   # Metered upstream proxy
│   │   ├── telegram/webhook/route.ts
│   │   ├── payment/upload/route.ts
│   │   ├── user/me/route.ts
│   │   └── user/key/route.ts
│   ├── layout.tsx                  # Root layout + fonts
│   ├── globals.css
│   ├── error.tsx
│   └── not-found.tsx
├── components/
│   ├── ui/                         # Primitives (button, modal, tooltip, toast…)
│   ├── public/                     # Landing, pricing, payment modal
│   ├── dashboard/                  # Shell, stats, tables, history, settings
│   ├── api-docs/                   # Catalog cards, Try It drawer, tabs
│   └── providers.tsx               # SessionProvider + ToastProvider
├── config/
│   ├── pricing.ts                  # Package catalog
│   ├── endpoints.ts                # Upstream endpoint catalog (416 entries)
│   └── constants.ts                # Roles, keys, limits, navigation
├── lib/
│   ├── redis.ts                    # redis1 / redis2 wrappers
│   ├── auth.ts                     # next-auth options + provisioning
│   ├── telegram.ts                 # Telegram Bot API helpers
│   ├── neoxr.ts                    # Upstream client with timeout
│   ├── env.ts                      # Zod environment validation
│   ├── utils.ts                    # cn(), id formatting, generators
│   └── validators.ts               # Shared zod schemas
├── types/index.ts                  # Strict shared types (no any)
├── middleware.ts                    # Gate /dashboard and /api/payment
├── public/                          # logo-1/2/3.svg, favicon.ico, qris.png
├── .env.example
├── package.json
├── tailwind.config.ts
└── README.md
```

## License

MIT © Zynex contributors. See [`LICENSE`](./LICENSE) for the full text.
