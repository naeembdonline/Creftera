# ✅ VPS Deployment Checklist

## Pre-Deployment (Local Machine)

### 1. Code Preparation
- [ ] Run production prep script: `node prepare-for-production.js`
- [ ] Test locally with production URLs
- [ ] Commit all changes to git
- [ ] Create backup of current local files

### 2. Get VPS Ready
- [ ] Purchase VPS (DigitalOcean/Linode/Vultr - $5-20/month)
- [ ] Get domain name (Namecheap/GoDaddy - ~$10/year)
- [ ] Point domain A records to VPS IP:
  ```
  @     -> VPS_IP
  www   -> VPS_IP
  api   -> VPS_IP
  wholesale -> VPS_IP
  ```

### 3. File Organization
- [ ] Backend files ready in `/backend/` folder
- [ ] B2B files ready in `/b2b-frontend/` folder
- [ ] Retail files ready in `/`, `/src/`, `/assets/` folders

## VPS Setup (First Time)

### 4. Connect to VPS
```bash
ssh root@your-vps-ip
```

### 5. Initial System Setup
```bash
# Update system
apt update && apt upgrade -y

# Install essentials
apt install -y git curl nginx ufw

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Setup firewall
ufw allow 22    # SSH
ufw allow 80    # HTTP
ufw allow 443   # HTTPS
ufw --force enable
```

### 6. Create Project Directory
```bash
mkdir -p /var/www/craftera
cd /var/www/craftera
```

## Deployment Steps

### 7. Upload Files to VPS
```bash
# From your local machine:
# Upload Backend
scp -r backend user@your-vps-ip:/var/www/craftera/

# Upload B2B Frontend  
scp -r b2b-frontend user@your-vps-ip:/var/www/craftera/

# Upload Retail Frontend
scp -r src assets index.html sw.js manifest.json user@your-vps-ip:/var/www/craftera/retail/
```

### 8. Setup Database (Optional)
```bash
# Use SQLite (default) or PostgreSQL for production
apt install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

sudo -u postgres psql
CREATE DATABASE craftera_db;
CREATE USER craftera_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE craftera_db TO craftera_user;
\q
```

### 9. Install & Start Backend
```bash
cd /var/www/craftera/backend
npm install
cp .env .env.production
# Edit .env.production with production settings
npm run build
pm2 start npm --name "strapi-backend" -- start
pm2 save
pm2 startup
```

### 10. Install & Start B2B Frontend
```bash
cd /var/www/craftera/b2b-frontend
npm install
npm run build
pm2 start npm --name "b2b-frontend" -- start
pm2 save
```

### 11. Setup Nginx
```bash
# Main site config
nano /etc/nginx/sites-available/craftera-main
```

Paste config from deployment guide, then:
```bash
ln -s /etc/nginx/sites-available/craftera-main /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

### 12. Setup SSL Certificate
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d craftera.co -d www.craftera.co -d api.craftera.co -d wholesale.craftera.com
```

## Post-Deployment

### 13. Verify Everything
```bash
# Check services
pm2 status
systemctl status nginx

# Check URLs
curl https://craftera.co
curl https://api.craftera.co/api/products
curl https://wholesale.craftera.com
```

### 14. Monitor Logs
```bash
# Backend logs
pm2 logs strapi-backend

# B2B logs
pm2 logs b2b-frontend

# Nginx logs
tail -f /var/log/nginx/error.log
```

## URL Structure After Deployment

| Service | URL |
|---------|-----|
| Retail Frontend | https://craftera.co |
| API Backend | https://api.craftera.co |
| Strapi Admin | https://api.craftera.co/admin |
| B2B Portal | https://wholesale.craftera.com |

## Important Notes

⚠️ **Security:**
- Use strong passwords
- Keep system updated
- Configure regular backups
- Monitor logs regularly

⚠️ **Performance:**
- Enable caching
- Use CDN for static files
- Optimize images
- Monitor resource usage

⚠️ **Maintenance:**
- Regular security updates
- Database backups
- SSL renewal (automatic with Let's Encrypt)
- Log rotation

## Quick Reference Commands

```bash
# Update backend
cd /var/www/craftera/backend && git pull && npm install && npm run build && pm2 restart strapi-backend

# Restart all services
pm2 restart all && systemctl reload nginx

# Check status
pm2 status && systemctl status nginx

# View logs
pm2 logs --lines 50
```

## Cost Breakdown (Monthly)

- VPS (2GB RAM): $5-20
- Domain: $1-2 (amortized yearly cost)
- SSL: FREE (Let's Encrypt)
- **Total: $6-22/month**
