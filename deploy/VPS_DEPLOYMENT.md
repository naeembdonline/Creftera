# Creftera VPS Deployment Checklist

## 1) Prepare server
1. Install Node.js LTS, npm, and Caddy.
2. Create app and DB directories:
   - `/srv/creftera/current`
   - `/var/lib/creftera`
3. Ensure app user can read/write DB path.

## 2) Configure environment
1. Copy env template and set real values:
   - `DATABASE_URL=file:/var/lib/creftera/custom.db`
   - `NEXTAUTH_URL=https://your-domain.com`
   - `NEXTAUTH_SECRET=<long-random-secret>`
   - `ADMIN_USERNAME=<admin-user>`
   - `ADMIN_PASSWORD_HASH=<bcrypt-hash>`
2. Store runtime env in a protected file (example):
   - `/etc/creftera/creftera.env`

## 3) Build and prepare app
Run in `/srv/creftera/current`:

```bash
npm ci
npx prisma generate
npx prisma db push
npm run build
```

## 4) Configure systemd
1. Copy `deploy/creftera.service.example` to:
   - `/etc/systemd/system/creftera.service`
2. Edit `User`, `Group`, `WorkingDirectory`, and `EnvironmentFile` if needed.
3. Enable and start:

```bash
sudo systemctl daemon-reload
sudo systemctl enable creftera
sudo systemctl restart creftera
sudo systemctl status creftera
```

## 5) Configure Caddy
1. Copy `deploy/Caddyfile.example` into your Caddy config.
2. Replace `your-domain.com`.
3. Validate and reload:

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

## 6) Verify deployment
1. Check app health:
   - `curl -I http://127.0.0.1:3000`
2. Check domain:
   - `curl -I https://your-domain.com`
3. Check logs:
   - `journalctl -u creftera -f`

## Rollback
1. Keep release directories and switch symlink back to previous release.
2. Restart app:

```bash
sudo systemctl restart creftera
```

3. Restore DB backup if needed:
   - `cp /var/lib/creftera/custom.db.bak-<timestamp> /var/lib/creftera/custom.db`
