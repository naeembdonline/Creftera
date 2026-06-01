#!/bin/bash

echo "🔍 Checking Current VPS Status..."
echo "================================"

VPS_IP="72.60.234.138"
VPS_USER="root"

echo "Connecting to $VPS_USER@$VPS_IP..."
echo ""

ssh "$VPS_USER@$VPS_IP" << 'ENDSSH'

echo "📁 CURRENT VPS CONTENTS:"
echo "========================="
ls -la /var/www/

echo ""
echo "🚀 CURRENT RUNNING SERVICES:"
echo "=============================="
pm2 list

echo ""
echo "🌐 NGINX CONFIGURATIONS:"
echo "=========================="
nginx -T 2>&1 | grep -E "test|successful|error" | head -5

echo ""
echo "🔒 ACTIVE FIREWALL RULES:"
echo "========================="
ufw status

echo ""
echo "💾 DISK USAGE:"
echo "=============="
df -h

echo ""
echo "📊 MEMORY USAGE:"
echo "=============="
free -h

echo ""
echo "🌐 LISTENING PORTS:"
echo "=================="
netstat -tlnp | grep -E "80|443|3000|1337|8080" | head -10

ENDSSH

echo ""
echo "✅ VPS Status Check Complete"
echo ""
echo "📋 Next Steps:"
echo "1. Review the output above"
echo "2. Decide on deployment approach:"
echo "   - Option A: Deploy to test directory (/var/www/craftera-test/)"
echo "   - Option B: Backup current contents, then deploy"
echo "   - Option C: Deploy to different VPS"
echo ""
echo "Check safe-deployment-instructions.md for detailed guidance"