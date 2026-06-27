# واصِل - منصة النقل والشحن الذكية

تطبيق موبايل يربط محافظات الجمهورية اليمنية بشبكة نقل ذكية وآمنة.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) + Expo Router
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo mobile app (واصِل)
- `artifacts/mobile/app/(tabs)/` — 4 main tabs: home, track, orders, profile
- `artifacts/mobile/app/` — stack screens: book-transport, send-parcel, order-detail, driver-bids
- `artifacts/mobile/components/` — shared UI components
- `artifacts/mobile/context/AppContext.tsx` — global state (shipments, user) with AsyncStorage
- `artifacts/mobile/constants/colors.ts` — Navy #1A2744 + Gold #E8A020 brand palette
- `artifacts/api-server/` — Express backend

## Architecture decisions

- Backend + PostgreSQL added: 14-table Drizzle schema (`lib/db/src/schema/`), Express API (`artifacts/api-server/src/routes/`), seed (`scripts/src/seed.ts`). Handover dumps + docs in `delivery/`.
- API never returns `passwordHash`; `payments.order_id` & `commissions.order_id` are unique; `orders.customer_id` is ON DELETE RESTRICT; wallets reconcile to their transactions.
- API endpoints currently unauthenticated (dev/handover) — add auth middleware before production.
- Frontends still use AsyncStorage/localStorage and are NOT yet wired to the API (next step).
- Frontend-only first build: all state in AsyncStorage via AppContext, no backend calls
- Arabic RTL via `I18nManager.forceRTL(true)` in root layout
- Cairo Google Font for Arabic typography
- Navy #1A2744 + Gold #E8A020 brand palette (Yemeni heritage + modern tech)
- Two-sided marketplace model: transport (auction/bidding) + parcel (fixed pricing)

## Product

- **نقلة كاملة**: Multi-step booking flow (from/to governorate → vehicle type → cargo details) → driver bidding system
- **أرسل طرداً**: Send parcels between any Yemen governorate with price calculation and security seal
- **تتبع الشحنة**: Real-time tracking by code with step-by-step timeline
- **طلباتي**: Full order history with filter by type
- **حسابي**: User profile with stats

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Cairo font must be loaded before rendering Arabic text — font gating in `_layout.tsx`
- RTL: `I18nManager.forceRTL(true)` requires full Metro restart to take effect
- Yemen governorates list in `components/GovernorateSelector.tsx`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
