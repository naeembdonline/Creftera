/* ==========================================================================
   Craftera Central State Store
   ========================================================================== */

const PRODUCTS = [];

const CURRENCIES = {
  BDT: { symbol: '৳', code: 'BDT', flag: '🇧🇩', name: 'Taka' },
  USD: { symbol: '$', code: 'USD', flag: '🇺🇸', name: 'US Dollar' },
  EUR: { symbol: '€', code: 'EUR', flag: '🇪🇺', name: 'Euro' }
};

// B2B Discount Tiers: trigger rates based on total units ordered in bulk
const B2B_DISCOUNT_TIERS = [
  { minQty: 5, discount: 0.10, label: '5+ Units: 10% Off' },
  { minQty: 10, discount: 0.15, label: '10+ Units: 15% Off' },
  { minQty: 25, discount: 0.25, label: '25+ Units: 25% Off' }
];

class CrafteraStore {
  constructor() {
    // Load state from local storage or set defaults (facilitates PWA offline persistence)
    this.state = {
      products: [],
      currentCurrency: localStorage.getItem('craftera_currency') || 'BDT',
      wishlist: JSON.parse(localStorage.getItem('craftera_wishlist')) || [],
      cart: JSON.parse(localStorage.getItem('craftera_cart')) || [],
      offline: !navigator.onLine
    };
    
    this.listeners = [];
    
    // Bind online/offline events
    window.addEventListener('online', () => this.setOfflineStatus(false));
    window.addEventListener('offline', () => this.setOfflineStatus(true));
  }

  // Observers register updates
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  // Automatic environment detection helper
  getApiHost() {
    // Priority 1: Automatic localhost detection
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
      return 'http://localhost:1337';
    }

    // Priority 2: Manual environment overrides
    if (window.CRAFTERA_API_URL) return window.CRAFTERA_API_URL;
    if (window.ENV?.STRAPI_URL) return window.ENV.STRAPI_URL;
    const localStorageHost = localStorage.getItem('craftera_api_host');
    if (localStorageHost) return localStorageHost;

    // Priority 3: Production fallback
    return 'https://api.craftera.bd';
  }

  // Load products from self-hosted Strapi CMS backend
  async loadProducts() {
    try {
      // Automatic environment detection with fallback
      const apiHost = this.getApiHost();
      console.log('[Store] Loading products from:', `${apiHost}/api/products?populate=*`);
      const response = await fetch(`${apiHost}/api/products?populate=*`);

      if (response.ok) {
        const json = await response.json();
        console.log('[Store] API Response received, products:', json.data?.length || 0);
        const rawList = json.data || [];
        const parsed = rawList.map(item => {
          const attrs = item.attributes || item;

          // Parse image URLs safely - prioritize Strapi's optimized formats for performance
          let defaultImg = '';
          let hoverImg = '';

          // Helper: get optimized image URL with fallback chain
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

          // New explicit image fields with optimized format priority
          if (attrs.defaultImage) {
            defaultImg = getOptimizedUrl(attrs.defaultImage);
          }

          if (attrs.hoverImage) {
            hoverImg = getOptimizedUrl(attrs.hoverImage);
          }

          // Legacy images array fallback
          if (!defaultImg && attrs.images && attrs.images.data) {
            const firstImage = attrs.images.data[0];
            const url = firstImage.attributes?.url || firstImage.url;
            defaultImg = url.startsWith('http') ? url : `${apiHost}${url}`;
            if (attrs.images.data[1]) {
              const secondImage = attrs.images.data[1];
              const url2 = secondImage.attributes?.url || secondImage.url;
              hoverImg = url2.startsWith('http') ? url2 : `${apiHost}${url2}`;
            }
          }

          // Fallback to placeholder images if no images found
          if (!defaultImg) {
            const productIdentifier = (attrs.slug || String(item.id)).toLowerCase();
            if (productIdentifier.includes('mirror') || productIdentifier.includes('brass')) {
              defaultImg = 'assets/images/mirror.png';
            } else if (productIdentifier.includes('lamp') || productIdentifier.includes('light') || productIdentifier.includes('pendant')) {
              defaultImg = 'assets/images/lamp.png';
            } else if (productIdentifier.includes('vase') || productIdentifier.includes('ceramic')) {
              defaultImg = 'assets/images/vase.png';
            } else if (productIdentifier.includes('chair')) {
              defaultImg = 'assets/images/chair.png';
            } else {
              defaultImg = 'assets/images/vase.png';
            }
            // Set hover image to default if not specified
            if (!hoverImg) {
              hoverImg = defaultImg;
            }
          }
          
          // Map new Strapi components to old options format for backward compatibility
          let parsedOptions = { sizes: ['Standard'], colors: [{ name: 'Default', code: '#FFFFFF' }] };

          // Safe size mapping with structural validation
          if (attrs.sizes && Array.isArray(attrs.sizes) && attrs.sizes.length > 0) {
            parsedOptions.sizes = attrs.sizes
              .map(s => s?.name || s || 'Standard')
              .filter(name => name && typeof name === 'string');
          }

          // Safe color mapping with structural validation
          if (attrs.colors && Array.isArray(attrs.colors) && attrs.colors.length > 0) {
            parsedOptions.colors = attrs.colors
              .map(c => {
                if (!c) return null;
                const name = c?.name || 'Default';
                const code = c?.code || '#CCCCCC';
                return { name, code };
              })
              .filter(color => color && color.name);
          } else if (attrs.options) {
            parsedOptions = attrs.options; // fallback to old json
          }

          // Multi-level category extraction with relational data handling
          let categorySlug = attrs.category || 'decor';

          // Level 1: Try direct category field
          if (attrs.category) {
            categorySlug = attrs.category;
          }

          // Level 2: Extract from relational categoryRef with proper data structure
          if (attrs.categoryRef?.data?.attributes?.slug) {
            categorySlug = attrs.categoryRef.data.attributes.slug;
          } else if (attrs.categoryRef?.data?.slug) {
            categorySlug = attrs.categoryRef.data.slug;
          } else if (attrs.categoryRef?.attributes?.slug) {
            categorySlug = attrs.categoryRef.attributes.slug;
          } else if (attrs.categoryRef?.slug) {
            categorySlug = attrs.categoryRef.slug;
          }

          // Level 3: Fallback to name attribute if slug not available
          if (categorySlug === 'decor' && attrs.categoryRef?.data?.attributes?.name) {
            categorySlug = attrs.categoryRef.data.attributes.name.toLowerCase().replace(/\s+/g, '-');
          } else if (categorySlug === 'decor' && attrs.categoryRef?.data?.name) {
            categorySlug = attrs.categoryRef.data.name.toLowerCase().replace(/\s+/g, '-');
          }

          return {
            id: attrs.slug || item.id,
            name: attrs.name,
            category: categorySlug,
            description: attrs.description,
            defaultImage: defaultImg,
            hoverImage: hoverImg || defaultImg,
            // Legacy images array for backward compatibility (map from new fields)
            images: [defaultImg, hoverImg].filter(Boolean),
            price: { BDT: attrs.price_bdt || 0, USD: attrs.price_usd || 0, EUR: attrs.price_eur || 0 },
            options: parsedOptions,
            stock: attrs.stock || 10,
            isNew: attrs.isNew || false,
            completeTheSet: attrs.completeTheSet || [],
            seoTitle: attrs.seoTitle || attrs.name,
            metaDescription: attrs.metaDescription || attrs.description,
            discountPercent: attrs.discountPercent || 0,
            // ERP Fields
            supplierName: attrs.supplierName || null,
            unitProductionCost: attrs.unitProductionCost || 0,
            restockThreshold: attrs.restockThreshold || 5,
            lastRestockDate: attrs.lastRestockDate || null,
            warehouseLocation: attrs.warehouseLocation || 'Dhaka-Main'
          };
        });

        console.log('[Store] Successfully parsed', parsed.length, 'products');

        // Store products even if parsing resulted in some items (not zero)
        if (parsed.length >= 0) {
          this.state.products = parsed;
          localStorage.setItem('craftera_products_cache', JSON.stringify(parsed));
          console.log('[Store] Products stored in state:', this.state.products.length);
        }
      }
    } catch (err) {
      console.warn('[Store] Failed to fetch products from backend API:', err);
      // Use NotificationCenter for better UX (will be imported dynamically)
      if (typeof window.NotificationCenter !== 'undefined') {
        window.NotificationCenter.show({
          title: 'Connection Error',
          message: 'Unable to load products. Please check your connection or try again later.',
          type: 'warning',
          duration: 5000
        });
      }
      // Fallback to cached products if available
      const cached = localStorage.getItem('craftera_products_cache');
      if (cached) {
        try {
          this.state.products = JSON.parse(cached);
          console.log('[Store] Loaded products from cache while offline.');
        } catch (parseErr) {
          console.error('[Store] Failed to parse cached products:', parseErr);
        }
      }
    }
    this.notify();
  }

  // Submit order details to Strapi CMS backend
  async submitOrder(orderDetails) {
    try {
      // Intercept for B2B clients before submission
      const b2bIntercepted = this.interceptCheckoutForB2B();
      if (b2bIntercepted) {
        return { b2bRedirect: true };
      }

      const apiHost = this.getApiHost();
      const response = await fetch(`${apiHost}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          data: {
            orderRef:        orderDetails.orderRef,
            customerName:    orderDetails.customerName,
            customerPhone:   orderDetails.customerPhone   || null,
            customerEmail:   orderDetails.customerEmail   || null,
            customerAddress: orderDetails.customerAddress || null,
            district:        orderDetails.district        || null,
            grandTotal:      orderDetails.grandTotalRaw   || 0,   // numeric BDT value
            orderType:       orderDetails.orderType       || 'cod',
            items:           orderDetails.items,
            notes:           orderDetails.notes           || null,
            // status defaults to 'pending' via schema — no need to send it
          }
        })
      });

      if (response.ok) {
        console.log('[Store] Order saved to backend successfully.');
        return true;
      } else {
        const errText = await response.text();
        console.error('[Store] Backend failed to save order:', errText);
        return false;
      }
    } catch (err) {
      console.error('[Store] Network error connecting to backend API for saving order:', err);
      return false;
    }
  }

  // Core Actions
  getProducts() {
    return this.state.products;
  }

  getProductById(id) {
    return this.state.products.find(p => p.id === id);
  }

  setCurrency(currencyCode) {
    if (CURRENCIES[currencyCode]) {
      this.state.currentCurrency = currencyCode;
      localStorage.setItem('craftera_currency', currencyCode);
      this.notify();
    }
  }

  getCurrencyDetails() {
    return CURRENCIES[this.state.currentCurrency];
  }

  formatPrice(priceObject) {
    const code = this.state.currentCurrency;
    const value = priceObject[code];
    const curr = CURRENCIES[code];

    if (!value && value !== 0) return `${curr.symbol}0`;

    // Standard international formatting for all currencies
    const formattedValue = value.toLocaleString(code === 'BDT' ? 'en-BD' : code === 'USD' ? 'en-US' : 'de-DE', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });

    if (code === 'BDT') {
      return `৳${formattedValue}`;
    }
    return `${curr.symbol}${formattedValue}`;
  }

  // Wishlist Actions
  toggleWishlist(productId) {
    const index = this.state.wishlist.indexOf(productId);
    let action = 'add';
    if (index > -1) {
      this.state.wishlist.splice(index, 1);
      action = 'remove';
    } else {
      this.state.wishlist.push(productId);
    }
    localStorage.setItem('craftera_wishlist', JSON.stringify(this.state.wishlist));

    // Google Tag Manager wishlist tracking
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'wishlist_update',
      action: action,
      product_id: productId
    });

    this.notify();
  }

  isInWishlist(productId) {
    return this.state.wishlist.includes(productId);
  }

  getWishlistItems() {
    return this.state.products.filter(p => this.state.wishlist.includes(p.id));
  }

  // Cart Actions
  addToCart(productId, quantity = 1, options = {}) {
    const product = this.getProductById(productId);
    if (!product) return;

    // Enforce reasonable quantity limits to prevent performance issues
    const MAX_QUANTITY = 999;
    const safeQuantity = Math.min(Math.max(1, Number(quantity) || 1), MAX_QUANTITY);

    // Build unique identifier based on config options to avoid merging customized products incorrectly
    const optionsHash = Object.entries(options)
      .map(([key, val]) => `${key}:${val}`)
      .sort()
      .join('|');
    const cartItemId = `${productId}_${optionsHash}`;

    const existingIndex = this.state.cart.findIndex(item => item.id === cartItemId);

    let finalPrice = product.price;
    if (product.discountPercent > 0) {
      const factor = (100 - product.discountPercent) / 100;
      finalPrice = {
        BDT: Math.round(product.price.BDT * factor),
        USD: Math.round(product.price.USD * factor),
        EUR: Math.round(product.price.EUR * factor)
      };
    }

    if (existingIndex > -1) {
      this.state.cart[existingIndex].quantity += safeQuantity;
      // Enforce quantity limit on existing items as well
      if (this.state.cart[existingIndex].quantity > MAX_QUANTITY) {
        this.state.cart[existingIndex].quantity = MAX_QUANTITY;
      }
      // Update price in case it has changed or to ensure it matches
      this.state.cart[existingIndex].price = finalPrice;
    } else {
      this.state.cart.push({
        id: cartItemId,
        productId,
        name: product.name,
        image: product.images?.[0] || 'assets/images/vase.png',
        price: finalPrice,
        options,
        quantity: safeQuantity
      });
    }

    this.saveCart();

    // Google Tag Manager add_to_cart tracking
    const code = this.state.currentCurrency;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'add_to_cart',
      ecommerce: {
        currency: code,
        value: product.price[code] * quantity,
        items: [{
          item_id: productId,
          item_name: product.name,
          price: product.price[code],
          quantity: Number(quantity),
          item_category: product.category,
          item_variant: options.color || ''
        }]
      }
    });
  }

  updateCartQuantity(cartItemId, newQuantity) {
    const item = this.state.cart.find(i => i.id === cartItemId);
    if (item) {
      item.quantity = Number(newQuantity);
      if (item.quantity <= 0) {
        this.state.cart = this.state.cart.filter(i => i.id !== cartItemId);
      }
      this.saveCart();
    }
  }

  removeFromCart(cartItemId) {
    this.state.cart = this.state.cart.filter(i => i.id !== cartItemId);
    this.saveCart();
  }

  clearCart() {
    this.state.cart = [];
    this.saveCart();
  }

  saveCart() {
    localStorage.setItem('craftera_cart', JSON.stringify(this.state.cart));
    this.notify();
  }

  // B2B Pricing calculations
  getCartTotals() {
    let subtotalBDT = 0;
    let subtotalUSD = 0;
    let subtotalEUR = 0;
    let totalItems = 0;

    this.state.cart.forEach(item => {
      subtotalBDT += item.price.BDT * item.quantity;
      subtotalUSD += item.price.USD * item.quantity;
      subtotalEUR += item.price.EUR * item.quantity;
      totalItems += item.quantity;
    });

    // Determine B2B wholesale discount tier based on total quantity
    let discount = 0;
    let activeTierLabel = '';

    for (let i = B2B_DISCOUNT_TIERS.length - 1; i >= 0; i--) {
      const tier = B2B_DISCOUNT_TIERS[i];
      if (totalItems >= tier.minQty) {
        discount = tier.discount;
        activeTierLabel = tier.label;
        break;
      }
    }

    const discountBDT = subtotalBDT * discount;
    const discountUSD = subtotalUSD * discount;
    const discountEUR = subtotalEUR * discount;

    const currentCode = this.state.currentCurrency;

    // Shipping: Flat ৳300 for Bangladesh COD, free shipping on large BDT orders. For USD/EUR (International B2B), calculate estimate.
    let shippingBDT = subtotalBDT > 0 ? (subtotalBDT > 10000 ? 0 : 300) : 0;
    let shippingUSD = subtotalUSD > 0 ? (subtotalUSD > 1000 ? 0 : 50) : 0;
    let shippingEUR = subtotalEUR > 0 ? (subtotalEUR > 900 ? 0 : 45) : 0;

    const subtotals = { BDT: subtotalBDT, USD: subtotalUSD, EUR: subtotalEUR };
    const discounts = { BDT: discountBDT, USD: discountUSD, EUR: discountEUR };
    const shippings = { BDT: shippingBDT, USD: shippingUSD, EUR: shippingEUR };

    const rawSubtotal = subtotals[currentCode];
    const rawDiscount = discounts[currentCode];
    const rawShipping = shippings[currentCode];
    const rawTotal = (rawSubtotal - rawDiscount) + rawShipping;

    return {
      subtotal: rawSubtotal,
      discount: rawDiscount,
      discountPercent: discount * 100,
      activeTierLabel,
      shipping: rawShipping,
      total: rawTotal,
      totalItems,
      // Pass currency details
      currencyCode: currentCode,
      currencySymbol: CURRENCIES[currentCode].symbol
    };
  }

  /**
   * Check if B2B session is active via b2b_jwt cookie
   * Returns true if user is authenticated wholesale client
   */
  isB2BSessionActive() {
    return document.cookie.includes('b2b_jwt=');
  }

  /**
   * Intercept checkout flow for B2B clients
   * Redirects to wholesale portal if B2B session is detected
   */
  interceptCheckoutForB2B() {
    if (this.isB2BSessionActive()) {
      const cartTotals = this.getCartTotals();

      // Show B2B redirect prompt
      if (typeof window.NotificationCenter !== 'undefined') {
        window.NotificationCenter.show({
          title: 'Wholesale Account Detected',
          message: `You have ${cartTotals.totalItems} items in your cart. As a verified wholesale partner, please use our optimized B2B portal for bulk pricing and priority processing.`,
          type: 'info',
          duration: 8000,
          actions: [
            {
              label: 'Go to B2B Portal',
              action: () => {
                window.location.href = window.location.hostname === 'localhost'
                  ? 'http://localhost:3001/bulk-order'
                  : 'https://wholesale.craftera.bd/bulk-order';
              }
            },
            {
              label: 'Continue as Retail',
              action: () => {
                // User opts out, proceed with retail checkout
                return true;
              }
            }
          ]
        });
      } else {
        // Fallback: standard confirm dialog
        const proceed = confirm(
          `We detected your wholesale account!\n\n` +
          `Your cart has ${cartTotals.totalItems} items. For bulk discounts, priority processing, and wholesale pricing, we recommend using our B2B portal.\n\n` +
          `Switch to B2B Portal now?`
        );

        if (proceed) {
          window.location.href = window.location.hostname === 'localhost'
            ? 'http://localhost:3001/bulk-order'
            : 'https://wholesale.craftera.bd/bulk-order';
        }
      }

      return true; // B2B session detected and handled
    }

    return false; // No B2B session, proceed normally
  }

  setOfflineStatus(isOffline) {
    this.state.offline = isOffline;
    this.notify();
  }
}

export const store = new CrafteraStore();
export { B2B_DISCOUNT_TIERS };
