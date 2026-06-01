# Safe Deployment Options for Existing VPS

## Current Situation
- VPS IP: 72.60.234.138
- Concern: Existing files on VPS
- Goal: Deploy Craftera safely without affecting current content

## Safe Deployment Options

### Option 1: Deploy to Subdirectory (RECOMMENDED)

Instead of deploying to root `/var/www/craftera/`, deploy to:
- `/var/www/craftera-new/`
- `/var/www/craftera-test/`

Then test before switching over.

### Option 2: Backup First, Then Deploy

1. Create backup of existing VPS
2. Deploy to separate location  
3. Test thoroughly
4. Switch when confident

### Option 3: Separate Domain/Subdomain

Deploy Craftera to a completely different:
- Subdomain: test.craftera.com
- Or different domain entirely

## Safe Deployment Process

### Step 1: Backup Existing VPS Content

```bash
# Connect to VPS
ssh root@72.60.234.138

# Create backup directory
mkdir -p /root/vps-backup-$(date +%Y%m%d)
cd /root/vps-backup-$(date +%Y%m%d)

# Backup current web files
cp -r /var/www/* ./

# Backup Nginx configurations
cp -r /etc/nginx/* ./nginx-configs/

# Backup PM2 processes
pm2 save > pm2-backup.dump

# Backup databases (if any)
# Add your database backup commands here

echo "Backup completed at: $(pwd)"
```

### Step 2: Deploy to Test Directory

```bash
# Create test directory
mkdir -p /var/www/craftera-test

# Deploy Craftera to test directory
# Upload files to /var/www/craftera-test/
# Follow deployment guide but use /var/www/craftera-test/ instead
```

### Step 3: Test Deployment

```bash
# Create test Nginx config
cat > /etc/nginx/sites-available/craftera-test << 'EOF'
server {
    listen 8080;  # Different port to avoid conflicts
    server_name 72.60.234.138;
    root /var/www/craftera-test/retail;
    index index.html;

    location /api/ {
        proxy_pass http://localhost:1340;  # Different port
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF

# Enable test site
ln -s /etc/nginx/sites-available/craftera-test /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# Test on port 8080
curl http://72.60.234.138:8080
```

### Step 4: Verify Everything Works

1. Test retail site: http://72.60.234.138:8080
2. Test API: http://72.60.234.138:8080/api/products
3. Test B2B portal: http://72.60.234.138:8081 (if configured)
4. Check existing sites still work: http://72.60.234.138:80

### Step 5: Switch to Production (When Ready)

Only switch when:
- Test deployment works perfectly
- You're confident in the new setup
- You have current backups

```bash
# Switch Nginx config
rm /etc/nginx/sites-enabled/current-site
ln -s /etc/nginx/sites-available/craftera-main /etc/nginx/sites-enabled/
systemctl reload nginx
```

## Alternative: Deploy to Completely Fresh VPS

If current VPS is important, consider:

1. Get a second VPS (fresh one)
2. Deploy Craftera there
3. Test thoroughly
4. Switch DNS when ready
5. Keep old VPS as backup

## Quick Check Current VPS Contents

```bash
ssh root@72.60.234.138 "ls -la /var/www/ && pm2 list && nginx -T"
```

This will show you what's currently running.

## Rollback Plan (If Needed)

```bash
# If something goes wrong, restore from backup
cd /root/vps-backup-YYYYMMDD
cp -r * /var/www/
cp -r nginx-configs/* /etc/nginx/
systemctl reload nginx
pm2 resurrect
```

## My Recommendation

Given your concern about existing files, I recommend:

1. **First**: Check what's on the VPS
2. **Second**: Backup everything
3. **Third**: Deploy to test directory (/var/www/craftera-test/)
4. **Fourth**: Test thoroughly on different port (8080)
5. **Fifth**: Only switch when 100% confident

This approach is 100% safe and gives you full control.