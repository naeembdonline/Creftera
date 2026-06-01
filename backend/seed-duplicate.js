const strapi = require('@strapi/strapi');

async function run() {
  const app = await strapi().load();
  
  console.log('Fetching existing products to duplicate...');
  
  const existingProducts = await app.db.query('api::product.product').findMany({
    populate: ['category', 'colors', 'sizes', 'custom']
  });

  if (existingProducts.length === 0) {
    console.log('No existing products found.');
    process.exit(0);
  }

  const categories = await app.db.query('api::category.category').findMany();
  
  if (categories.length === 0) {
    console.log('No categories found.');
    process.exit(0);
  }

  let count = 1;

  // We want to create enough products to test pagination (e.g. at least 15)
  // Let's create 3 duplicates for each existing product
  for (const product of existingProducts) {
    for (let i = 1; i <= 3; i++) {
      // Pick a random category
      const randomCat = categories[Math.floor(Math.random() * categories.length)];
      
      const newProductData = {
        name: `${product.name} (Variant ${i})`,
        slug: `${product.slug}-v${i}`,
        description: `This is a duplicated testing product for pagination. ${product.description}`,
        price: product.price,
        stock: Math.floor(Math.random() * 50) + 1,
        isNew: i === 1,
        images: product.images, // Reusing same image array
        category: randomCat.id,
        colors: product.colors.map(c => ({ name: c.name, code: c.code })),
        sizes: product.sizes.map(s => ({ value: s.value })),
        custom: product.custom ? { wood: product.custom.wood, finish: product.custom.finish } : null,
        seoTitle: `${product.name} Variant ${i} - Craftera`,
        metaDescription: `Test description for ${product.name} variant ${i}.`
      };

      try {
        await app.db.query('api::product.product').create({
          data: newProductData
        });
        console.log(`Created duplicated product: ${newProductData.name} in category ${randomCat.name}`);
        count++;
      } catch (err) {
        console.error(`Failed to create ${newProductData.name}:`, err.message);
      }
    }
  }

  console.log(`\nSuccessfully created ${count - 1} duplicated products for pagination testing.`);
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
