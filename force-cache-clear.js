// Cache-busting solution - add this to your HTML
console.log('=== Cache-Busting Solution ===');

// Method 1: Add cache-busting to critical requests
const originalFetch = window.fetch;
window.fetch = function(...args) {
  const url = args[0];
  if (typeof url === 'string' && url.includes('/uploads/')) {
    // Add cache busting parameter for images
    const separator = url.includes('?') ? '&' : '?';
    args[0] = `${url}${separator}v=${Date.now()}`;
    console.log('Cache-busting image URL:', args[0]);
  }
  return originalFetch.apply(this, args);
};

// Method 2: Force reload of product images
window.addEventListener('load', () => {
  setTimeout(() => {
    const images = document.querySelectorAll('img.product-img');
    console.log('Found', images.length, 'product images');

    images.forEach((img, index) => {
      if (img.complete && img.naturalHeight === 0) {
        console.log(`Image ${index} failed to load, reloading...`);
        const originalSrc = img.src;
        img.src = ''; // Clear
        setTimeout(() => {
          img.src = originalSrc + '?v=' + Date.now();
        }, 100);
      } else if (img.complete) {
        console.log(`Image ${index} loaded successfully:`, img.src);
      } else {
        img.addEventListener('load', () => {
          console.log(`Image ${index} loaded (delayed):`, img.src);
        });
        img.addEventListener('error', () => {
          console.error(`Image ${index} failed:`, img.src);
        });
      }
    });
  }, 2000);
});

console.log('Cache-busting initialized. Refresh page to apply.');
