# AGENT_HANDOFF

## Current project summary
Creftera is a Next.js App Router single-product e-commerce landing site (Glow Bottle, Bangladesh market) with public order capture and an admin dashboard for order operations.

## Tech stack
- Next.js 16 (App Router, standalone output)
- React 19 + TypeScript
- Tailwind CSS
- NextAuth (credentials provider)
- Prisma ORM + SQLite
- Caddy (reverse proxy; example files under `deploy/`)

## Current architecture
- Frontend landing UI in `src/components/landing/*` rendered by `src/app/page.tsx`
- Public order API at `POST /api/orders`
- Admin API reads/mutations at `GET /api/orders`, `PATCH/DELETE /api/orders/[id]`
- Admin UI at `/admin` + `/admin/login`
- Middleware protects `/admin*` except `/admin/login`

## Important routes
- `/` landing + order modal
- `/admin` order dashboard (auth required)
- `/admin/login` admin login
- `/api/orders` (POST public, GET admin-auth)
- `/api/orders/[id]` (PATCH/DELETE admin-auth)
- `/api/auth/[...nextauth]` auth endpoint

## Auth/security model
- NextAuth credentials checks `ADMIN_USERNAME` + bcrypt `ADMIN_PASSWORD_HASH`
- `GET/PATCH/DELETE` order APIs require server session (`getServerSession(authOptions)`)
- `POST /api/orders` is intentionally public
- Server-side validation enforces product key, area, phone format, required fields
- Server calculates pricing (client pricing fields are ignored)
- In-memory IP rate limiting on `POST /api/orders` (single-instance scope)

## Order flow
1. User submits order form from landing modal
2. `POST /api/orders` validates payload
3. Server computes product price, delivery, total from canonical config
4. Order saved via Prisma
5. Admin views/updates/deletes from dashboard via protected APIs

## Database setup
- Prisma schema: `prisma/schema.prisma`
- SQLite datasource from `DATABASE_URL`
- Local default used in examples: `file:../db/custom.db`
- VPS recommended persistent path: `file:/var/lib/creftera/custom.db`

## VPS deployment status
- Production support docs added under `deploy/`:
  - `deploy/creftera.service.example`
  - `deploy/Caddyfile.example`
  - `deploy/VPS_DEPLOYMENT.md`
- `npm start` now uses Node standalone server (`node .next/standalone/server.js`)

## Known risks
- In-memory rate limit resets on restart and does not coordinate across multiple instances
- SQLite is not ideal for horizontal scaling/high write concurrency
- Middleware deprecation warning (Next recommends proxy file convention)
- `next.config.ts` currently has `typescript.ignoreBuildErrors: true`

## Next recommended tasks
1. Replace in-memory rate limiting with Redis-backed limiter for production scale.
2. Introduce explicit role claims in auth session (preparing for multi-admin).
3. Add request/audit logging and alerting for admin mutations.
4. Add CSRF strategy review for custom mutations.
5. Plan migration path from SQLite to Postgres before multi-product growth.
