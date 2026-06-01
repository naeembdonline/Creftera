// Simple test for API connection and product loading
const testApi = async () => {
  // Simulate browser hostname detection
  const hostname = 'localhost'; // This simulates window.location.hostname
  let apiHost;

  // Priority 1: Automatic localhost detection
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
    apiHost = 'http://localhost:1337';
  } else {
    apiHost = 'https://api.craftera.co';
  }

  console.log('Testing API connection to:', apiHost);

  try {
    const response = await fetch(`${apiHost}/api/products?populate=*`);
    console.log('Response status:', response.status);

    if (response.ok) {
      const json = await response.json();
      console.log('✅ API Success! Total products:', json.data?.length || 0);

      // Check first product structure
      if (json.data && json.data.length > 0) {
        const firstProduct = json.data[0];
        console.log('First product:', firstProduct.attributes?.name);
        console.log('Has defaultImage:', firstProduct.attributes?.defaultImage ? 'Yes' : 'No');
        console.log('Has hoverImage:', firstProduct.attributes?.hoverImage ? 'Yes' : 'No');
      }

      return json;
    } else {
      console.error('❌ API Error:', response.status, response.statusText);
      return null;
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    return null;
  }
};

// Run the test
testApi().then(data => {
  if (data) {
    console.log('✅ Test completed successfully!');
  } else {
    console.log('❌ Test failed!');
  }
  process.exit(data ? 0 : 1);
});
