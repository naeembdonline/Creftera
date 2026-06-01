const CACHE_NAME = 'craftera-cache-v1.0.3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './src/css/styles.css',
  './src/js/app.js',
  './src/js/store.js',
  './src/js/views/HomeView.js',
  './src/js/views/ProductView.js',
  './src/js/views/CheckoutView.js',
  './src/js/views/B2BView.js',
  './src/js/components/CustomizerModal.js',
  './src/js/components/CartModal.js',
  './src/js/components/NotificationCenter.js',
  './src/js/components/BundleModal.js',
  './assets/icons/icon.png',
  './assets/images/vase.png',
  './assets/images/vase-400.webp',
  './assets/images/vase-400.avif',
  './assets/images/vase-800.webp',
  './assets/images/vase-800.avif',
  './assets/images/lamp.png',
  './assets/images/lamp-400.webp',
  './assets/images/lamp-400.avif',
  './assets/images/lamp-800.webp',
  './assets/images/lamp-800.avif',
  './assets/images/mirror.png',
  './assets/images/mirror-400.webp',
  './assets/images/mirror-400.avif',
  './assets/images/mirror-800.webp',
  './assets/images/mirror-800.avif',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Install Service Worker and cache all essential static files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching static resources');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - Cache-first with network fallback for assets, network-first for index/routing
self.addEventListener('fetch', (event) => {
  // Only intercept HTTP/S GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // If fetching local assets or images, use cache first, fallback to network
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        // Fetch from network and dynamically cache new assets
        return fetch(event.request).then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
            trimCache(CACHE_NAME, 30); // Keep max 30 dynamic images
          });
          return response;
        }).catch(() => {
          // If offline and request is HTML, return the cached index page
          if (event.request.headers.get('accept').includes('text/html')) {
            return caches.match('./index.html');
          }
        });
      })
    );
  } else {
    // External resources (fonts, cdns): cache first
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        }).catch(() => fetch(event.request)); // retry network
      })
    );
  }
});

// Handle mock Push Notifications
self.addEventListener('push', (event) => {
  let data = { title: 'Craftera Restock Alert', body: 'A curated item you viewed is back in stock!' };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Craftera Alert', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: 'assets/icons/icon.png',
    badge: 'assets/icons/icon.png',
    vibrate: [100, 50, 100],
    data: {
      url: self.location.origin + '/#/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle click on Push Notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus existing tab if open, otherwise launch a new one
      for (let client of windowClients) {
        if (client.url === event.notification.data.url && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(event.notification.data.url);
      }
    })
  );
});

// Asynchronous LRU Cache Eviction for dynamic images
function trimCache(cacheName, maxItems) {
  caches.open(cacheName).then((cache) => {
    cache.keys().then((keys) => {
      // Filter for image requests to avoid pruning scripts or assets
      const imageKeys = keys.filter((request) => {
        const url = request.url;
        return url.match(/\.(png|webp|avif|jpg|jpeg|gif|ico)$/i) || url.includes('/assets/images/');
      });

      if (imageKeys.length > maxItems) {
        console.log('[Service Worker] Pruning oldest dynamic image from cache:', imageKeys[0].url);
        cache.delete(imageKeys[0]).then(() => trimCache(cacheName, maxItems));
      }
    });
  });
}
