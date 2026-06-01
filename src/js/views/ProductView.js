/* ==========================================================================
   Craftera Product Detail View
   ========================================================================== */

import { store } from '../store.js';
import { CustomizerModal } from '../components/CustomizerModal.js';
import { NotificationCenter } from '../components/NotificationCenter.js';
import { BundleModal } from '../components/BundleModal.js';

export class ProductView {
  // Helper function for safe image URL generation with format replacement
  static getSafeImageUrl(imgUrl, format, width) {
    if (!imgUrl || typeof imgUrl !== 'string') {
      return 'assets/images/vase.png'; // Fallback image
    }

    try {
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
      console.warn('[ProductView] Image URL generation error:', error);
      return imgUrl; // Return original on error
    }
  }

  static render(container, productId) {
    this.container = container;
    this.productId = productId;
    this.product = store.getProductById(productId);

    if (!this.product) {
      this.container.innerHTML = `
        <div class="container" style="padding: 10rem 2rem; text-align: center;">
          <h2>Product Not Found</h2>
          <p>This piece may have sold out or been removed.</p>
          <a href="#/" class="btn btn-primary" style="margin-top: 1.5rem;">Return to Shop</a>
        </div>
      `;
      return;
    }

    // Update SEO Meta Tags
    this.updateSEO();

    // Default configuration for purchase with safe array access
    this.config = {
      size: this.product.options?.sizes?.[0] || 'Standard',
      color: this.product.options?.colors?.[0]?.name || 'Default',
      quantity: 1,
      bundleProducts: this.product.completeTheSet ? [...this.product.completeTheSet] : [] // checked by default
    };

    // Instantiate Customizer component
    this.customizerModal = new CustomizerModal();
    this.bundleModal = new BundleModal();

    this.drawMarkup();
    this.initGallery();
    this.initStickyCtaScroll();
    this.bindEvents();
  }

  static updateSEO() {
    document.title = this.product.seoTitle || `${this.product.name} - Craftera`;
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = this.product.metaDescription || this.product.description;
  }

  static drawMarkup() {
    const p = this.product;
    const currency = store.getCurrencyDetails();
    const formattedPrice = store.formatPrice(p.price);
    
    const hasDiscount = p.discountPercent > 0;
    const discountFactor = (100 - (p.discountPercent || 0)) / 100;
    const discountedPrice = {
      BDT: Math.round(p.price.BDT * discountFactor),
      USD: Math.round(p.price.USD * discountFactor),
      EUR: Math.round(p.price.EUR * discountFactor)
    };
    const formattedDiscountedPrice = store.formatPrice(discountedPrice);

    const bucket = (window.crafteraApp && window.crafteraApp.abBucket) || localStorage.getItem('craftera_ab_bucket') || 'A';
    const isVariantB = bucket === 'B';

    // Related products query (other products in same category, up to 4)
    const allProducts = store.getProducts();
    const relatedList = allProducts
      .filter(prod => prod.category === p.category && prod.id !== p.id)
      .slice(0, 4);

    let relatedProductsHtml = '';
    relatedList.forEach(rp => {
      // Safe access to images array with fallback
      const rpImages = rp.images?.length > 0 ? rp.images : ['assets/images/vase.png'];

      const isRpInWish = store.isInWishlist(rp.id);
      const rpFormattedPrice = store.formatPrice(rp.price);
      
      const rpHasDiscount = rp.discountPercent > 0;
      const rpDiscountFactor = (100 - (rp.discountPercent || 0)) / 100;
      const rpDiscountedPrice = {
        BDT: Math.round(rp.price.BDT * rpDiscountFactor),
        USD: Math.round(rp.price.USD * rpDiscountFactor),
        EUR: Math.round(rp.price.EUR * rpDiscountFactor)
      };
      const rpFormattedDiscountedPrice = store.formatPrice(rpDiscountedPrice);

      let rpBadgeHtml = '';
      if (rpHasDiscount) {
        rpBadgeHtml += `<span class="badge-circle badge-discount">-${rp.discountPercent}%</span>`;
      }
      if (rp.stock === 0) {
        rpBadgeHtml += `<span class="badge-circle badge-soldout">Sold<br>Out</span>`;
      } else if (rp.isNew) {
        rpBadgeHtml += `<span class="badge-text-tag">New</span>`;
      }

      const rpSizeStr = rp.options?.sizes?.[0] || 'Standard';
      const rpMaterialStr = rp.category === 'decor' || rp.category === 'ceramics' ? 'Earthy Ceramic' : rp.category === 'lighting' ? 'Organic Bamboo' : 'Natural Rattan';

      relatedProductsHtml += `
        <div class="product-card" data-id="${rp.id}">
          <div class="card-img-wrapper">
            <div class="badges-container">
              ${rpBadgeHtml}
            </div>

            <a href="#/product/${rp.id}" class="card-image-link">
              <picture class="main-img-pic">
                <source srcset="${this.getSafeImageUrl(rpImages[0], 'avif', '400')} 400w, ${this.getSafeImageUrl(rpImages[0], 'avif', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/avif">
                <source srcset="${this.getSafeImageUrl(rpImages[0], 'webp', '400')} 400w, ${this.getSafeImageUrl(rpImages[0], 'webp', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/webp">
                <img src="${rpImages[0] || 'assets/images/vase.png'}" alt="${rp.name}" class="product-img main-img" loading="lazy" decoding="async">
              </picture>
              ${rpImages[1] ? `
                <picture class="hover-img-pic">
                  <source srcset="${this.getSafeImageUrl(rpImages[1], 'avif', '400')} 400w, ${this.getSafeImageUrl(rpImages[1], 'avif', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/avif">
                  <source srcset="${this.getSafeImageUrl(rpImages[1], 'webp', '400')} 400w, ${this.getSafeImageUrl(rpImages[1], 'webp', '800')} 800w" sizes="(max-width: 768px) 100vw, 25vw" type="image/webp">
                  <img src="${rpImages[1]}" alt="${rp.name} Alternate" class="product-img hover-img" loading="lazy" decoding="async">
                </picture>
              ` : ''}
            </a>

            <button class="card-compare-btn" aria-label="Compare product">
              <i class="fa-solid fa-shuffle"></i>
            </button>
          </div>

          <div class="card-info">
            <span class="card-category">${rp.category.toUpperCase()}</span>
            <a href="#/product/${rp.id}">
              <h3 class="card-title">${rp.name}</h3>
            </a>
            <div class="card-price-row">
              ${rpHasDiscount ? `
                <span class="card-price-original">${rpFormattedPrice}</span>
                <span class="card-price discounted">${rpFormattedDiscountedPrice}</span>
              ` : `
                <span class="card-price">${rpFormattedPrice}</span>
              `}
            </div>
            <p class="card-options-summary">
              Size: ${rpSizeStr} | Material: ${rpMaterialStr}
            </p>
          </div>

          <div class="card-actions-bar">
            <button class="card-wishlist-btn ${isRpInWish ? 'active' : ''}" data-id="${rp.id}" aria-label="Add to favorites">
              <i class="${isRpInWish ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
            </button>
            <button class="card-action-add-btn btn-quick-add" data-id="${rp.id}" aria-label="Add to bag">
              Add to Bag
            </button>
            <button class="card-action-view-btn" onclick="window.location.hash='#/product/${rp.id}'" aria-label="Quick view">
              <i class="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
        </div>
      `;
    });

    const relatedSectionHtml = relatedProductsHtml ? `
      <!-- Related Products Section -->
      <section class="related-products-section" style="border-top: 1px solid var(--color-border); padding: 6rem 0 3rem 0; margin-top: 5rem; background: var(--color-bg);">
        <div class="container">
          <div style="margin-bottom: 3.5rem; text-align: center;">
            <span style="font-size: 0.85rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.15em; color: var(--color-accent);">Wabi-Sabi Collection</span>
            <h2 style="font-size: 2.25rem; font-family: var(--font-serif); margin-top: 0.5rem; font-style: italic; font-weight: 400; color: var(--color-text);">Related Products</h2>
          </div>
          <div class="product-grid">
            ${relatedProductsHtml}
          </div>
        </div>
      </section>
    ` : '';

    // Dynamic viewers generator to simulate real-time demand (Urgency)
    const randomViewers = Math.floor(Math.random() * 8) + 4; // 4 to 11 viewers

    let html = `
      <section class="product-detail-section">
        <div class="container">

          <!-- Premium Breadcrumb Trail -->
          <nav class="breadcrumb-trail" style="margin-bottom: 2rem;">
            <a href="#/" style="color: var(--color-text-light); text-decoration: none; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em;">Home</a>
            <span style="color: var(--color-border-dark); margin: 0 0.5rem; font-size: 0.65rem;">/</span>
            <a href="#/" style="color: var(--color-text-light); text-decoration: none; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em;">Shop</a>
            <span style="color: var(--color-border-dark); margin: 0 0.5rem; font-size: 0.65rem;">/</span>
            <span style="color: var(--color-text-light); font-size: 0.75rem; text-transform: capitalize;">${p.category}</span>
            <span style="color: var(--color-border-dark); margin: 0 0.5rem; font-size: 0.65rem;">/</span>
            <span style="color: var(--color-text); font-size: 0.75rem; font-weight: 500; text-transform: capitalize;">${p.name}</span>
          </nav>

          <div class="product-detail-grid">

            <!-- Left Side: Custom Gallery -->
            <div class="gallery-container">
              <!-- Thumbnails -->
              <div class="gallery-thumbs">
                ${[p.defaultImage, p.hoverImage].filter(Boolean).map((img, idx) => `
                  <button class="thumb-btn ${idx === 0 ? 'active' : ''}" data-index="${idx}" aria-label="View thumbnail image ${idx+1}">
                    <img src="${img}" alt="${p.name} Thumbnail ${idx+1}">
                  </button>
                `).join('')}
              </div>

              <!-- Main Viewport -->
              <div class="gallery-viewport-wrapper">
                <div class="gallery-viewport" id="galleryViewport">
                  <div class="zoom-lens" id="zoomLens"></div>
                  <picture>
                    <source srcset="${this.getSafeImageUrl(p.defaultImage, 'avif', '400')} 400w, ${this.getSafeImageUrl(p.defaultImage, 'avif', '800')} 800w" sizes="(max-width: 768px) 100vw, 50vw" type="image/avif">
                    <source srcset="${this.getSafeImageUrl(p.defaultImage, 'webp', '400')} 400w, ${this.getSafeImageUrl(p.defaultImage, 'webp', '800')} 800w" sizes="(max-width: 768px) 100vw, 50vw" type="image/webp">
                    <img src="${p.defaultImage || 'assets/images/vase.png'}" alt="${p.name}" class="gallery-main-img" id="mainGalleryImg" decoding="async">
                  </picture>
                </div>
                <div class="swipe-indicator">
                  <i class="fa-solid fa-left-right"></i> Swipe to browse images
                </div>
              </div>
            </div>

            <!-- Right Side: Product Details Pane -->
            <div class="product-info-panel">
              <div class="product-meta-top">
                <span class="product-cat">${p.category}</span>
                <h1 class="product-title-detail">${p.name}</h1>
                <span class="product-price-detail" id="detailPrice">
                  ${hasDiscount ? `
                    <span class="price-original" style="text-decoration: line-through; color: #888; font-size: 1.1rem; margin-right: 0.75rem;">${formattedPrice}</span>
                    <span class="price-active" style="color: var(--color-accent); font-weight: 600;">${formattedDiscountedPrice}</span>
                  ` : `
                    <span>${formattedPrice}</span>
                  `}
                </span>

                <!-- Premium Stock Status Badge -->
                ${p.stock > 0 ? `
                  <div class="stock-status-badge" style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.75rem; padding: 0.5rem 1rem; background-color: var(--color-sage-light); border-radius: var(--border-radius-sm);">
                    <span class="stock-dot" style="width: 8px; height: 8px; background-color: var(--color-sage); border-radius: 50%; animation: pulse-ring 1.5s infinite;"></span>
                    <span style="font-size: 0.8rem; color: var(--color-sage); font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">In Stock (Ready to Ship)</span>
                  </div>
                ` : `
                  <div class="stock-status-badge" style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.75rem; padding: 0.5rem 1rem; background-color: rgba(176, 91, 76, 0.1); border-radius: var(--border-radius-sm);">
                    <span class="stock-dot" style="width: 8px; height: 8px; background-color: var(--color-error); border-radius: 50%;"></span>
                    <span style="font-size: 0.8rem; color: var(--color-error); font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">Out of Stock</span>
                  </div>
                `}

                ${isVariantB ? `
                  <div class="variant-b-badge" style="margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.35rem;">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Custom Sizing & Finishes Available
                  </div>
                ` : ''}
              </div>

              <!-- Demand Counter (High conversion) -->
              <div class="live-urgency">
                <div class="pulse-dot"></div>
                <span><strong>${randomViewers} interior designers</strong> are viewing this item right now.</span>
              </div>

              <p class="product-description-text">${p.description}</p>

              <!-- Package Details (Elegant Light Display) -->
              ${p.packageDetails ? `
                <div class="package-details-display" style="margin-top: 1.5rem; padding: 1rem 0; border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border);">
                  <p style="font-size: 0.85rem; color: var(--color-text-light); font-style: italic; font-weight: 300; line-height: 1.7;">
                    <span style="color: var(--color-accent); font-style: normal; font-weight: 500; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.7rem; display: block; margin-bottom: 0.5rem;">Package Details</span>
                    ${p.packageDetails}
                  </p>
                </div>
              ` : ''}

              <!-- Color Picker Chips -->
              <div class="option-group">
                <span class="option-title">Finish / Cushion Color: <strong id="selectedColorLabel" style="color: var(--color-text);">${this.config.color}</strong></span>
                <div class="color-chips">
                  ${(p.options?.colors || []).map((c, idx) => `
                    <button class="color-btn ${c?.name === this.config.color ? 'active' : ''}"
                      style="background-color: ${c?.code || '#CCCCCC'};"
                      data-value="${c?.name || 'Default'}"
                      aria-label="Color ${c?.name || 'Default'}">
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Sizing Picker Chips -->
              <div class="option-group">
                <span class="option-title">Standard Layout Size</span>
                <div class="size-chips">
                  ${(p.options?.sizes || []).map((s, idx) => `
                    <button class="chip-btn ${s === this.config.size ? 'active' : ''}"
                      data-value="${s}">
                      ${s}
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Quantity Selector -->
              <div class="option-group" style="border-bottom: none;">
                <span class="option-title">Quantity</span>
                <div class="quantity-selector">
                  <button class="qty-btn" id="qtyMinus" data-change="-1"><i class="fa-solid fa-minus"></i></button>
                  <input type="number" class="qty-input" id="qtyInput" value="${this.config.quantity}" readonly>
                  <button class="qty-btn" id="qtyPlus" data-change="1"><i class="fa-solid fa-plus"></i></button>
                </div>
              </div>

              <!-- Standard Add to Cart CTA Row -->
              <div class="purchase-actions" style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                <button class="btn btn-buy-now" id="btnBuyNow" style="flex: 2; min-width: 140px;"><i class="fa-solid fa-bolt" style="color: #fff; margin-right: 5px;"></i> Buy Now</button>
                <button class="btn btn-primary" id="btnAddToCart" style="flex: 2; min-width: 140px; background: transparent; color: var(--color-text); border: 1px solid var(--color-border-dark);">Add to Bag</button>
                ${isVariantB ? `
                  <button class="btn btn-secondary pulsing-customizer-btn" id="btnOpenCustomizer" style="flex: 2; min-width: 160px; border-color: var(--color-accent); color: var(--color-text); display: inline-flex; gap: 0.5rem; align-items: center; justify-content: center;">
                    <i class="fa-solid fa-compass-drafting"></i> Design Bespoke
                  </button>
                ` : ''}
                  <button class="btn btn-wishlist ${store.isInWishlist(p.id) ? 'active' : ''}" id="btnWishlistDetail" aria-label="Wishlist" style="flex: 0 0 auto; width: 50px; padding: 0;">
                    <i class="fa-heart ${store.isInWishlist(p.id) ? 'fa-solid' : 'fa-regular'}"></i>
                  </button>
              </div>

              <!-- WhatsApp Quick Order CTA (BD Conversion Nudge) -->
              <div style="margin-top: 1.5rem;">
                <button class="btn btn-block" id="btnWhatsAppOrder" style="background-color: #25D366; color: white; display: inline-flex; gap: 0.5rem; align-items: center; justify-content: center; letter-spacing: 0.05em; font-weight: 600; border-radius: var(--border-radius-sm);">
                  <i class="fa-brands fa-whatsapp" style="font-size: 1.2rem;"></i> Order via WhatsApp
                </button>
              </div>

              <!-- Premium Share Icons -->
              <div class="share-section" style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border);">
                <span style="font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-light); display: block; margin-bottom: 1rem;">Share This Piece</span>
                <div style="display: flex; gap: 1rem; align-items: center;">
                  <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out this ${p.name} from Craftera - Eco-friendly handicrafts from Bangladesh.`)}&url=${encodeURIComponent(window.location.href)}" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background-color: var(--color-card); color: var(--color-text-light); transition: all 0.3s ease; text-decoration: none;" onmouseover="this.style.backgroundColor='var(--color-text)'; this.style.color='var(--color-bg)';" onmouseout="this.style.backgroundColor='var(--color-card)'; this.style.color='var(--color-text-light)';">
                    <i class="fa-brands fa-x-twitter" style="font-size: 1rem;"></i>
                  </a>
                  <a href="https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&description=${encodeURIComponent(p.name)}&media=${encodeURIComponent(window.location.origin + '/' + p.images[0])}" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background-color: var(--color-card); color: var(--color-text-light); transition: all 0.3s ease; text-decoration: none;" onmouseover="this.style.backgroundColor='#E60023'; this.style.color='white';" onmouseout="this.style.backgroundColor='var(--color-card)'; this.style.color='var(--color-text-light)';">
                    <i class="fa-brands fa-pinterest-p" style="font-size: 1rem;"></i>
                  </a>
                  <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background-color: var(--color-card); color: var(--color-text-light); transition: all 0.3s ease; text-decoration: none;" onmouseover="this.style.backgroundColor='#0077B5'; this.style.color='white';" onmouseout="this.style.backgroundColor='var(--color-card)'; this.style.color='var(--color-text-light)';">
                    <i class="fa-brands fa-linkedin-in" style="font-size: 1rem;"></i>
                  </a>
                  <a href="https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(`Check out this ${p.name} from Craftera!`)}" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background-color: var(--color-card); color: var(--color-text-light); transition: all 0.3s ease; text-decoration: none;" onmouseover="this.style.backgroundColor='#0088CC'; this.style.color='white';" onmouseout="this.style.backgroundColor='var(--color-card)'; this.style.color='var(--color-text-light)';">
                    <i class="fa-brands fa-telegram" style="font-size: 1rem;"></i>
                  </a>
                </div>
              </div>

              <!-- Wholesale / B2B Link -->
              <div style="margin-top: 0.75rem;">
                <a href="http://localhost:3000/quote?product=${p.id}" target="_blank" style="display: block; width: 100%; text-align: center; padding: 1rem; border: 1px solid var(--color-border-dark); background: var(--color-bg-alt); color: var(--color-text); text-decoration: none; border-radius: var(--border-radius-sm); font-size: 0.95rem; font-weight: 500; transition: all 0.3s ease; letter-spacing: 0.05em; text-transform: uppercase;" onmouseover="this.style.borderColor='var(--color-text)'; this.style.backgroundColor='var(--color-bg)';" onmouseout="this.style.borderColor='var(--color-border-dark)'; this.style.backgroundColor='var(--color-bg-alt)';">
                  Wholesale &amp; Bulk Orders &rarr;
                </a>
              </div>


              <!-- B2B Customizer Nudge Box -->
              ${!isVariantB ? `
                <div class="b2b-custom-badge">
                  <div class="b2b-badge-text">
                    <h4>📐 Premium Sizing & Bespoke Finish</h4>
                    <p>Require custom dimensions, name branding, or custom materials for a commercial project? Modify this piece in real-time.</p>
                  </div>
                  <button class="btn btn-secondary btn-sm" id="btnOpenCustomizer">Open Live Customizer</button>
                </div>
              ` : ''}

              <!-- "Complete the Set" Bundle (Conversion multiplier) -->
              ${p.completeTheSet && p.completeTheSet.length > 0 ? `
              <div class="bundle-cross-sell">
                <div class="bundle-title">
                  <h4>Complete the Room Ensemble</h4>
                  <span style="font-size: 0.75rem; color: var(--color-sage); font-weight: 500;">Bundle Offer</span>
                </div>
                <div class="bundle-box">
                  <!-- Main Item (static check) -->
                  <div class="bundle-item">
                    <div class="bundle-item-left">
                      <input type="checkbox" class="bundle-checkbox" checked disabled>
                      <img src="${p.images[0]}" alt="${p.name}" class="bundle-item-img">
                      <div class="bundle-item-details">
                        <span class="bundle-item-name">${p.name} (This Item)</span>
                        <span class="bundle-item-price">${formattedPrice}</span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Linked set products -->
                  ${(p.completeTheSet || []).map(setId => {
                    const setProduct = store.getProductById(setId);
                    if (!setProduct) return '';
                    const setPrice = store.formatPrice(setProduct.price);
                    const isChecked = this.config.bundleProducts.includes(setId);

                    return `
                      <div class="bundle-item">
                        <div class="bundle-item-left">
                          <input type="checkbox" class="bundle-checkbox set-item-check" data-id="${setId}" ${isChecked ? 'checked' : ''}>
                          <img src="${setProduct.images?.[0] || 'assets/images/vase.png'}" alt="${setProduct.name}" class="bundle-item-img">
                          <div class="bundle-item-details">
                            <span class="bundle-item-name">${setProduct.name}</span>
                            <span class="bundle-item-price">${setPrice}</span>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}

                  <!-- Calculated total for active bundle checks -->
                  <div class="bundle-total-row">
                    <div class="bundle-total-text">
                      <span>Bundle Total</span>
                    </div>
                    <div style="text-align: right;">
                      <div class="bundle-total-price" id="bundleTotalPrice">৳0</div>
                    </div>
                  </div>
                  
                  <button class="btn btn-primary btn-sm btn-block" id="btnAddBundle">Add Checked Ensemble to Bag</button>
                </div>
              </div>
              ` : ''}

            </div>

          </div>
        </div>
      </section>
      ${relatedSectionHtml}
    `;

    this.container.innerHTML = html;
    this.updateBundlePrice();
    this.updateStickyCtaUI();
  }

  // Setup magnifying glass and touch handlers
  static initGallery() {
    const viewport = document.getElementById('galleryViewport');
    const mainImg = document.getElementById('mainGalleryImg');
    const lens = document.getElementById('zoomLens');
    const thumbs = this.container.querySelectorAll('.thumb-btn');

    if (!viewport || !mainImg || !lens) return;

    // Thumbnail Clicks
    thumbs.forEach(btn => {
      btn.addEventListener('click', () => {
        thumbs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const idx = btn.getAttribute('data-index');
        const newImg = this.product.images[idx];
        mainImg.src = newImg;
        
        // Update responsive source formats in picture container dynamically
        const picture = viewport.querySelector('picture');
        if (picture) {
          const sources = picture.querySelectorAll('source');
          if (sources[0]) sources[0].srcset = `${this.getSafeImageUrl(newImg, 'avif', '400')} 400w, ${this.getSafeImageUrl(newImg, 'avif', '800')} 800w`;
          if (sources[1]) sources[1].srcset = `${this.getSafeImageUrl(newImg, 'webp', '400')} 400w, ${this.getSafeImageUrl(newImg, 'webp', '800')} 800w`;
        }
      });
    });

    // Desktop Image Magnification Zoom
    viewport.addEventListener('mousemove', (e) => {
      // Don't execute on touch devices
      if (window.matchMedia('(max-width: 768px)').matches) return;

      lens.style.display = 'block';
      
      const bounds = viewport.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;

      // Adjust lens position
      let lensX = x - lens.offsetWidth / 2;
      let lensY = y - lens.offsetHeight / 2;

      // Boundaries check
      lensX = Math.max(0, Math.min(lensX, bounds.width - lens.offsetWidth));
      lensY = Math.max(0, Math.min(lensY, bounds.height - lens.offsetHeight));

      lens.style.left = `${lensX}px`;
      lens.style.top = `${lensY}px`;

      // Zoom Scale factor
      const zoomFactor = 2.0;
      const percentX = (lensX + lens.offsetWidth / 2) / bounds.width;
      const percentY = (lensY + lens.offsetHeight / 2) / bounds.height;

      mainImg.style.transform = `scale(${zoomFactor})`;
      mainImg.style.transformOrigin = `${percentX * 100}% ${percentY * 100}%`;
    });

    viewport.addEventListener('mouseleave', () => {
      lens.style.display = 'none';
      mainImg.style.transform = 'scale(1)';
      mainImg.style.transformOrigin = 'center center';
    });

    // Mobile Swipe Gesture Recognition
    let touchStartX = 0;
    let touchEndX = 0;

    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe(touchStartX, touchEndX);
    }, { passive: true });
  }

  static handleSwipe(startX, endX) {
    const diff = startX - endX;
    const threshold = 50; // swipe threshold in px
    
    // Find currently active thumb
    const thumbs = Array.from(this.container.querySelectorAll('.thumb-btn'));
    const activeIdx = thumbs.findIndex(b => b.classList.contains('active'));
    
    if (Math.abs(diff) > threshold) {
      let nextIdx = activeIdx;
      if (diff > 0) {
        // Swipe left -> Next image
        nextIdx = (activeIdx + 1) % thumbs.length;
      } else {
        // Swipe right -> Prev image
        nextIdx = (activeIdx - 1 + thumbs.length) % thumbs.length;
      }
      thumbs[nextIdx].click();
    }
  }

  // Handle sticky mobile footer scroll triggers
  static initStickyCtaScroll() {
    const stickyCta = document.getElementById('stickyMobileCta');
    if (!stickyCta) return;

    const handleScroll = () => {
      // Only show sticky on mobile / small screens
      if (!window.matchMedia('(max-width: 768px)').matches) {
        stickyCta.style.display = 'none';
        return;
      }

      const hash = window.location.hash;
      if (!hash.startsWith('#/product/')) {
        stickyCta.style.display = 'none';
        return;
      }

      const addToBagBtn = document.getElementById('btnAddToCart');
      if (addToBagBtn) {
        const bounds = addToBagBtn.getBoundingClientRect();
        // Show sticky CTA once the main Add to Bag button scrolls out of viewport
        if (bounds.bottom < 0) {
          stickyCta.style.display = 'flex';
        } else {
          stickyCta.style.display = 'none';
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Store reference to clean up if needed, or just let garbage collection handle it
    this.scrollHandler = handleScroll;
  }

  static updateStickyCtaUI() {
    const stickyCta = document.getElementById('stickyMobileCta');
    if (!stickyCta) return;

    const titleEl = stickyCta.querySelector('.sticky-cta-title');
    const priceEl = stickyCta.querySelector('.sticky-cta-price');
    
    if (titleEl && priceEl) {
      titleEl.textContent = this.product.name;
      
      // Calculate active base price with size adjustments
      let baseBDT = this.product.price.BDT;
      let baseUSD = this.product.price.USD;
      let baseEUR = this.product.price.EUR;
      
      if (this.config.size.includes('+15%')) {
        baseBDT *= 1.15; baseUSD *= 1.15; baseEUR *= 1.15;
      } else if (this.config.size.includes('+20%')) {
        baseBDT *= 1.20; baseUSD *= 1.20; baseEUR *= 1.20;
      } else if (this.config.size.includes('+25%')) {
        baseBDT *= 1.25; baseUSD *= 1.25; baseEUR *= 1.25;
      }

      const formatted = store.formatPrice({
        BDT: baseBDT * this.config.quantity,
        USD: baseUSD * this.config.quantity,
        EUR: baseEUR * this.config.quantity
      });

      priceEl.textContent = formatted;
    }
  }

  // Update dynamic values of the complete room bundle panel
  static updateBundlePrice() {
    const totalEl = document.getElementById('bundleTotalPrice');
    if (!totalEl) return;

    let totalBDT = this.product.price.BDT;
    let totalUSD = this.product.price.USD;
    let totalEUR = this.product.price.EUR;

    this.config.bundleProducts.forEach(id => {
      const p = store.getProductById(id);
      if (p) {
        totalBDT += p.price.BDT;
        totalUSD += p.price.USD;
        totalEUR += p.price.EUR;
      }
    });

    const formattedTotal = store.formatPrice({
      BDT: totalBDT,
      USD: totalUSD,
      EUR: totalEUR
    });

    totalEl.textContent = formattedTotal;
  }

  static bindEvents() {
    // Sizing selection clicks
    const sizeBtns = this.container.querySelectorAll('.size-chips .chip-btn');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.config.size = btn.getAttribute('data-value');
        this.updateStickyCtaUI();
      });
    });

    // Color selection clicks
    const colorBtns = this.container.querySelectorAll('.color-chips .color-btn');
    const colorLabel = this.container.querySelector('#selectedColorLabel');
    colorBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-value');
        this.config.color = val;
        if (colorLabel) colorLabel.textContent = val;
      });
    });

    // Quantity selectors clicks
    const qtyInput = this.container.querySelector('#qtyInput');
    const plusBtn = this.container.querySelector('#qtyPlus');
    const minusBtn = this.container.querySelector('#qtyMinus');

    if (plusBtn && minusBtn && qtyInput) {
      const updatePriceDisplay = () => {
        const detailPriceEl = this.container.querySelector('#detailPrice');
        if (detailPriceEl) {
          const multipliedPrice = {
            BDT: this.product.price.BDT * this.config.quantity,
            USD: this.product.price.USD * this.config.quantity,
            EUR: this.product.price.EUR * this.config.quantity
          };
          const totalStr = store.formatPrice(multipliedPrice);
          detailPriceEl.textContent = totalStr;
        }
      };

      plusBtn.addEventListener('click', () => {
        this.config.quantity += 1;
        qtyInput.value = this.config.quantity;
        updatePriceDisplay();
        this.updateStickyCtaUI();
      });
      minusBtn.addEventListener('click', () => {
        this.config.quantity = Math.max(1, this.config.quantity - 1);
        qtyInput.value = this.config.quantity;
        updatePriceDisplay();
        this.updateStickyCtaUI();
      });
    }

    // Add To Bag Main CTA click
    const addBtn = this.container.querySelector('#btnAddToCart');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        store.addToCart(this.product.id, this.config.quantity, {
          size: this.config.size,
          color: this.config.color
        });

        NotificationCenter.show({
          title: 'Piece Added to Bag',
          message: `${this.product.name} has been added to your checkout bag.`,
          type: 'success'
        });

        // Trigger BundleModal upsell if product has matching accessory set
        setTimeout(() => {
          if (this.product.completeTheSet && this.product.completeTheSet.length > 0) {
            this.bundleModal.open(this.product.id);
          } else {
            const cartBtn = document.getElementById('cartToggle');
            if (cartBtn) cartBtn.click();
          }
        }, 400);
      });
    }

    // Instant Checkout (Buy Now) click
    const buyNowBtn = this.container.querySelector('#btnBuyNow');
    if (buyNowBtn) {
      buyNowBtn.addEventListener('click', () => {
        // Clear cart first so they only buy this item instantly
        store.clearCart();
        
        // Add to cart
        store.addToCart(this.product.id, this.config.quantity, {
          size: this.config.size,
          color: this.config.color
        });

        // Navigate directly to checkout
        window.location.hash = '#/checkout';
      });
    }

    // Mobile sticky CTA button click hook
    const stickyAddToCartBtn = document.getElementById('stickyAddToCartBtn');
    if (stickyAddToCartBtn) {
      // Replace with clone to remove former page event listeners
      const clone = stickyAddToCartBtn.cloneNode(true);
      stickyAddToCartBtn.parentNode.replaceChild(clone, stickyAddToCartBtn);
      
      clone.addEventListener('click', () => {
        store.addToCart(this.product.id, this.config.quantity, {
          size: this.config.size,
          color: this.config.color
        });
        
        NotificationCenter.show({
          title: 'Piece Added to Bag',
          message: `${this.product.name} added via quick bar.`,
          type: 'success'
        });

        // Trigger BundleModal upsell on mobile
        setTimeout(() => {
          if (this.product.completeTheSet && this.product.completeTheSet.length > 0) {
            this.bundleModal.open(this.product.id);
          } else {
            const cartBtn = document.getElementById('cartToggle');
            if (cartBtn) cartBtn.click();
          }
        }, 400);
      });
    }

    // Wishlist Button detail click
    const wishBtn = this.container.querySelector('#btnWishlistDetail');
    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        store.toggleWishlist(this.product.id);
        const isAdded = store.isInWishlist(this.product.id);
        const icon = wishBtn.querySelector('i');
        
        if (isAdded) {
          wishBtn.classList.add('active');
          icon.className = 'fa-solid fa-heart';
          NotificationCenter.show({
            title: 'Added to Favorites',
            message: `${this.product.name} is now saved in your wishlist.`,
            type: 'success'
          });
        } else {
          wishBtn.classList.remove('active');
          icon.className = 'fa-regular fa-heart';
          NotificationCenter.show({
            title: 'Removed from Favorites',
            message: `${this.product.name} has been removed from your wishlist.`,
            type: 'warning'
          });
        }
      });
    }

    // WhatsApp Quick Order click event
    const waBtn = this.container.querySelector('#btnWhatsAppOrder');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const qty = this.config.quantity;
        const size = this.config.size;
        const color = this.config.color;
        
        let baseBDT = this.product.price.BDT;
        if (size.includes('+15%')) baseBDT *= 1.15;
        else if (size.includes('+20%')) baseBDT *= 1.20;
        else if (size.includes('+25%')) baseBDT *= 1.25;
        else if (size.includes('+30%')) baseBDT *= 1.30;
        else if (size.includes('+45%')) baseBDT *= 1.45;
        
        const lineTotal = Math.round(baseBDT * qty);
        
        const messageText = `হ্যালো Craftera, আমি এই প্রোডাক্টটি হোয়াটসঅ্যাপের মাধ্যমে অর্ডার করতে চাই:
- প্রোডাক্ট: ${this.product.name}
- পরিমাণ: ${qty} টি
- সাইজ: ${size}
- কালার: ${color}
- মোট মূল্য: ৳${lineTotal.toLocaleString('en-BD')}

অনুগ্রহ করে অর্ডারটি নিশ্চিত করুন।`;
        
        const waUrl = `https://wa.me/8801873711726?text=${encodeURIComponent(messageText)}`;
        window.open(waUrl, '_blank');
        
        // Track as conversion too
        if (window.crafteraApp && typeof window.crafteraApp.trackConversion === 'function') {
          window.crafteraApp.trackConversion();
        }
      });
    }

    // Open Customizer button
    const customizerBtn = this.container.querySelector('#btnOpenCustomizer');
    if (customizerBtn) {
      customizerBtn.addEventListener('click', () => {
        this.customizerModal.open(this.product.id);
      });
    }

    // Bundle Checkbox clicks
    const bundleChecks = this.container.querySelectorAll('.set-item-check');
    bundleChecks.forEach(check => {
      check.addEventListener('change', () => {
        const id = check.getAttribute('data-id');
        if (check.checked) {
          this.config.bundleProducts.push(id);
        } else {
          this.config.bundleProducts = this.config.bundleProducts.filter(x => x !== id);
        }
        this.updateBundlePrice();
      });
    });

    // Add Bundle to Bag main CTA click
    const addBundleBtn = this.container.querySelector('#btnAddBundle');
    if (addBundleBtn) {
      addBundleBtn.addEventListener('click', () => {
        // Add main product
        store.addToCart(this.product.id, 1, {
          size: this.config.size,
          color: this.config.color
        });

        // Add checked bundle products
        this.config.bundleProducts.forEach(id => {
          const bp = store.getProductById(id);
          if (bp) {
            store.addToCart(id, 1, {
              size: bp.options.sizes[0],
              color: bp.options.colors[0].name
            });
          }
        });

        NotificationCenter.show({
          title: 'Ensemble Added to Bag',
          message: 'All matching decor items have been added to your bag.',
          type: 'success'
        });

        // Slide open the cart drawer
        setTimeout(() => {
          const cartBtn = document.getElementById('cartToggle');
          if (cartBtn) cartBtn.click();
        }, 400);
      });
    }

    // Wishlist Toggles on related grid cards
    const relatedWishBtns = this.container.querySelectorAll('.card-wishlist-btn');
    relatedWishBtns.forEach(btn => {
      if (btn.id === 'btnWishlistDetail') return; // skip main detail button
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        store.toggleWishlist(id);
        
        const isAdded = store.isInWishlist(id);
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

    // Quick Add button handlers for related products
    const quickAddBtns = this.container.querySelectorAll('.btn-quick-add');
    quickAddBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        const product = store.getProductById(id);
        if (!product) return;
        
        // Grab first option values by default for quick adding
        const defaultOptions = {
          size: product.options.sizes ? product.options.sizes[0] : 'Standard',
          color: product.options.colors ? product.options.colors[0].name : 'Default'
        };

        store.addToCart(id, 1, defaultOptions);
        
        NotificationCenter.show({
          title: 'Added to Bag',
          message: `${product.name} (Standard) added to cart.`,
          type: 'success'
        });

        // Trigger slide-open cart drawer for tactile shopping validation
        setTimeout(() => {
          const cartBtn = document.getElementById('cartToggle');
          if (cartBtn) cartBtn.click();
        }, 300);
      });
    });
  }
}
