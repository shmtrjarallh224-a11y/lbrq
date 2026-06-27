---
name: Backend + DB delivery
description: How the Al-Barq (البرق) backend, PostgreSQL DB, and handover package are structured.
---

# Backend + database delivery (البرق / Al-Barq)

The project was handed over as a fully-owned package: real PostgreSQL DB + Express API + seed + SQL dumps + source archive.

## Layout
- Schema: `lib/db/src/schema/` (users, orders, finance, communication, index). 14 tables, pgEnums, FKs, indexes.
- API: `artifacts/api-server/src/routes/` — Express + Zod, mounted in `index.ts`.
- Seed: `scripts/src/seed.ts` (`pnpm --filter @workspace/scripts run seed`).
- Handover dumps + docs: `delivery/` (database.sql schema-only, backup.sql full, .env.example, README.md, albarq-source.tar.gz).

## Decisions / invariants (don't regress)
- **Never return `passwordHash` in API responses.** customers/agents routes strip it via a `publicX()` helper. Use `_pw` alias to satisfy noUnusedLocals.
- `payments.order_id` and `commissions.order_id` are `.unique()` — one payment/commission per order.
- `orders.customer_id` is `ON DELETE RESTRICT` (protect finance records); other order children cascade.
- `order_timeline.status` is plain `text`, NOT the order status enum — timeline has extra UI stages (`packed`, `arriving`) beyond the 7 canonical order statuses.
- Seed reconciles every wallet so `balance == Σ wallet_transactions.amount` (platform gets commission txn, agent gets net credit txn).
- **Why:** architect review flagged hash leakage, missing financial uniqueness, and wallet/ledger mismatch as severe; these fixes address them.

## Known gaps (disclosed in README, honest with user)
- API endpoints are currently unauthenticated (dev/handover) — auth middleware is a recommended pre-production step.
- Frontends (mobile + admin) still use AsyncStorage/localStorage, NOT yet wired to the API.
- Maps use free OpenStreetMap/Nominatim — no map API key exists. No payment gateway keys exist.
- Demo password for all seeded accounts: `Albarq@2024` (bcrypt). Generic company admins only, no developer accounts.

## Adding a unique constraint to a populated table
`drizzle-kit push` needs a TTY to confirm truncation. In this non-interactive env: `TRUNCATE ... RESTART IDENTITY CASCADE` first, then push, then re-seed.
