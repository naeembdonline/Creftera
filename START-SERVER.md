# Craftera - Development Server Startup Guide

## 🚀 Quick Start Commands

### 1. Retail PWA (Main Site) - Port 8000
```bash
# Using Python 3:
python -m http.server 8000

# Or using PHP:
php -S localhost:8000

# Then open: http://localhost:8000
```

### 2. B2B Frontend (Next.js) - Port 3000
```bash
cd b2b-frontend
npm install
npm run dev

# Then open: http://localhost:3000
```

### 3. Strapi Backend - Port 1337
```bash
cd strapi-backend
npm install
npm run develop

# Then open: http://localhost:1337/admin
```

---

## 📋 Troubleshooting

### Problem: "npm command not found"
**Solution:** Install Node.js from https://nodejs.org/

### Problem: "Port already in use"
**Solution:**
```bash
# Kill process on port 8000
npx kill-port 8000

# Kill process on port 3000
npx kill-port 3000

# Kill process on port 1337
npx kill-port 1337
```

### Problem: "Page not found"
**Solution:** Make sure you're in the correct directory and the server is running

---

## 🔗 Access URLs After Starting

| Application | URL |
|--------------|-----|
| Retail PWA | http://localhost:8000 |
| B2B Portal | http://localhost:3000 |
| Strapi Admin | http://localhost:1337/admin |
| Strapi API | http://localhost:1337 |

---

## 💡 Tips

1. **Start Retail PWA first** - This is your main site
2. **Then start Strapi backend** - Required for data
3. **Then start B2B frontend** - For wholesale portal

Need help? Run these commands in your terminal one by one.
