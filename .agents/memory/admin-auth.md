---
name: Admin Dashboard Auth System
description: How authentication works in the Al-Barq admin dashboard (client-side only)
---

# Admin Auth System

Auth is entirely client-side (no backend DB, no API calls).

## How it works
- Credentials stored in `ADMIN_USERS` array in `mockData.ts` (plaintext passwords for demo)
- `AuthContext.tsx` handles login/logout, role checking, activity logging
- Session stored in `localStorage["albarq_admin_session"]`
- Activity log stored in `localStorage["albarq_activity"]`
- Auto-logout after 30 minutes of inactivity (idle timer reset on mouse/keyboard/touch)

## Roles (UserRole)
- `super_admin` — full access
- `operations_manager` — orders, agents, customers
- `accountant` — payments, wallet, reports
- `customer_service` — customers, orders
- `system_monitor` — view only

## Demo credentials
- admin/admin123, ops/ops123, acc/acc123, cs/cs123, monitor/monitor123

## Commission
- Rate: 6.5% (`COMMISSION_RATE = 0.065`)
- Price per km default: 35 YER (configurable in Settings)

**Why:** This is a demo/frontend-first build. When backend auth is added, replace `ADMIN_USERS` lookup with API call and store JWT in localStorage instead of the full user object.

**How to apply:** When backend is ready, update `AuthContext.login()` to call `POST /api/auth/login` and use the returned token for subsequent requests.
