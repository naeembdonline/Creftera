# Craftera VPS Deployment Guide

## Prerequisites
- VPS with Ubuntu 20.04+
- Domain name (e.g., craftera.com)
- Basic Linux knowledge

## 1. Initial VPS Setup

### Update System
```bash
apt update && apt upgrade -y
```

### Install Essential Tools
```bash
apt install -y git curl nginx sqlite3 ufw
```

### Install Node.js (v18+)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
npm install -g pm2
```

### Configure Firewall
```bash
ufw allow 22    # SSH
ufw allow 80    # HTTP
ufw allow 443   # HTTPS
ufw --force enable
```

## 2. Database Setup

### Install PostgreSQL (Optional - for production)
```bash
apt install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql
```

### Create Database
```bash
sudo -u postgres psql
CREATE DATABASE craftera_db;
CREATE USER craftera_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE craftera_db TO craftera_user;
\q
```

## 3. Deploy Strapi Backend

### Upload Backend Files
```bash
# On local machine - compress backend
cd F:\Task\Craftera\Craftera
tar -czf backend.tar.gz backend/

# Upload to VPS
scp backend.tar.gz user@your-vps-ip:/home/user/
```

### On VPS - Extract and Setup
```bash
cd /var/www
mkdir -p craftera
cd craftera
tar -xzf ~/backend.tar.gz
cd backend

# Install dependencies
npm install

# Create production database
cp .env .env.production
```

### Update `.env.production`
```bash
HOST=your-domain.com
PORT=1337
APP_KEYS=yourGeneratedAppKeys
API_TOKEN_SALT=yourGeneratedSalt
ADMIN_JWT_SECRET=yourGeneratedSecret
JWT_SECRET=yourJWTSecret
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=craftera_db
DATABASE_USERNAME=craftera_user
DATABASE_PASSWORD=your_secure_password
NODE_ENV=production
```

### Build and Start Strapi
```bash
npm run build
pm2 start npm --name "strapi-backend" -- start
pm2 save
pm2 startup
```

## 4. Deploy B2B Frontend (Next.js)

### Upload B2B Files
```bash
# On local - compress
tar -czf b2b-frontend.tar.gz b2b-frontend/

# Upload to VPS
scp b2b-frontend.tar.gz user@your-vps-ip:/home/user/
```

### On VPS - Setup B2B
```bash
cd /var/www/craftera
tar -xzf ~/b2b-frontend.tar.gz
cd b2b-frontend

# Install dependencies
npm install

# Create .env.production
cat > .env.production << EOF
NEXT_PUBLIC_API_URL=https://api.craftera.co
NEXT_PUBLIC_SITE_URL=https://wholesale.craftera.com
EOF

# Build and Start
npm run build
pm2 start npm --name "b2b-frontend" -- start
pm2 save
```

## 5. Deploy Retail Frontend

### Upload Retail Files
```bash
# On local - compress
tar -czf frontend.tar.gz src/ assets/ index.html sw.js manifest.json

# Upload to VPS
scp frontend.tar.gz user@your-vps-ip:/home/user/
```

### On VPS - Setup Retail Frontend
```bash
cd /var/www/craftera
mkdir -p retail
cd retail
tar -xzf ~/frontend.tar.gz

# Update API URL in store.js
sed -i "s|http://localhost:1337|https://api.craftera.co|g" src/js/store.js
sed -i "s|http://localhost:1337|https://api.craftera.co|g" src/js/views/*.js
```

### Serve with Nginx
```bash
nano /etc/nginx/sites-available/craftera-retail
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name craftera.co www.craftera.co;
    root /var/www/craftera/retail;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # PWA Support
    location /sw.js {
        add_header Service-Worker-Allowed "/";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:1337;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 6. SSL Certificate Setup

### Install Certbot
```bash
apt install -y certbot python3-certbot-nginx
```

### Get SSL Certificate
```bash
certbot --nginx -d craftera.co -d www.craftera.co -d api.craftera.co -d wholesale.craftera.com
```

### Auto-renewal
```bash
certbot renew --dry-run
```

## 7. Nginx Configuration for Subdomains

### B2B Frontend Config
```bash
nano /etc/nginx/sites-available/craftera-b2b
```

```nginx
server {
    listen 80;
    server_name wholesale.craftera.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Enable Sites
```bash
ln -s /etc/nginx/sites-available/craftera-retail /etc/nginx/sites-enabled/
ln -s /etc/nginx/sites-available/craftera-b2b /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

## 8. Process Management with PM2

### Monitor Processes
```bash
pm2 list
pm2 logs strapi-backend
pm2 logs b2b-frontend
```

### Auto-restart on boot
```bash
pm2 startup
pm2 save
```

## 9. Maintenance Commands

### Update Backend
```bash
cd /var/www/craftera/backend
git pull
npm install
npm run build
pm2 restart strapi-backend
```

### Update Frontend
```bash
cd /var/www/craftera/retail
# Upload new files
pm2 reload all
```

### Backup Database
```bash
pg_dump craftera_db > craftera_backup_$(date +%Y%m%d).sql
```

### Monitor Logs
```bash
# Strapi logs
pm2 logs strapi-backend

# B2B logs  
pm2 logs b2b-frontend

# Nginx logs
tail -f /var/log/nginx/error.log
```

## 10. Environment-Specific Changes Needed

### Update store.js for Production
```javascript
// In store.js, update getApiHost():
getApiHost() {
    // Priority 1: Manual environment overrides
    if (window.CRAFTERA_API_URL) return window.CRAFTERA_API_URL;
    if (window.ENV?.STRAPI_URL) return window.ENV.STRAPI_URL;
    
    // Priority 2: Production API (no localhost detection)
    return 'https://api.craftera.co';
}
```

### Update All View Files
```bash
# Run this on your LOCAL machine before deployment
find src/js/views -name "*.js" -exec sed -i 's|localhost:1337|api.craftera.co|g' {} +
```

## Security Checklist

- [ ] Firewall configured (ports 22, 80, 443 only)
- [ ] SSL certificates installed
- [ ] Strong passwords set
- [ ] Database backups configured
- [ ] PM2 monitoring setup
- [ ] Nginx security headers configured
- [ ] API rate limiting considered
- [ ] Regular updates planned

## URL Structure After Deployment

- **Main Retail**: https://craftera.co
- **API Backend**: https://api.craftera.co  
- **B2B Portal**: https://wholesale.craftera.com
- **Strapi Admin**: https://api.craftera.co/admin

## Troubleshooting

### Check if services are running:
```bash
pm2 status
netstat -tlnp | grep -E '1337|3000|80|443'
```

### Restart all services:
```bash
pm2 restart all
systemctl restart nginx
```

### Check error logs:
```bash
pm2 logs --err
tail -f /var/log/nginx/error.log
```

## Cost Estimate

- **VPS**: $5-20/month (DigitalOcean, Linode, Vultr)
- **Domain**: $10-15/year
- **SSL**: FREE (Let's Encrypt)
- **Total**: ~$15-35/month

## Quick Deploy Command

Once setup, this single command updates everything:
```bash
cd /var/www/craftera/backend && git pull && npm install && npm run build && pm2 restart strapi-backend && cd ../retail && pm2 reload all && echo "Deployment complete!"
```
