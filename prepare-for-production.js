// Production preparation script
// Run this BEFORE deploying to VPS

const fs = require('fs');
const path = require('path');

console.log('🚀 Preparing Craftera for Production Deployment...\n');

const filesToUpdate = [
  'src/js/store.js',
  'src/js/views/HomeView.js',
  'src/js/views/BlogView.js',
  'src/js/views/AdminDashboardView.js',
  'src/js/views/ProductView.js',
  'src/js/views/CheckoutView.js'
];

filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, file);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${file}`);
    return;
  }

  console.log(`📝 Updating ${file}...`);

  let content = fs.readFileSync(filePath, 'utf8');

  // Replace localhost references with production API
  const originalContent = content;
  content = content.replace(/http:\/\/localhost:1337/g, 'https://api.craftera.co');
  content = content.replace(/window\.location\.hostname === 'localhost'/g, 'false /* Production */');

  // Only write if changed
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log(`   ✅ Updated: ${file}`);
  } else {
    console.log(`   ℹ️  No changes needed: ${file}`);
  }
});

console.log('\n✅ Production preparation complete!');
console.log('📋 Next steps:');
console.log('   1. Review changes in git');
console.log('   2. Test locally with production API URLs');
console.log('   3. Commit changes: git add . && git commit -m "Production deployment prep"');
console.log('   4. Deploy to VPS using the guide');
console.log('\n🔗 API URLs after deployment:');
console.log('   - Production API: https://api.craftera.co');
console.log('   - Main Site: https://craftera.co');
console.log('   - B2B Portal: https://wholesale.craftera.com');
