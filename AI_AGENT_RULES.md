# AI_AGENT_RULES

## Scope discipline
- Do not perform broad refactors without first inspecting current architecture and impacted routes.
- Keep changes minimal and reversible.

## Git hygiene
- Always check `git diff` and local workspace state before editing.
- Do not revert unrelated user changes.

## Required verification after code changes
- Always run:
  - `npm run lint`
  - `npm run build`
  - `npx tsc --noEmit`

## API security invariants
- Keep `POST /api/orders` public.
- Keep `GET /api/orders` admin-protected.
- Keep `PATCH /api/orders/[id]` admin-protected.
- Keep `DELETE /api/orders/[id]` admin-protected.

## Pricing integrity invariant
- Never trust client-sent pricing fields (`productPrice`, `deliveryCharge`, `totalAmount`).
- Pricing/totals must be calculated server-side from canonical product/area rules.

## Secrets and environment safety
- Do not expose real secrets in docs, commits, or logs.
- Keep `.env.example` placeholder-safe only.

## Deployment docs handling
- Do not overwrite deployment docs casually.
- Update `deploy/*` and deployment markdown only when behavior or infrastructure assumptions actually change.
- Preserve VPS persistent SQLite guidance (`/var/lib/creftera/custom.db`) unless migration is intentional.
