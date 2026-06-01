/* ==========================================================================
   Craftera Home View
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from '../components/NotificationCenter.js';

export class HomeView {
  // Automatic environment detection helper
  static getApiHost() {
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

  // Helper function for safe image URL generation with format replacement
  static getSafeImageUrl(imgUrl, format, width) {
    if (!imgUrl || typeof imgUrl !== 'string') {
      return 'assets/images/vase.png'; // Fallback image
    }

    try {
      if (imgUrl.startsWith('/uploads/')) {
        const baseUrl = this.getApiHost();
        imgUrl = `${baseUrl}${imgUrl}`;
      }

      // Extract the base path and extension safely
      const lastDotIndex = imgUrl.lastIndexOf('.');
      if (lastDotIndex === -1) {
        return imgUrl; // No extension found, return as-is
      }

      const basePath = imgUrl.substring(0, lastDotIndex);
      const currentExt = imgUrl.substring(lastDotIndex);

      // Only replace common image formats, preserve others
      const replaceableExts = ['.png', '.jpg', '.jpeg', '.webp'];
      if (replaceableExts.includes(currentExt.toLowerCase())) {
        return `${basePath}-${width}.${format}`;
      }

      return imgUrl; // Don't replace non-standard formats
    } catch (error) {
      console.warn('[HomeView] Image URL generation error:', error);
      return imgUrl; // Return original on error
    }
  }

  static render(container, activeFilter = 'all') {
    this.container = container;
    this.activeFilter = activeFilter;
    this.itemsPerPage = 8;
    this.currentPage = 1;

    // Subscribe to store updates to auto-refresh when products are loaded
    this.storeUnsubscribe = store.subscribe((state) => {
      const hasProducts = state.products && state.products.length > 0;
      const currentlyEmpty = this.container.innerHTML.includes('Loading Collection') ||
                           this.container.innerHTML.includes('Loading Products');

      if (hasProducts && currentlyEmpty) {
        console.log('[HomeView] Products loaded, re-rendering view');
        this.drawMarkup();
        this.bindEvents();
      }
    });

    this.drawMarkup();
    this.bindEvents();
  }

  static drawMarkup() {
    const products = store.getProducts();
    const currency = store.getCurrencyDetails();

    // Better loading UX - show actual loading state rather than empty state
    if (!products || !Array.isArray(products) || products.length === 0) {
      console.warn('[HomeView] No products available from store - showing loading state');
      this.container.innerHTML = `
        <div class="container" style="padding: 8rem 2rem; text-align: center;">
          <div class="loading-spinner" style="margin-bottom: 2rem;">
            <i class="fa-solid fa-spinner fa-spin" style="font-size: 3rem; color: var(--color-accent);"></i>
          </div>
          <h2 style="font-family: 'Cinzel', serif; margin-bottom: 1rem;">Loading Collection...</h2>
          <p style="color: var(--color-text); opacity: 0.7;">Please wait while we connect to our catalog.</p>
          <div style="margin-top: 2rem;">
            <button class="btn btn-secondary btn-sm" onclick="location.reload()">Try Again</button>
          </div>
        </div>
      `;

      // Auto-retry after 2 seconds if products still not loaded
      setTimeout(() => {
        const retryProducts = store.getProducts();
        if (retryProducts && retryProducts.length > 0) {
          console.log('[HomeView] Products loaded after delay, re-rendering');
          this.drawMarkup();
          this.bindEvents();
        } else {
          console.error('[HomeView] Still no products after delay');
        }
      }, 2000);

      return;
    }

    // Filter products with robust category matching
    let filteredProducts = products;

    if (this.activeFilter === 'wishlist') {
      filteredProducts = store.getWishlistItems();
    } else if (this.activeFilter !== 'all') {
      // Robust category matching with case-insensitivity and space normalization
      const normalizedFilter = this.activeFilter.toLowerCase().trim().replace(/\s+/g, ' ');

      filteredProducts = products.filter(p => {
        // Multi-level category extraction with relational data handling
        const categoryValues = [];

        // Level 1: Direct category field
        if (p.category) {
          categoryValues.push(p.category);
        }

        // Level 2: Relational categoryRef with proper data structure
        if (p.categoryRef?.data?.attributes?.slug) {
          categoryValues.push(p.categoryRef.data.attributes.slug);
        } else if (p.categoryRef?.data?.slug) {
          categoryValues.push(p.categoryRef.data.slug);
        } else if (p.categoryRef?.attributes?.slug) {
          categoryValues.push(p.categoryRef.attributes.slug);
        } else if (p.categoryRef?.slug) {
          categoryValues.push(p.categoryRef.slug);
        }

        // Level 3: Handle name attribute as fallback
        if (p.categoryRef?.data?.attributes?.name) {
          categoryValues.push(p.categoryRef.data.attributes.name);
        } else if (p.categoryRef?.data?.name) {
          categoryValues.push(p.categoryRef.data.name);
        } else if (p.categoryRef?.attributes?.name) {
          categoryValues.push(p.categoryRef.attributes.name);
        }

        // If no category data found, include product in all categories (defensive)
        if (categoryValues.length === 0) {
          console.warn('[HomeView] Product missing category data:', p.id, p.name);
          return true; // Include products without category data in all filters
        }

        // Check if any category value matches the filter
        return categoryValues.some(categoryValue => {
          if (!categoryValue) return false;

          // Normalize each category value for comparison
          const normalizedCategory = categoryValue.toLowerCase().trim().replace(/\s+/g, ' ');

          // Exact match after normalization
          if (normalizedCategory === normalizedFilter) return true;

          // Fuzzy matching for common variations (handles typos, hyphens, etc.)
          const categoryVariations = [
            normalizedCategory,
            normalizedCategory.replace(/-/g, ' '),
            normalizedCategory.replace(/ /g, '-'),
            normalizedCategory.replace(/_/g, ' '),
          ];

          return categoryVariations.some(variation => variation === normalizedFilter);
        });
      });
    }

    const bucket = (window.crafteraApp && window.crafteraApp.abBucket) || localStorage.getItem('craftera_ab_bucket') || 'A';
    const isVariantB = bucket === 'B';

    let html = `
      <!-- Premium Hero Section with Sidebar -->
      <section class="hero ${isVariantB ? 'hero-gradient-b' : ''}" style="padding: 0;">
        <div class="container">
          <div class="hero-layout-grid">
            
            <!-- Sidebar Categories -->
            <div class="sidebar-categories" id="homeSidebar">
              <div class="sidebar-header" onclick="this.parentElement.classList.toggle('open')">
                <span><i class="fa-solid fa-list-ul" style="margin-right: 0.5rem;"></i> Browse Categories</span>
                <i class="fa-solid fa-chevron-down mobile-only-icon" style="font-size: 0.85rem; display: none;"></i>
              </div>
              <ul class="sidebar-menu">
                <li><a href="#/category/decor" class="filter-btn" data-filter="decor"><i class="fa-solid fa-leaf"></i> Home Decor</a></li>
                <li><a href="#/category/lighting" class="filter-btn" data-filter="lighting"><i class="fa-regular fa-lightbulb"></i> Lighting & Lamps</a></li>
                <li><a href="#/category/ceramics" class="filter-btn" data-filter="ceramics"><i class="fa-solid fa-jug-detergent"></i> Ceramics & Vases</a></li>
                <li><a href="#/category/baskets" class="filter-btn" data-filter="baskets"><i class="fa-solid fa-basket-shopping"></i> Storage Baskets</a></li>
                <li><a href="#/category/trays" class="filter-btn" data-filter="trays"><i class="fa-solid fa-box-open"></i> Trays & Boxes</a></li>
                <li><a href="#/category/wooden" class="filter-btn" data-filter="wooden"><i class="fa-solid fa-tree"></i> Wooden Craft</a></li>
                <li><a href="#/wishlist" class="filter-btn" data-filter="wishlist" style="color: var(--color-accent); font-weight: 500;"><i class="fa-solid fa-heart" style="color: #e63946;"></i> My Favorites</a></li>
                <li><a href="#/" class="filter-btn active" data-filter="all"><i class="fa-solid fa-border-all"></i> All Collections</a></li>
              </ul>
            </div>

            <!-- Hero Banner Component -->
            <div class="hero-banner-content">
              <div class="hero-text-content">
                ${isVariantB ? `<span class="variant-b-badge"><i class="fa-solid fa-wand-magic-sparkles"></i> Interactive Design Lab</span><br>` : ''}
                <span class="hero-tag" style="color: var(--color-sage);">Eco-Friendly Handicrafts Exporter & Wholesale</span>
                <h1 class="hero-title">${isVariantB ? 'Co-Create Your Sanctuary' : 'The Art of Quiet Spaces'}</h1>
                <p class="hero-desc" style="color: var(--color-text); opacity: 0.8;">${isVariantB ? 'Customize premium eco-friendly handicrafts and home decor in real-time. As Bangladesh\'s premier sustainable wholesale exporter, we tailor rattan mirrors, water hyacinth baskets, and table lamps for global shipments.' : 'Discover Bangladesh\'s leading source for eco-friendly handicrafts. Handcrafted rattan mirrors, water hyacinth storage baskets, and bamboo lamps designed for minimalist luxury. Exporting sustainable wholesale globally.'}</p>
                <div style="margin-top: 2rem;">
                  <a href="#/b2b" class="btn btn-primary" style="background: var(--color-text); color: var(--color-bg);">B2B Portal</a>
                  <a href="#/product/brass-mirror" class="btn btn-secondary" style="margin-left: 0.75rem; border: 1px solid var(--color-text);">Explore Mirror</a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- Main Catalog Section -->
      <section class="catalog-section" id="shop-catalog">
        <div class="container">
          <div class="catalog-header">
            <div class="catalog-title">
              <h2>${this.activeFilter === 'wishlist' ? 'Your Wishlist' : 'Curated Catalog'}</h2>
            </div>
            
            <!-- Category Filtering -->
            <div class="filters-container">
              <button class="filter-btn ${this.activeFilter === 'all' ? 'active' : ''}" data-filter="all">All Pieces</button>
              <button class="filter-btn ${this.activeFilter === 'decor' ? 'active' : ''}" data-filter="decor">Decor</button>
              <button class="filter-btn ${this.activeFilter === 'lighting' ? 'active' : ''}" data-filter="lighting">Lighting</button>
              <button class="filter-btn ${this.activeFilter === 'wishlist' ? 'active' : ''}" data-filter="wishlist">
                Favorites <span style="font-size: 0.8em; opacity: 0.7;">(${store.state.wishlist.length})</span>
              </button>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="product-grid">
    `;

    if (filteredProducts.length === 0) {
      html += `
        <div style="grid-column: 1 / -1; text-align: center; padding: 6rem 0; width: 100%;">
          <i class="fa-regular fa-folder-open" style="font-size: 2.5rem; color: var(--color-border-dark); margin-bottom: 1rem;"></i>
          <p>No pieces found in this collection.</p>
          <button class="btn btn-secondary btn-sm" id="resetFiltersBtn" style="margin-top: 1.5rem;">View All Pieces</button>
        </div>
      `;
    } else {
      // Pagination logic
      const paginatedProducts = filteredProducts.slice(0, this.currentPage * this.itemsPerPage);
      
      paginatedProducts.forEach(product => {
        const isInWish = store.isInWishlist(product.id);
        const formattedPrice = store.formatPrice(product.price);
        
        // Discount check managed dynamically from the admin panel (discountPercent field)
        const hasDiscount = product.discountPercent > 0;
        const discountFactor = (100 - (product.discountPercent || 0)) / 100;
        const discountedPrice = {
          BDT: Math.round(product.price.BDT * discountFactor),
          USD: Math.round(product.price.USD * discountFactor),
          EUR: Math.round(product.price.EUR * discountFactor)
        };
        const formattedDiscountedPrice = store.formatPrice(discountedPrice);
        
        // Circular Badges in top-left
        let badgeHtml = '';
        if (hasDiscount) {
          badgeHtml += `<span class="badge-circle badge-discount">-${product.discountPercent}%</span>`;
        }
        if (product.stock === 0) {
          badgeHtml += `<span class="badge-circle badge-soldout">Sold<br>Out</span>`;
        } else if (product.isNew) {
          badgeHtml += `<span class="badge-text-tag">New</span>`;
        }

        const sizeStr = product.options?.sizes?.[0]?.name || product.options?.sizes?.[0] || 'Standard';
        const materialStr = product.category === 'decor' || product.category === 'ceramics' ? 'Earthy Ceramic' : product.category === 'lighting' ? 'Organic Bamboo' : 'Natural Rattan';

        html += `
          <div class="product-card" data-id="${product.id}">
            <div class="card-img-wrapper">
              <div class="badges-container">
                ${badgeHtml}
              </div>
              
              <!-- Wishlist heart — always visible on image top-right -->
              <button class="card-wishlist-btn ${isInWish ? 'active' : ''}" data-id="${product.id}" aria-label="Add to favorites">
                <i class="${isInWish ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              </button>

              <!-- Image linking to ProductView -->
              <a href="#/product/${product.id}" class="card-image-link">
                <picture class="main-img-pic">
                  ${product.defaultImage ? `
                    <source srcset="${this.getSafeImageUrl(product.defaultImage, 'avif', '400')} 400w, ${this.getSafeImageUrl(product.defaultImage, 'avif', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/avif">
                    <source srcset="${this.getSafeImageUrl(product.defaultImage, 'webp', '400')} 400w, ${this.getSafeImageUrl(product.defaultImage, 'webp', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/webp">
                    <img src="${product.defaultImage}" alt="${product.name}" class="product-img main-img" loading="lazy" decoding="async">
                  ` : ''}
                </picture>
                ${product.hoverImage ? `
                  <picture class="hover-img-pic">
                    <source srcset="${this.getSafeImageUrl(product.hoverImage, 'avif', '400')} 400w, ${this.getSafeImageUrl(product.hoverImage, 'avif', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/avif">
                    <source srcset="${this.getSafeImageUrl(product.hoverImage, 'webp', '400')} 400w, ${this.getSafeImageUrl(product.hoverImage, 'webp', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/webp">
                    <img src="${product.hoverImage}" alt="${product.name} Alternate" class="product-img hover-img" loading="lazy" decoding="async">
                  </picture>
                ` : ''}
              </a>

              <!-- Quick View eye icon -->
              <button class="card-action-quick-view" data-quickview="${product.id}" aria-label="Quick view product">
                <i class="fa-solid fa-eye"></i>
              </button>
            </div>

            <!-- Card textual info -->
            <div class="card-info">
              <span class="card-category">${product.category.toUpperCase()}</span>
              <a href="#/product/${product.id}">
                <h3 class="card-title">${product.name}</h3>
              </a>
              <div class="card-price-row">
                ${hasDiscount ? `
                  <span class="card-price-original">${formattedPrice}</span>
                  <span class="card-price discounted">${formattedDiscountedPrice}</span>
                ` : `
                  <span class="card-price">${formattedPrice}</span>
                `}
              </div>
              <p class="card-options-summary">
                Size: ${sizeStr} | Material: ${materialStr}
              </p>
            </div>

            <!-- Bottom Actions Bar — slides up on hover -->
            <div class="card-actions-bar">
              <button class="card-action-add-btn btn-quick-add" data-id="${product.id}" aria-label="Add to bag">
                Add to Bag
              </button>
            </div>
          </div>
        `;
      });
    }

    html += `
          </div>
          
          <!-- Load More Button -->
          ${filteredProducts.length > this.currentPage * this.itemsPerPage ? `
            <div style="text-align: center; margin-top: 3rem;">
              <button class="btn btn-secondary" id="btnLoadMore" style="min-width: 200px;">Load More Pieces</button>
            </div>
          ` : ''}
          
        </div>
      </section>

      <!-- Editorial Philosophy Section -->
      <section style="background-color: var(--color-card-bg); padding: 7rem 0; border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border);">
        <div class="container" style="max-width: 900px; text-align: center; display: flex; flex-direction: column; gap: 2rem;">
          <span style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.25em; color: var(--color-accent);">Eco-Friendly Sourcing & Export Charter</span>
          <h2 style="font-size: 2.25rem; font-family: var(--font-serif); font-style: italic;">“Sustainable handicraft products connecting local artisans to the global wholesale market.”</h2>
          <p style="font-size: 1.1rem; max-width: 680px; margin: 0 auto; line-height: 1.8;">
            As Bangladesh's premier eco-friendly handicrafts exporter and wholesale supplier, Craftera focuses on clean geometries, organic textures, and sustainable local sourcing. We craft rattan mirrors, water hyacinth baskets, wooden spoon sets, and bamboo lamps that are designed to last.
          </p>
        </div>
      </section>

      <!-- PWA Notification & Sandbox Labs -->
      <section style="padding: 6rem 0;">
        <div class="container" style="max-width: 800px;">
          <div class="checkout-form-container" style="border: 1px dashed var(--color-accent); background-color: var(--color-bg); text-align: center; display: flex; flex-direction: column; gap: 1.5rem;">
            <div style="font-size: 2rem; color: var(--color-accent);"><i class="fa-solid fa-bell-concierge"></i></div>
            <h3 style="font-family: var(--font-sans); font-weight: 600; font-size: 1.25rem;">PWA push notification laboratory</h3>
            <p style="font-size: 0.9rem; max-width: 580px; margin: 0 auto;">
              Test our Progressive Web App push systems! Tap below to allow web notifications, and then trigger simulated background alerts to test resting reminders, back-in-stock pings, or shopping codes.
            </p>
            <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-top: 1rem;">
              <button class="btn btn-secondary btn-sm" id="btnReqNotify">1. Grant Permissions</button>
              <button class="btn btn-primary btn-sm" id="btnPushRestock" style="background-color: var(--color-text); color: var(--color-bg);">Simulate Restock</button>
              <button class="btn btn-primary btn-sm" id="btnPushCart" style="background-color: var(--color-text); color: var(--color-bg);">Simulate Aband. Cart</button>
              <button class="btn btn-primary btn-sm" id="btnPushPromo" style="background-color: var(--color-text); color: var(--color-bg);">Simulate Flash Sale</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Footer Info -->
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <h3>CRAFTERA</h3>
              <p>Wabi-sabi modern home décor products. Combining the purity of organic texture with modern luxury design.</p>
              <div class="social-links">
                <a href="https://instagram.com/craftera.bd.official" target="_blank" class="social-icon" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
                <a href="https://www.facebook.com/craftera.bd.official" target="_blank" class="social-icon" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://wa.me/8801873711726" target="_blank" class="social-icon" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
              </div>
            </div>
            
            <div class="footer-col">
              <h4>COLLECTIONS</h4>
              <div class="footer-links">
                <a href="#/category/decor">Vases & Decor</a>
                <a href="#/category/lighting">Lamps & Lighting</a>
                <a href="#/">New Arrivals</a>
              </div>
            </div>

            <div class="footer-col">
              <h4>B2B SOLUTIONS</h4>
              <div class="footer-links">
                <a href="#/b2b">Wholesale Calculator</a>
                <a href="#/b2b">Corporate Inquiry</a>
                <a href="#/about">Artisanal Sourcing</a>
                <a href="#/about">Sustainability Charter</a>
              </div>
            </div>

            <div class="footer-col">
              <h4>CONTACT US</h4>
              <div class="footer-links" style="gap: 0.6rem; color: #BDBBB4; font-size: 0.85rem;">
                <span style="display: flex; align-items: center; gap: 0.5rem;"><i class="fa-solid fa-phone" style="font-size: 0.85rem; color: var(--color-accent);"></i> 01873-711726</span>
                <span style="display: flex; align-items: center; gap: 0.5rem;"><i class="fa-brands fa-whatsapp" style="font-size: 0.95rem; color: #25D366;"></i> +8801873711726</span>
                <span style="display: flex; align-items: center; gap: 0.5rem;"><i class="fa-solid fa-envelope" style="font-size: 0.85rem; color: var(--color-accent);"></i> bdcraftera@gmail.com</span>
                <span style="display: flex; align-items: center; gap: 0.5rem;"><i class="fa-solid fa-globe" style="font-size: 0.85rem; color: var(--color-accent);"></i> <a href="http://craftera.bd" style="color: inherit; text-decoration: underline;">craftera.bd</a></span>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© 2026 Craftera Design Studio. Dhaka, Bangladesh. All Rights Reserved.</span>
            <div class="footer-payment-icons">
              <i class="fa-solid fa-truck-ramp-box" title="Cash On Delivery"></i> COD BD | 
              <i class="fa-brands fa-cc-visa" title="Visa"></i> 
              <i class="fa-brands fa-cc-mastercard" title="Mastercard"></i> 
              <i class="fa-solid fa-credit-card" title="International Gateway Ready"></i>
            </div>
          </div>
        </div>
      </footer>
    `;

    this.container.innerHTML = html;
  }

  static bindEvents() {
    // Category Filtering clicks
    const filterBtns = this.container.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const filter = e.target.getAttribute('data-filter');
        // Smoothly re-render with target filter
        this.render(this.container, filter);
      });
    });

    // Reset filters button (if empty favorites/wishlist)
    const resetBtn = this.container.querySelector('#resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.render(this.container, 'all');
      });
    }

    // Wishlist Toggles on grid cards
    const wishBtns = this.container.querySelectorAll('.card-wishlist-btn');
    wishBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        store.toggleWishlist(id);
        
        const isAdded = store.isInWishlist(id);
        
        // Dynamic icon swap and notification alert
        const icon = btn.querySelector('i');
        if (isAdded) {
          btn.classList.add('active');
          icon.className = 'fa-solid fa-heart';
          NotificationCenter.show({
            title: 'Added to Favorites',
            message: 'Item has been added to your wishlist.',
            type: 'success'
          });
        } else {
          btn.classList.remove('active');
          icon.className = 'fa-regular fa-heart';
          NotificationCenter.show({
            title: 'Removed from Favorites',
            message: 'Item has been removed from your wishlist.',
            type: 'warning'
          });
        }
      });
    });

    // Quick Add button overrides
    const quickAddBtns = this.container.querySelectorAll('.btn-quick-add');
    quickAddBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        const product = store.getProductById(id);

        if (!product) return;

        // Safe array access with optional chaining for both object and string formats
        const sizeValue = product.options?.sizes?.[0];
        const sizeName = sizeValue?.name || sizeValue || 'Standard';
        const defaultOptions = {
          size: sizeName,
          color: product.options?.colors?.[0]?.name || product.options?.colors?.[0]?.code || 'Default'
        };

        store.addToCart(id, 1, defaultOptions);

        NotificationCenter.show({
          title: 'Added to Bag',
          message: `${product.name} (${defaultOptions.size}) added to cart.`,
          type: 'success'
        });

        // Trigger slide-open cart drawer for tactile shopping validation
        setTimeout(() => {
          const cartBtn = document.getElementById('cartToggle');
          if (cartBtn) cartBtn.click();
        }, 300);
      });
    });

    // Quick View eye icon buttons on product cards
    const quickViewBtns = this.container.querySelectorAll('.card-action-quick-view');
    quickViewBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-quickview');
        if (window.crafteraApp && window.crafteraApp.quickViewModal) {
          window.crafteraApp.quickViewModal.open(id);
        }
      });
    });

    // PWA Push simulator clicks
    const reqBtn = this.container.querySelector('#btnReqNotify');
    const pushRestock = this.container.querySelector('#btnPushRestock');
    const pushCart = this.container.querySelector('#btnPushCart');
    const pushPromo = this.container.querySelector('#btnPushPromo');

    if (reqBtn) {
      reqBtn.addEventListener('click', async () => {
        const granted = await NotificationCenter.requestPushPermission();
        if (granted) {
          reqBtn.textContent = '✓ Permitted';
          reqBtn.disabled = true;
          
          // Trigger actual VAPID PWA Push Subscription
          if (window.crafteraApp && window.crafteraApp.subscribeUserToPush) {
            window.crafteraApp.subscribeUserToPush();
          } else {
            NotificationCenter.show({
              title: 'Permissions Granted',
              message: 'Notification permission granted. You can now test mock push alerts.',
              type: 'success'
            });
          }
        } else {
          NotificationCenter.show({
            title: 'Permission Denied',
            message: 'Notification permission denied or unsupported in this environment.',
            type: 'warning'
          });
        }
      });
    }

    if (pushRestock) {
      pushRestock.addEventListener('click', () => {
        NotificationCenter.show({
          title: 'Push Simulation Initiated',
          message: 'Simulated alert in 1.5 seconds...',
          type: 'info'
        });
        setTimeout(() => NotificationCenter.simulatePush('restock'), 1500);
      });
    }

    if (pushCart) {
      pushCart.addEventListener('click', () => {
        NotificationCenter.show({
          title: 'Push Simulation Initiated',
          message: 'Simulated alert in 1.5 seconds...',
          type: 'info'
        });
        setTimeout(() => NotificationCenter.simulatePush('abandoned_cart'), 1500);
      });
    }

    if (pushPromo) {
      pushPromo.addEventListener('click', () => {
        NotificationCenter.show({
          title: 'Push Simulation Initiated',
          message: 'Simulated alert in 1.5 seconds...',
          type: 'info'
        });
        setTimeout(() => NotificationCenter.simulatePush('promo'), 1500);
      });
    }

    // Dynamic Hero Background on Hover
    const heroBannerContent = this.container.querySelector('.hero-banner-content');
    if (heroBannerContent) {
      const sidebarLinks = this.container.querySelectorAll('.sidebar-menu .filter-btn');
      
      // Category fallback images for hero hover effect
      const categoryImages = {
        'decor': 'assets/images/vase.png',
        'lighting': 'assets/images/lamp.png',
        'ceramics': 'assets/images/vase.png',
        'baskets': 'assets/images/chair.png',
        'trays': 'assets/images/chair.png',
        'wooden': 'assets/images/chair.png',
        'wishlist': 'assets/images/vase.png',
        'all': 'assets/images/mirror.png'
      };

      // Preload images with error handling
      Object.values(categoryImages).forEach(src => {
        const img = new Image();
        img.onerror = () => console.warn(`[HomeView] Failed to preload image: ${src}`);
        img.src = src;
      });

      sidebarLinks.forEach(link => {
        link.addEventListener('mouseenter', (e) => {
          const filter = e.target.getAttribute('data-filter');
          if (filter && categoryImages[filter]) {
            // Use proper base path for CSS custom property (relative to root)
            heroBannerContent.style.setProperty('--hero-bg-img', `url('${categoryImages[filter]}')`);
          }
        });

        // Reset to default on mouseleave
        link.addEventListener('mouseleave', () => {
          heroBannerContent.style.removeProperty('--hero-bg-img');
        });
      });
    }

    // Load More Button
    const btnLoadMore = this.container.querySelector('#btnLoadMore');
    if (btnLoadMore) {
      btnLoadMore.addEventListener('click', () => {
        this.currentPage++;
        // Re-render the markup to show more products
        this.drawMarkup();
        this.bindEvents(); // Re-bind since markup was completely redrawn
        
        // Scroll slightly down to show new products
        const scrollTarget = document.querySelector('.product-grid');
        if (scrollTarget) {
          const rect = scrollTarget.getBoundingClientRect();
          window.scrollBy({ top: 300, behavior: 'smooth' });
        }
      });
    }
  }
}
