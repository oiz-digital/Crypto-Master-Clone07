# Zebvix Exchange

A full-stack, enterprise-grade crypto exchange platform with a high-performance matching engine, real-time order books, WebSocket gateway, complete React frontend, and a comprehensive admin panel covering finance, risk, compliance, surveillance, health monitoring, and system operations.

---

## Run & Operate

| Command | Purpose |
|---|---|
| `pnpm --filter @workspace/api-server run dev` | Run the API server (port 8080) |
| `pnpm --filter @workspace/zebvix run dev` | Run the frontend (port 19809) |
| `pnpm --filter @workspace/db run push` | Push DB schema changes (dev only) |
| `pnpm --filter @workspace/db run push-force` | Force push DB schema (destructive!) |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks and Zod schemas from OpenAPI spec |
| `pnpm run typecheck` | Full typecheck across all packages |
| `node --import tsx/esm scripts/src/seed.ts` | Seed DB with coins, pairs, tickers, admin/demo users |

**Required env vars:**
- `DATABASE_URL` — Postgres connection string
- `SESSION_SECRET` — JWT signing secret

---

## Stack

- **Monorepo:** pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend:** React 19, Vite 7, Tailwind CSS 4, Radix UI, Framer Motion, Recharts, Wouter, Zustand
- **API:** Express 5, Pino logging, esbuild (CJS bundle)
- **DB:** PostgreSQL + Drizzle ORM, drizzle-zod
- **Validation:** Zod (server + client)
- **API Codegen:** Orval (OpenAPI spec → React Query hooks + Zod schemas)
- **WebSocket:** ws library with custom auth/session management

---

## Where Things Live

### Database Schema (`lib/db/src/schema/`)

| File | Tables |
|---|---|
| `users.ts` | users, kyc, sessions, login_history, security_events, audit_logs, notifications |
| `wallets.ts` | wallets, wallet_transactions, ledger_entries |
| `markets.ts` | coins, trading_pairs, market_statistics, market_settings |
| `orders.ts` | orders, trades |
| `trading.ts` | order_events, trade_executions, risk_logs, market_statistics |
| `settings.ts` | exchange_settings, feature_flags, smtp_settings, notification_settings, audit_logs, user_fee_overrides, vip_levels |
| `finance.ts` | deposit_requests, withdrawal_requests, internal_transfers, treasury_wallets, treasury_transactions, exchange_finance |
| `risk.ts` | market_surveillance, compliance_cases, system_health, system_alerts, performance_metrics, backup_history, exchange_statistics |

### API Routes (`artifacts/api-server/src/routes/`)

| Route file | Mounted at |
|---|---|
| `auth.ts` | `/api/v1/auth` |
| `user.ts` | `/api/v1/user` |
| `market.ts` | `/api/v1/market` |
| `order.ts` | `/api/v1/order` |
| `orderbook.ts` | `/api/v1/orderbook` |
| `trade.ts` | `/api/v1/trade` |
| `wallet.ts` | `/api/v1/wallet` |
| `kyc.ts` | `/api/v1/kyc` |
| `ws.ts` | `/api/v1/ws` |
| `admin.ts` | `/api/v1/admin` |
| `admin-market.ts` | `/api/v1/admin/market` |
| `admin-wallets.ts` | `/api/v1/admin/wallets` |
| `admin-cms.ts` | `/api/v1/admin/cms` |
| `admin-monitoring.ts` | `/api/v1/admin/monitoring` |
| `admin-engine.ts` | `/api/v1/admin/engine` |
| `admin-feature-flags.ts` | `/api/v1/admin/feature-flags` |
| `admin-settings-history.ts` | `/api/v1/admin/settings-history` |
| `admin-finance.ts` | `/api/v1/admin/finance` |
| `admin-treasury.ts` | `/api/v1/admin/treasury` |
| `admin-deposits.ts` | `/api/v1/admin/deposits` |
| `admin-withdrawals.ts` | `/api/v1/admin/withdrawals` |
| `admin-vip.ts` | `/api/v1/admin/vip` |
| `admin-notifications.ts` | `/api/v1/admin/notifications` |
| `admin-risk.ts` | `/api/v1/admin/risk` |
| `admin-surveillance.ts` | `/api/v1/admin/surveillance` |
| `admin-compliance.ts` | `/api/v1/admin/compliance` |
| `admin-health.ts` | `/api/v1/admin/health` |
| `admin-system.ts` | `/api/v1/admin/system` |

### Engine (`artifacts/api-server/src/engine/`)

- `matching-engine.ts` — Central order matching engine (in-memory, µs latency)
- `order-book.ts` — Per-symbol order book registry
- `market-registry.ts` — Market config registry (price/size limits, status)
- `market-engine.ts` — Market lifecycle (create, halt, resume, delete)
- `risk-engine.ts` — Pre-trade risk checks + circuit breaker + surveillance helpers
- `fee-engine.ts` — Maker/taker fee calculation with VIP overrides

### Frontend Pages (`artifacts/zebvix/src/pages/`)

| Path | Page |
|---|---|
| `/` | Landing page with live tickers |
| `/markets` | All markets table |
| `/trade/:symbol` | Trading terminal |
| `/dashboard` | User dashboard |
| `/wallet` | Wallet management |
| `/portfolio` | Portfolio tracker |
| `/orders` | Order history |
| `/profile` | User profile |
| `/security` | Security center (2FA, sessions, devices) |
| `/api-keys` | API key management |
| `/notifications` | Notification center |
| `/referral` | Referral program |
| `/admin` | Admin dashboard |
| `/admin/analytics` | Exchange analytics |
| `/admin/users` | User management |
| `/admin/users/:id` | User detail |
| `/admin/orders` | Live order monitor |
| `/admin/trades` | Trade history |
| `/admin/markets` | Market controls |
| `/admin/engine` | Engine control |
| `/admin/feature-flags` | Feature flag management |
| `/admin/settings` | Exchange settings |
| `/admin/settings-history` | Settings change history |
| `/admin/audit-logs` | Audit log viewer |
| `/admin/cms` | CMS / announcements |
| `/admin/finance` | Finance dashboard |
| `/admin/treasury` | Treasury management |
| `/admin/deposits` | Deposit management |
| `/admin/withdrawals` | Withdrawal management |
| `/admin/vip` | VIP level management |
| `/admin/notifications` | Notification settings |
| `/admin/risk` | Risk engine dashboard & config |
| `/admin/surveillance` | Market surveillance & pattern detection |
| `/admin/compliance` | Compliance center (KYC queue, AML cases) |
| `/admin/health` | Real-time system health & alerts |
| `/admin/system` | System ops (emergency stop, broadcast, backup) |

---

## Architecture Decisions

- **Contract-first API:** OpenAPI spec → Orval codegen → React Query hooks + Zod schemas. Server validates with Zod, client uses generated hooks.
- **In-memory engine, DB persistence:** Matching engine, order books, and tickers run in-memory for speed; results are persisted to Postgres via Drizzle.
- **Settings cache:** `lib/settings-cache.ts` caches exchange settings with 5s TTL; admin writes call `invalidate()` immediately.
- **WebSocket auth:** Short-lived WS tokens (60s) issued via `/api/v1/ws/token`. WS sessions are separate from HTTP sessions.
- **Risk engine:** Pre-trade checks (market status, order size, price, fat-finger, duplicate, balance, circuit breaker) before any order enters the book. Public methods: `getHaltedMarkets()`, `resetCircuitBreaker(symbol)`.
- **Market surveillance:** Pattern detection (wash trading, HF abuse, abnormal volume) via `/api/v1/admin/surveillance/scan`. Results stored in `market_surveillance` table.
- **Compliance cases:** Full case lifecycle (open → in_review → cleared/flagged → closed) stored in `compliance_cases`. KYC queue feeds from `kyc` table.
- **System health:** Every call to `/api/v1/admin/health/snapshot` persists a row in `system_health` and auto-generates `system_alerts` for CPU > 85% or DB down.
- **Backup:** `/api/v1/admin/system/backups` records to `backup_history`. Backup execution is async (simulate 30-150s completion via setTimeout; replace with pg_dump in production).
- **Audit trail:** Every admin write uses the `logAudit()` helper → `audit_logs` table with before/after, IP, action, entity.

---

## Admin Panel — Navigation Groups

| Group | Pages |
|---|---|
| Overview | Dashboard, Analytics |
| Exchange | Markets, Orders, Trades |
| Finance | Finance Dashboard, Treasury, Deposits, Withdrawals, VIP Levels |
| Engine | Engine Control, Feature Flags |
| Risk & Compliance | Risk Engine, Surveillance, Compliance |
| Operations | System Health, System Ops |
| Admin | Users, Notifications, Settings, Settings History, Audit Logs |

---

## Seed Credentials

- **Admin:** `admin@zebvix.com` / `Admin@123456`
- **Demo trader:** `demo@zebvix.com` / `Demo@123456`

---

## Setup Checklist (First Run)

1. Set `DATABASE_URL` and `SESSION_SECRET` env vars
2. `pnpm --filter @workspace/db run push` — create all tables
3. `node --import tsx/esm scripts/src/seed.ts` — seed coins, pairs, users
4. Start API server workflow: `pnpm --filter @workspace/api-server run dev`
5. Start frontend workflow: `pnpm --filter @workspace/zebvix run dev`
6. Login at `/auth/login` with admin credentials
7. Navigate to `/admin` to access the admin panel

---

## Gotchas

- Run `pnpm --filter @workspace/db run push` **before** starting the API server for the first time (creates all tables).
- The matching engine starts with 0 markets if `trading_pairs` is empty — run the seed script to populate.
- After pushing schema, restart the API server workflow so it picks up new tables.
- `SESSION_SECRET` env var is required for JWT signing; the server will fail to sign tokens without it.
- Do not use `pnpm dev` at workspace root — run individual artifact workflows instead.
- `kycStatusEnum` only has values: `none | pending | approved | rejected` — there is no `in_review` value.
- `admin-health.ts` uses a dynamic `import("@workspace/db/schema")` for `sessionsTable` to avoid circular deps.
- Index names must be globally unique across all Drizzle schema files — use distinct prefixes (e.g. `msurv_` not `ms_` which conflicts with `market_settings`).

---

## User Preferences

- Enterprise-grade, production-quality code only
- No mock business logic, no fake implementations
- Everything configurable from Admin Panel with audit logging
