// Debug product data processing
const debugProductProcessing = async () => {
  try {
    // Import store to see how it processes products
    const apiHost = 'http://localhost:1337';
    const response = await fetch(`${apiHost}/api/products?populate=*`);
    const json = await response.json();
    const rawList = json.data || [];

    console.log('=== Product Processing Debug ===');
    console.log('Total products from API:', rawList.length);

    // Process first product like store.js does
    const item = rawList[0];
    const attrs = item.attributes || item;

    let defaultImg = '';
    let hoverImg = '';

    const getOptimizedUrl = (imageField) => {
      if (!imageField) return null;

      if (typeof imageField === 'string') {
        return imageField.startsWith('http') ? imageField : `${apiHost}${imageField}`;
      }

      const media = imageField.attributes || imageField;

      if (media.formats?.small?.url) {
        const url = media.formats.small.url;
        return url.startsWith('http') ? url : `${apiHost}${url}`;
      }

      if (media.formats?.medium?.url) {
        const url = media.formats.medium.url;
        return url.startsWith('http') ? url : `${apiHost}${url}`;
      }

      if (media.formats?.large?.url) {
        const url = media.formats.large.url;
        return url.startsWith('http') ? url : `${apiHost}${url}`;
      }

      if (media.url) {
        const url = media.url;
        return url.startsWith('http') ? url : `${apiHost}${url}`;
      }

      return null;
    };

    if (attrs.defaultImage) {
      defaultImg = getOptimizedUrl(attrs.defaultImage);
    }

    if (attrs.hoverImage) {
      hoverImg = getOptimizedUrl(attrs.hoverImage);
    }

    console.log('\nProduct:', attrs.name);
    console.log('Raw defaultImage:', JSON.stringify(attrs.defaultImage));
    console.log('Processed defaultImage URL:', defaultImg);
    console.log('Processed hoverImage URL:', hoverImg);

    // Check fallback logic
    if (!defaultImg) {
      console.log('❌ No default image - would use fallback');
    } else {
      console.log('✅ Has default image');
    }

    // Simulate what the frontend would see
    const frontendProduct = {
      id: attrs.slug || item.id,
      name: attrs.name,
      defaultImage: defaultImg,
      hoverImage: hoverImg || defaultImg
    };

    console.log('\n=== Frontend Product Object ===');
    console.log(JSON.stringify(frontendProduct, null, 2));

    // Check if this matches what store.getProducts() returns
    console.log('\n=== Expected HTML Output ===');
    console.log(`<img src="${frontendProduct.defaultImage}" alt="${frontendProduct.name}">`);

  } catch (error) {
    console.error('Debug failed:', error.message);
  }

  process.exit(0);
};

debugProductProcessing();
