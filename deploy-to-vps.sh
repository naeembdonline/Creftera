#!/bin/bash

echo "🚀 Craftera VPS Deployment Script"
echo "====================================="
echo ""

# Configuration
VPS_USER="root"
VPS_IP="your-vps-ip-here"
VPS_PATH="/var/www/craftera"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}⚠️  IMPORTANT: Update the VPS_USER and VPS_IP in this script!${NC}"
echo ""

read -p "Have you updated the VPS credentials? (y/n): " confirmed
if [ "$confirmed" != "y" ]; then
    echo -e "${RED}❌ Please update the credentials first${NC}"
    exit 1
fi

echo -e "${GREEN}📦 Step 1: Preparing files for upload...${NC}"

# Create temporary directory for packaging
TEMP_DIR=$(mktemp -d)
echo "Created temp directory: $TEMP_DIR"

# Package Backend
echo -e "${GREEN}📦 Packaging Backend...${NC}"
tar -czf "$TEMP_DIR/backend.tar.gz" backend/

# Package B2B Frontend
echo -e "${GREEN}📦 Packaging B2B Frontend...${NC}"
tar -czf "$TEMP_DIR/b2b-frontend.tar.gz" b2b-frontend/

# Package Retail Frontend
echo -e "${GREEN}📦 Packaging Retail Frontend...${NC}"
mkdir -p "$TEMP_DIR/retail"
cp -r src assets index.html sw.js manifest.json "$TEMP_DIR/retail/"
tar -czf "$TEMP_DIR/retail.tar.gz" -C "$TEMP_DIR" retail/

echo -e "${GREEN}✅ Files packaged successfully!${NC}"
echo ""

# Upload to VPS
echo -e "${GREEN}📤 Step 2: Uploading to VPS...${NC}"
echo "Uploading to $VPS_USER@$VPS_IP:$VPS_PATH"

# Create directory on VPS
ssh "$VPS_USER@$VPS_IP" "mkdir -p $VPS_PATH"

# Upload files
scp "$TEMP_DIR/backend.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"
scp "$TEMP_DIR/b2b-frontend.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"
scp "$TEMP_DIR/retail.tar.gz" "$VPS_USER@$VPS_IP:$VPS_PATH/"

echo -e "${GREEN}✅ Upload complete!${NC}"
echo ""

# Extract on VPS
echo -e "${GREEN}📂 Step 3: Extracting files on VPS...${NC}"
ssh "$VPS_USER@$VPS_IP" << ENDSSH
cd $VPS_PATH
echo "Extracting backend..."
tar -xzf backend.tar.gz
echo "Extracting B2B frontend..."
tar -xzf b2b-frontend.tar.gz
echo "Extracting retail frontend..."
mkdir -p retail
tar -xzf retail.tar.gz
echo "Cleaning up archives..."
rm -f *.tar.gz
echo "✅ Files extracted successfully"
ENDSSH

echo -e "${GREEN}✅ Deployment files uploaded and extracted!${NC}"
echo ""

# Cleanup
rm -rf "$TEMP_DIR"
echo "🧹 Cleaned up temporary files"

echo ""
echo -e "${GREEN}🎉 Next Steps:${NC}"
echo "1. SSH into VPS: ssh $VPS_USER@$VPS_IP"
echo "2. Follow the VPS Deployment Guide for setup instructions"
echo "3. Install dependencies and start services"
echo "4. Configure SSL certificates"
echo ""
echo -e "${YELLOW}📖 Check vps-deployment-guide.md for detailed setup instructions${NC}"