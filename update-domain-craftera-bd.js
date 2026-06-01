// Domain Configuration Update for craftera.bd
const fs = require('fs');
const path = require('path');

console.log('🌐 Updating domain configuration to craftera.bd...');

const DOMAIN_CONFIG = {
  production: 'https://craftera.bd',
  api: 'https://api.craftera.bd',
  b2b: 'https://wholesale.craftera.bd',
  www: 'https://www.craftera.bd'
};

// Files to update
const filesToUpdate = [
  'src/js/store.js',
  'src/js/views/HomeView.js',
  'src/js/views/BlogView.js',
  'src/js/views/AdminDashboardView.js',
  'src/js/views/ProductView.js'
];

filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, file);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${file}`);
    return;
  }

  console.log(`📝 Updating ${file}...`);

  let content = fs.readFileSync(filePath, 'utf8');
  const originalContent = content;

  // Replace old domain references with craftera.bd
  content = content.replace(/https:\/\/api\.craftera\.co/g, DOMAIN_CONFIG.api);
  content = content.replace(/https:\/\/craftera\.co/g, DOMAIN_CONFIG.production);
  content = content.replace(/https:\/\/wholesale\.craftera\.com/g, DOMAIN_CONFIG.b2b);

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log(`   ✅ Updated domain references in ${file}`);
  } else {
    console.log(`   ℹ️  No domain changes needed in ${file}`);
  }
});

// Create domain configuration file for reference
const domainConfigContent = `# Domain Configuration - Craftera.bd

## Production URLs
- **Main Site**: https://craftera.bd
- **API Backend**: https://api.craftera.bd
- **B2B Portal**: https://wholesale.craftera.bd
- **Strapi Admin**: https://api.craftera.bd/admin

## Domain Redirects
- www.craftera.bd → craftera.bd
- craftera.co → craftera.bd
- api.craftera.co → api.craftera.bd
- wholesale.craftera.com → wholesale.craftera.bd

## SSL Certificates
Need SSL certificates for:
- craftera.bd
- www.craftera.bd
- api.craftera.bd
- wholesale.craftera.bd

## Nginx Configuration
Update Nginx configs to use new domains:
server {
    listen 80;
    server_name craftera.bd www.craftera.bd;
    return 301 https://craftera.bd$request_uri;
}
`;

fs.writeFileSync(path.join(__dirname, 'DOMAIN-CONFIG.md'), domainConfigContent);

console.log('\n✅ Domain configuration updated to craftera.bd!');
console.log('\n📋 Domain URLs:');
console.log(`   - Main Site: ${DOMAIN_CONFIG.production}`);
console.log(`   - API: ${DOMAIN_CONFIG.api}`);
console.log(`   - B2B: ${DOMAIN_CONFIG.b2b}`);
console.log('\n📖 Domain configuration saved to DOMAIN-CONFIG.md');
