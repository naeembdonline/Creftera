// Test image URL generation
const testImageUrls = async () => {
  try {
    const apiHost = 'http://localhost:1337';
    const response = await fetch(`${apiHost}/api/products?populate=*`);
    const data = await response.json();

    if (data.data && data.data.length > 0) {
      const product = data.data[0].attributes;

      console.log('=== Image URL Test ===');
      console.log('Product:', product.name);
      console.log('\nRaw API Data:');
      console.log('defaultImage:', JSON.stringify(product.defaultImage, null, 2));

      // Simulate the URL generation logic
      const getOptimizedUrl = (imageField) => {
        if (!imageField) return null;

        // Handle direct URL string (rare fallback)
        if (typeof imageField === 'string') {
          return imageField.startsWith('http') ? imageField : `${apiHost}${imageField}`;
        }

        // Handle Strapi media object with attributes
        const media = imageField.attributes || imageField;

        // Priority 1: Small format (best performance for thumbnails/cards)
        if (media.formats?.small?.url) {
          const url = media.formats.small.url;
          return url.startsWith('http') ? url : `${apiHost}${url}`;
        }

        // Priority 2: Medium format (good balance)
        if (media.formats?.medium?.url) {
          const url = media.formats.medium.url;
          return url.startsWith('http') ? url : `${apiHost}${url}`;
        }

        // Priority 3: Large format
        if (media.formats?.large?.url) {
          const url = media.formats.large.url;
          return url.startsWith('http') ? url : `${apiHost}${url}`;
        }

        // Priority 4: Original URL (fallback if no formats available)
        if (media.url) {
          const url = media.url;
          return url.startsWith('http') ? url : `${apiHost}${url}`;
        }

        return null;
      };

      const defaultImg = getOptimizedUrl(product.defaultImage);
      console.log('\nGenerated URL:', defaultImg);

      // Test if the URL is accessible
      if (defaultImg) {
        console.log('\nTesting URL accessibility...');
        try {
          const imgResponse = await fetch(defaultImg, { method: 'HEAD' });
          console.log('URL Status:', imgResponse.ok ? '✅ ACCESSIBLE' : '❌ FAILED');
          console.log('HTTP Status:', imgResponse.status);
        } catch (error) {
          console.log('URL Test Failed:', error.message);
        }
      }

    } else {
      console.log('❌ No products found');
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }

  process.exit(0);
};

testImageUrls();
