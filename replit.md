# Zebvix Exchange

A full-stack crypto exchange platform with a matching engine, order books, WebSocket gateway, complete React frontend, and admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/zebvix run dev` — run the frontend (port 19809)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/db run push-force` — force push DB schema (destructive!)
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm run typecheck` — full typecheck across all packages
- Seed DB: `node --import tsx/esm scripts/src/seed.ts`
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, Vite 7, Tailwind CSS 4, Radix UI, Framer Motion, Recharts, Wouter, Zustand
- API: Express 5, Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- WebSocket: ws library with custom auth/session management

## Where things live

- **DB Schema**: `lib/db/src/schema/` — 6 schema files (users, wallets, markets, orders, trading, settings)
- **API Contract**: `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for codegen)
- **Generated Hooks**: `lib/api-client-react/src/generated/` — React Query hooks + Zod schemas
- **Matching Engine**: `artifacts/api-server/src/engine/` — order book, matching, risk, fee engines
- **WebSocket Gateway**: `artifacts/api-server/src/ws/` — ws-gateway, ws-auth, ws-session
- **API Routes**: `artifacts/api-server/src/routes/` — auth, user, market, order, orderbook, trade, wallet, admin, kyc
- **Frontend Pages**: `artifacts/zebvix/src/pages/` — landing, auth, dashboard, markets, trade, wallet, portfolio, orders, profile, security, referral, api-keys, notifications, admin/*
- **Frontend Layouts**: `artifacts/zebvix/src/components/layout/` — AdminLayout, DashboardLayout, UserLayout, Navbar, Footer
- **Seed Script**: `scripts/src/seed.ts` — coins, trading pairs, tickers, admin/demo users

## Architecture decisions

- **Contract-first API**: OpenAPI spec → Orval codegen → React Query hooks + Zod schemas. Server uses Zod for validation, client uses generated hooks.
- **In-memory engine, DB persistence**: Matching engine, order books, and market tickers run in-memory for speed; results are persisted to Postgres via Drizzle.
- **Settings cache**: `lib/settings-cache.ts` caches exchange settings with 5s TTL; admin writes call `invalidate()` immediately.
- **WebSocket auth**: Short-lived WS tokens (60s) issued via `/api/v1/ws/token`. WS sessions are separate from HTTP sessions.
- **Risk engine**: Pre-trade checks (market status, order size, price, fat-finger, duplicate, balance) before any order enters the book.

## Product

- Landing page with market overview and real-time tickers
- User registration/login with email verification, OTP, 2FA
- Trading terminal with live order book, chart, order placement
- Wallet management with spot/earn balances, deposit/withdraw
- Portfolio tracker with P&L, asset allocation
- Order history and trade history
- User profile, security center, KYC submission
- Referral program and API key management
- Admin panel: dashboard, user management, market controls, order/trade monitoring, KYC review, CMS, settings, audit logs

## Seed Credentials

- Admin: `admin@zebvix.com` / `Admin@123456`
- Demo trader: `demo@zebvix.com` / `Demo@123456`

## Gotchas

- Run `pnpm --filter @workspace/db run push` before starting the API server for the first time (creates all tables).
- The matching engine starts with 0 markets if `trading_pairs` is empty — run the seed script to populate coins and pairs.
- After pushing schema, restart the API server workflow so it picks up new tables.
- `SESSION_SECRET` env var is required for JWT signing; the API server will fail to sign tokens without it.
- Do not use `pnpm dev` at workspace root — run individual artifact workflows instead.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
