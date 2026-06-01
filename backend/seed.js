const strapi = require('@strapi/strapi');

strapi({ serveAdminPanel: false }).start().then(async (app) => {
  try {
    console.log("Starting Data Migration...");

    // 1. Create Categories mapping
    const categories = ['decor', 'lighting', 'ceramics', 'baskets', 'trays', 'wooden'];
    const categoryMap = {}; // slug -> id

    for (const cat of categories) {
      // check if exists
      const existing = await app.entityService.findMany('api::category.category', { filters: { slug: cat } });
      if (existing && existing.length > 0) {
        categoryMap[cat] = existing[0].id;
      } else {
        const newCat = await app.entityService.create('api::category.category', {
          data: {
            name: cat.charAt(0).toUpperCase() + cat.slice(1),
            slug: cat
          }
        });
        categoryMap[cat] = newCat.id;
        console.log(`Created Category: ${cat}`);
      }
    }

    // 2. Migrate Products
    const products = await app.entityService.findMany('api::product.product');
    
    for (const p of products) {
      // old category was just a string
      const catSlug = (p.category || 'decor').toLowerCase();
      const catId = categoryMap[catSlug] || categoryMap['decor'];

      // map old JSON options to components
      let newColors = [];
      let newSizes = [];

      if (p.options) {
        if (p.options.colors) {
          newColors = p.options.colors.map(c => ({ name: c.name, code: c.code || '#000000' }));
        }
        if (p.options.sizes) {
          newSizes = p.options.sizes.map(s => ({ name: s }));
        }
      }

      await app.entityService.update('api::product.product', p.id, {
        data: {
          categoryRef: catId,
          seoTitle: `Buy Premium ${p.name} | Craftera Wholesale`,
          metaDescription: p.description ? p.description.substring(0, 150) + '...' : `Shop premium sustainable ${p.name} at Craftera.`,
          colors: newColors,
          sizes: newSizes
        }
      });
      console.log(`Migrated Product: ${p.name}`);
    }
    
    console.log("Migration complete.");
    process.exit(0);
  } catch (err) {
    console.error("Error during migration:", err);
    process.exit(1);
  }
});
