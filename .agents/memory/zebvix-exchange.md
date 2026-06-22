---
name: Zebvix Exchange
description: Full crypto exchange clone — startup order, seed setup, key constraints, enterprise upgrade decisions
---

# Zebvix Exchange Clone

## First-time startup order
1. `pnpm --filter @workspace/db run push` — creates all DB tables (must run before API server first boot)
2. `pnpm --filter @workspace/scripts run seed` — seeds 17 coins, 15 trading pairs, tickers, admin/demo users
3. Start API server workflow — engine initializes from DB
4. Start zebvix frontend workflow

**Why:** The matching engine calls `marketRegistry.load()` on startup which queries `trading_pairs`. If the table doesn't exist it throws and exits with code 1.

## Seed credentials
- Admin: `admin@zebvix.com` / `Admin@123456`
- Demo trader: `demo@zebvix.com` / `Demo@123456`

## Seed script requirements
The `scripts/package.json` must declare `@workspace/db`, `drizzle-orm`, and `pg` as direct dependencies for tsx to resolve workspace imports. This is non-obvious because tsx doesn't use pnpm workspace resolution automatically.

**Why:** `@workspace/db` re-exports from Drizzle — tsx resolves imports at the scripts package level, not the db package level, so drizzle-orm must be present in the scripts node_modules.

## Layout path
Frontend layouts live at `artifacts/zebvix/src/components/layout/` (NOT `src/layouts/`).

## AdminLayout import style
`AdminLayout` is a **named export** — use `import { AdminLayout } from '@/components/layout/AdminLayout'`.
Default import (`import AdminLayout from …`) will silently fail with a Vite reload error.

## WS Session — isAdmin
`WsClientSession.isAdmin` is a getter, not a plain field. `parseChannel("admin")` returns `{ type: "admin" as any, raw: ch }`. Admin channel subscription is gated in the gateway `handleMessage` by `session.isAdmin`.

## Enterprise upgrade (June 2026)
New DB tables pushed: `feature_flags`, `settings_history`, `market_settings` (all in `lib/db/src/schema/settings.ts`).

New engine additions:
- `gtd-expiry-scheduler.ts` — GTD order expiry, started in `engine/index.ts` with 30s interval
- `OrderBookSide.clear()` + `OrderBook.clear()` — used by admin cancel-all
- `tradeEngine.releaseBalanceById()` — releases locked balance without a full BookOrder object

New admin routes (all mounted under `/api/v1/admin/`):
- `engine/` — emergency stop, resume-all, halt/resume per symbol, GTD flush, config CRUD, circuit breaker
- `feature-flags/` — full CRUD, toggle, bulk-enable, soft delete
- `settings-history/` — list snapshots, rollback, manual snapshot

New admin frontend pages:
- `/admin/engine` — Engine Control Center
- `/admin/feature-flags` — Feature Flags manager
- `/admin/settings-history` — Settings History & Rollback

WS gateway upgraded: `broadcastAdmin()`, admin channel, configurable heartbeat from settings, global sequence counter, `adminSessions` + `channelCounts` in stats.

## Key files
- DB schema: `lib/db/src/schema/` (users, wallets, markets, orders, trading, settings)
- Engine: `artifacts/api-server/src/engine/` (matching-engine, order-book, risk-engine, trade-engine, market-engine, market-registry, event-bus, fee-engine, gtd-expiry-scheduler, sequence, types)
- WS: `artifacts/api-server/src/ws/` (ws-gateway, ws-auth, ws-session, ws-types)
- Routes: `artifacts/api-server/src/routes/` (19 route files)
- Frontend pages: `artifacts/zebvix/src/pages/` — admin pages include engine, feature-flags, settings-history
