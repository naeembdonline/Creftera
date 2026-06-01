const strapi = require('@strapi/strapi');

strapi({ serveAdminPanel: false }).start().then(async (app) => {
  try {
    const products = await app.entityService.findMany('api::product.product');
    
    for (const p of products) {
      let newSlug = p.slug;
      if (p.slug === 'handwoven-rattan-rounded-mirror') newSlug = 'brass-mirror';
      else if (p.slug === 'wabi-sabi-ceramic-vase') newSlug = 'ceramic-vase';
      else if (p.slug === 'organic-bamboo-pendant-light') newSlug = 'pendant-light';

      await app.entityService.update('api::product.product', p.id, {
        data: {
          slug: newSlug
        }
      });
      console.log(`Updated slug for: ${p.name} to ${newSlug}`);
    }
    
    console.log("Slug update complete.");
    process.exit(0);
  } catch (err) {
    console.error("Error during update:", err);
    process.exit(1);
  }
});
