# PROJECT_STATE

## Completed so far
- Landing page refactor is active with React components (`Hero`, `Pricing`, `OrderModal`, `LandingPageContent`).
- Order APIs are secured by intent:
  - `POST /api/orders` public
  - `GET /api/orders` admin-auth
  - `PATCH/DELETE /api/orders/[id]` admin-auth
- Server-side integrity added:
  - product/area validation
  - Bangladesh phone validation
  - server-calculated pricing only
  - status whitelist validation
- Lightweight abuse protection added on `POST /api/orders` (IP in-memory rate limit).
- Prisma query logging reduced to avoid verbose customer data leakage.
- Windows dev script fixed (`npm run dev` now cross-platform logger script).
- VPS deployment artifacts added in `deploy/`.
- `.env.example` cleaned and production placeholders normalized.

## Recently changed files/features
- `src/lib/auth.ts` shared NextAuth options.
- `src/app/api/auth/[...nextauth]/route.ts` imports shared auth options.
- `src/lib/order-validation.ts` canonical order validation and pricing.
- `src/lib/rate-limit.ts` in-memory rate limiter + IP extraction.
- `src/app/api/orders/route.ts` auth-protected GET, validated POST, rate limiting.
- `src/app/api/orders/[id]/route.ts` auth protection + status/note validation.
- `src/lib/db.ts` safer Prisma logging config.
- `scripts/dev.mjs` cross-platform dev runner with `dev.log` capture.
- `package.json` `dev`/`start` runtime adjustments.
- `.env`, `.env.local`, `.env.example` DB and env guidance fixes.
- `deploy/*` docs/config examples.

## Current passing checks
- `npm run lint` passes
- `npm run build` passes
- `npx tsc --noEmit` passes

## Current environment assumptions
- Node/npm available.
- Prisma uses SQLite.
- Production runtime expected to provide:
  - `DATABASE_URL`
  - `NEXTAUTH_URL`
  - `NEXTAUTH_SECRET`
  - `ADMIN_USERNAME`
  - `ADMIN_PASSWORD_HASH`
- For VPS: DB file must be on persistent storage path.

## Things not to redo
- Do not revert API auth split (`POST` public, others protected).
- Do not move pricing calculations back to client trust model.
- Do not reintroduce `tee`-based dev script.
- Do not restore Prisma query-level logging in production.

## Things still needing verification
- Full authenticated admin browser-flow regression on VPS (session/cookie behavior behind Caddy).
- Production service hardening (systemd user/permissions/path exactness per host).
- Backup/restore automation for SQLite persistent path.
- Load behavior under burst traffic (current limiter is in-memory only).
