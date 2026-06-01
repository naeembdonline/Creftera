#!/bin/bash

# ============================================================================
# Craftera VPS Deployment Script
# ============================================================================
# This script automates the complete VPS deployment process
# Usage: ./deploy-to-craftera-vps.sh
# ============================================================================

set -e  # Exit on any error

# VPS Configuration
VPS_USER="root"
VPS_IP="your-vps-ip"  # USER NEEDS TO UPDATE THIS
VPS_PATH="/var/www/craftera"
DOMAIN="craftera.co"
API_DOMAIN="api.craftera.co"
B2B_DOMAIN="wholesale.craftera.co"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🚀 Craftera VPS Deployment${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if user has updated the VPS IP
if [ "$VPS_IP" = "your-vps-ip" ]; then
    echo -e "${RED}❌ Please update VPS_IP in this script first!${NC}"
    echo "Edit line 10: VPS_IP=\"your-actual-vps-ip\""
    exit 1
fi

echo -e "${YELLOW}📋 Deployment Configuration:${NC}"
echo "  VPS: $VPS_USER@$VPS_IP"
echo "  Domain: $DOMAIN"
echo "  API Domain: $API_DOMAIN"
echo "  B2B Domain: $B2B_DOMAIN"
echo ""

read -p "Continue with deployment? (y/n): " confirm
if [ "$confirm" != "y" ]; then
    echo "Deployment cancelled."
    exit 0
fi

echo -e "${GREEN}🚀 Starting deployment...${NC}"
echo ""

# ========================================================================
# PHASE 1: PREPARATION
# ========================================================================

echo -e "${BLUE}[1/6] 📦 Preparing files for upload...${NC}"

# Create temp directory
TEMP_DIR=$(mktemp -d)
echo "  Created temp directory: $TEMP_DIR"

# Prepare production files
echo "  Preparing production code..."
node prepare-for-production.js

# Package Backend
echo "  Packaging backend..."
tar -czf "$TEMP_DIR/backend.tar.gz" backend/ --exclude=node_modules --exclude=.tmp --exclude=build

# Package B2B Frontend
echo "  Packaging B2B frontend..."
tar -czf "$TEMP_DIR/b2b-frontend.tar.gz" b2b-frontend/ --exclude=node_modules --exclude=.next --exclude=build

# Package Retail Frontend
echo "  Packaging retail frontend..."
mkdir -p "$TEMP_DIR/retail"
cp -r src assets index.html sw.js manifest.json "$TEMP_DIR/retail/"
tar -czf "$TEMP_DIR/retail.tar.gz" -C "$TEMP_DIR" retail/

echo -e "${GREEN}  ✅ Files packaged successfully${NC}"
echo ""

# ========================================================================
# PHASE 2: VPS CONNECTION & SETUP
# ========================================================================

echo -e "${BLUE}[2/6] 🔌 Connecting to VPS...${NC}"

# Test SSH connection
if ! ssh -o ConnectTimeout=10 "$VPS_USER@$VPS_IP" "echo 'VPS connection successful'" 2>/dev/null; then
    echo -e "${RED}  ❌ Cannot connect to VPS${NC}"
    echo "  Please check:"
    echo "  1. VPS IP is correct: $VPS_IP"
    echo "  2. VPS is running and accessible"
    echo "  3. SSH port 22 is open"
    exit 1
fi

echo -e "${GREEN}  ✅ VPS connection successful${NC}"
echo ""

# ========================================================================
# PHASE 3: UPLOAD FILES
# ========================================================================

echo -e "${BLUE}[3/6] 📤 Uploading files to VPS...${NC}"

# Create directory on VPS
ssh "$VPS_USER@$VPS_IP" "mkdir -p $VPS_PATH"

# Upload archives
echo "  Uploading backend (~100MB)..."
scp "$TEMP_DIR/backend.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"

echo "  Uploading B2B frontend (~50MB)..."
scp "$TEMP_DIR/b2b-frontend.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"

echo "  Uploading retail frontend (~30MB)..."
scp "$TEMP_DIR/retail.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"

echo -e "${GREEN}  ✅ Upload complete${NC}"
echo ""

# ========================================================================
# PHASE 4: VPS SETUP
# ========================================================================

echo -e "${BLUE}[4/6] 🔧 Setting up VPS environment...${NC}"

# Run VPS setup commands
ssh "$VPS_USER@$VPS_IP" << 'ENDSSH'
set -e

echo "  Updating system..."
apt update && apt upgrade -y

echo "  Installing dependencies..."
apt install -y curl git nginx sqlite3 ufw

echo "  Installing Node.js 18..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
fi

echo "  Installing PM2..."
npm install -g pm2

echo "  Setting up firewall..."
ufw allow 22
ufw allow 80
ufw allow 443
ufw --force enable

echo "  Creating project directory..."
mkdir -p /var/www/craftera

ENDSSH

echo -e "${GREEN}  ✅ VPS environment ready${NC}"
echo ""

# ========================================================================
# PHASE 5: EXTRACT & INSTALL
# ========================================================================

echo -e "${BLUE}[5/6] 📂 Installing applications...${NC}"

ssh "$VPS_USER@$VPS_IP" << 'ENDSSH'
set -e
cd /var/www/craftera

echo "  Extracting backend..."
tar -xzf backend.tar.gz
cd backend
npm install
npm run build

echo "  Starting Strapi backend..."
pm2 start npm --name "strapi-backend" -- start

echo "  Setting up B2B frontend..."
cd /var/www/craftera
tar -xzf b2b-frontend.tar.gz
cd b2b-frontend
npm install
npm run build
pm2 start npm --name "b2b-frontend" -- start

echo "  Setting up retail frontend..."
cd /var/www/craftera
tar -xzf retail.tar.gz
rm -f retail.tar.gz

echo "  Saving PM2 configuration..."
pm2 save
pm2 startup

echo "  Cleaning up..."
cd /var/www/craftera
rm -f *.tar.gz

ENDSSH

echo -e "${GREEN}  ✅ Applications installed${NC}"
echo ""

# ========================================================================
# PHASE 6: NGINX CONFIGURATION
# ========================================================================

echo -e "${BLUE}[6/6] 🌐 Configuring web server...${NC}"

# Create Nginx configuration
ssh "$VPS_USER@$VPS_IP" << 'ENDSSH'
set -e

# Main site configuration
cat > /etc/nginx/sites-available/craftera-main << 'NGINX'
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

    location / {
        try_files $uri $uri/ /index.html;
    }
}
NGINX

# B2B frontend configuration
cat > /etc/nginx/sites-available/craftera-b2b << 'NGINX'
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
NGINX

# API subdomain configuration
cat > /etc/nginx/sites-available/craftera-api << 'NGINX'
server {
    listen 80;
    server_name api.craftera.co;

    location / {
        proxy_pass http://localhost:1337;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

# Enable sites
ln -sf /etc/nginx/sites-available/craftera-main /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/craftera-b2b /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/craftera-api /etc/nginx/sites-enabled/

# Test Nginx configuration
nginx -t

# Reload Nginx
systemctl reload nginx

ENDSSH

echo -e "${GREEN}  ✅ Nginx configured${NC}"
echo ""

# ========================================================================
# CLEANUP
# ========================================================================

echo -e "${BLUE}🧹 Cleaning up temporary files...${NC}"
rm -rf "$TEMP_DIR"
echo -e "${GREEN}  ✅ Cleanup complete${NC}"
echo ""

# ========================================================================
# DEPLOYMENT SUMMARY
# ========================================================================

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 Deployment Successful!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "1. SSH into VPS: ssh $VPS_USER@$VPS_IP"
echo "2. Check services: pm2 status"
echo "3. Setup SSL: certbot --nginx -d $DOMAIN -d www.$DOMAIN -d $API_DOMAIN -d $B2B_DOMAIN"
echo "4. Check sites:"
echo "   - Retail: https://$DOMAIN"
echo "   - API: https://$API_DOMAIN"
echo "   - B2B: https://$B2B_DOMAIN"
echo ""
echo -e "${YELLOW}📖 Check vps-deployment-guide.md for detailed setup${NC}"
echo ""

# Optional: Show live status
read -p "Would you like to check service status now? (y/n): " check_status
if [ "$check_status" = "y" ]; then
    echo "Checking service status..."
    ssh "$VPS_USER@$VPS_IP" "pm2 status && systemctl status nginx"
fi