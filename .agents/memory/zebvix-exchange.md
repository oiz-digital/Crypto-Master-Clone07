---
name: Zebvix Exchange
description: Full crypto exchange clone — startup order, seed setup, and key constraints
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

## Key files
- DB schema: `lib/db/src/schema/` (users, wallets, markets, orders, trading, settings)
- Engine: `artifacts/api-server/src/engine/` (matching-engine, order-book, risk-engine, trade-engine, market-engine, market-registry, event-bus, fee-engine, sequence, types)
- WS gateway: `artifacts/api-server/src/ws/` (ws-gateway, ws-auth, ws-session, ws-types)
- Routes: `artifacts/api-server/src/routes/` (16 route files)
- Frontend pages: 28 tsx pages across `artifacts/zebvix/src/pages/`
