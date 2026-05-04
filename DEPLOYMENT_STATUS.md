# DEPLOYMENT_STATUS

## Local setup status
- Development command: `npm run dev`
- Production build command: `npm run build`
- Production run command: `npm run start`
- Local checks currently expected to pass:
  - `npm run lint`
  - `npm run build`
  - `npx tsc --noEmit`

## VPS setup status
- Deployment examples added under `deploy/`:
  - `deploy/creftera.service.example`
  - `deploy/Caddyfile.example`
  - `deploy/VPS_DEPLOYMENT.md`
- App expected behind Caddy reverse proxy to `127.0.0.1:3000`.

## Required env vars
- `NODE_ENV=production`
- `PORT=3000`
- `HOSTNAME=127.0.0.1`
- `DATABASE_URL=file:/var/lib/creftera/custom.db`
- `NEXTAUTH_URL=https://your-domain.com`
- `NEXTAUTH_SECRET=<long-random-secret>`
- `ADMIN_USERNAME=<admin-user>`
- `ADMIN_PASSWORD_HASH=<bcrypt-hash>`

## SQLite persistent path
- Recommended VPS DB path: `/var/lib/creftera/custom.db`
- Keep outside release/code directory.
- Ensure runtime service user has rw permissions.

## Prisma commands
- Generate client:
  - `npx prisma generate`
- Sync schema (current workflow):
  - `npx prisma db push`

## Build/start commands
- Install deps:
  - `npm ci`
- Build:
  - `npm run build`
- Start app:
  - `npm run start`

## Caddy/systemd notes
- Caddy should proxy fixed upstream `127.0.0.1:3000`.
- Do not expose query-parameter-driven proxying in production.
- Systemd service should set `WorkingDirectory` to active release and use an `EnvironmentFile` with secrets.

## Rollback summary
1. Keep release directories and a `current` symlink.
2. Repoint `current` to previous release.
3. Restart app service.
4. If needed, restore SQLite backup at `/var/lib/creftera/custom.db`.
5. Verify health via local upstream and public domain checks.
