/* ==========================================================================
   Craftera Product Quick View Modal Component
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from './NotificationCenter.js';

export class QuickViewModal {
  constructor() {
    this.overlay = null;
    this.product = null;
    this.quantity = 1;
    this.createElements();
  }

  createElements() {
    if (document.getElementById('quickViewModal')) return;

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.id = 'quickViewModal';
    
    document.body.appendChild(this.overlay);
    this.bindEvents();
  }

  bindEvents() {
    // Dismiss modal click outside
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    // Handle clicks inside the modal (Event delegation)
    this.overlay.addEventListener('click', (e) => {
      const target = e.target;
      
      // Close Button
      if (target.closest('.modal-close-btn')) {
        this.close();
      }

      // Quantity Adjustment
      const qtyBtn = target.closest('.qty-btn');
      if (qtyBtn) {
        const change = parseInt(qtyBtn.getAttribute('data-change'));
        this.quantity = Math.max(1, this.quantity + change);
        const input = this.overlay.querySelector('.qty-input');
        if (input) input.value = this.quantity;
      }

      // Add to Cart
      if (target.closest('#qvAddToCartBtn')) {
        this.addToCart();
      }

      // Buy Now
      if (target.closest('#qvBuyNowBtn')) {
        this.buyNow();
      }
    });
  }

  open(productId) {
    this.product = store.getProductById(productId);
    if (!this.product) return;

    this.quantity = 1; // reset quantity
    this.render();
    this.overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  addToCart() {
    // Safe array access with optional chaining
    const defaultOptions = {
      size: this.product.options?.sizes?.[0] || 'Standard',
      color: this.product.options?.colors?.[0]?.name || 'Default'
    };

    store.addToCart(this.product.id, this.quantity, defaultOptions);

    NotificationCenter.show({
      title: 'Added to Bag',
      message: `${this.product.name} has been added to your cart.`,
      type: 'success'
    });

    this.close();

    // Trigger slide-open cart drawer
    setTimeout(() => {
      const cartBtn = document.getElementById('cartToggle');
      if (cartBtn) cartBtn.click();
    }, 300);
  }

  buyNow() {
    // Safe array access with optional chaining
    const defaultOptions = {
      size: this.product.options?.sizes?.[0] || 'Standard',
      color: this.product.options?.colors?.[0]?.name || 'Default'
    };

    store.addToCart(this.product.id, this.quantity, defaultOptions);
    this.close();
    window.location.hash = '#/checkout';
  }

  render() {
    const p = this.product;
    const formattedPrice = store.formatPrice(p.price);
    
    const hasDiscount = p.discountPercent > 0;
    const discountFactor = (100 - (p.discountPercent || 0)) / 100;
    const discountedPrice = {
      BDT: Math.round(p.price.BDT * discountFactor),
      USD: Math.round(p.price.USD * discountFactor),
      EUR: Math.round(p.price.EUR * discountFactor)
    };
    const formattedDiscountedPrice = store.formatPrice(discountedPrice);

    // Safe array access for product options
    const sizeStr = p.options?.sizes?.join(', ') || 'Standard';
    const materialStr = p.category === 'decor' || p.category === 'ceramics' ? 'Natural Clay' : p.category === 'lighting' ? 'FSC Certified Bamboo' : 'Premium Natural Rattan';

    let html = `
      <div class="modal-container quick-view-container" style="max-width: 860px; width: 90%; display: flex; flex-direction: row; background: #1A1A1A; color: #FAF9F6; border-radius: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); box-shadow: var(--shadow-toast);">
        
        <!-- Left Side: Product Image -->
        <div class="qv-image-panel" style="flex: 1.1; background: #262626; display: flex; align-items: center; justify-content: center; position: relative;">
          <img src="${p.images[0]}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover; max-height: 480px;">
          ${hasDiscount ? `
            <span style="position: absolute; top: 1.5rem; left: 1.5rem; background-color: var(--color-accent); color: white; padding: 0.25rem 0.75rem; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; border-radius: 4px; letter-spacing: 0.05em;">
              -${p.discountPercent}% OFF
            </span>
          ` : ''}
        </div>

        <!-- Right Side: Product details -->
        <div class="qv-info-panel" style="flex: 0.9; padding: 2.5rem; display: flex; flex-direction: column; justify-content: space-between; max-height: 480px; overflow-y: auto; position: relative;">
          
          <!-- Close button -->
          <button class="modal-close-btn" aria-label="Close modal" style="position: absolute; top: 1.5rem; right: 1.5rem; background: none; border: none; color: #FAF9F6; font-size: 1.25rem; cursor: pointer; opacity: 0.7; transition: opacity 0.2s;"><i class="fa-solid fa-xmark"></i></button>

          <div>
            <span style="font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-accent);">${p.category.toUpperCase()}</span>
            <h2 style="font-family: var(--font-serif); font-size: 1.8rem; margin: 0.5rem 0 1rem 0; font-weight: 500; line-height: 1.2;">${p.name}</h2>
            
            <!-- Pricing -->
            <div style="font-size: 1.35rem; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.75rem;">
              ${hasDiscount ? `
                <span style="text-decoration: line-through; color: #888; font-size: 1.1rem;">${formattedPrice}</span>
                <span style="color: var(--color-accent); font-weight: 600;">${formattedDiscountedPrice}</span>
              ` : `
                <span>${formattedPrice}</span>
              `}
            </div>

            <!-- Specs list -->
            <div style="font-size: 0.85rem; color: #CCC; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; line-height: 1.5;">
              <div><strong>Size Option:</strong> ${sizeStr}</div>
              <div><strong>Material:</strong> ${materialStr}</div>
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                <i class="fa-solid fa-circle-check" style="color: #25D366; font-size: 0.85rem;"></i>
                <span style="color: #25D366; font-weight: 500;">In Stock</span>
              </div>
            </div>
          </div>

          <!-- Actions Footer -->
          <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 0.85rem; font-weight: 500; color: #FAF9F6;">Quantity</span>
              <div class="quantity-selector" style="border: 1px solid rgba(255,255,255,0.2); background: transparent;">
                <button class="qty-btn" data-change="-1" style="color: #FAF9F6;"><i class="fa-solid fa-minus"></i></button>
                <input type="number" class="qty-input" value="${this.quantity}" readonly style="color: #FAF9F6; background: transparent;">
                <button class="qty-btn" data-change="1" style="color: #FAF9F6;"><i class="fa-solid fa-plus"></i></button>
              </div>
            </div>

            <div style="display: flex; gap: 0.75rem;">
              <button class="btn btn-primary" id="qvAddToCartBtn" style="flex: 1; border: 1px solid #FAF9F6; color: #FAF9F6; background: transparent; padding: 0.85rem 1rem; border-radius: 4px; font-weight: 600; cursor: pointer; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; transition: all 0.2s;">
                Add to Cart
              </button>
              <button class="btn" id="qvBuyNowBtn" style="flex: 1; background: var(--color-accent); border: 1px solid var(--color-accent); color: #1A1A1A; padding: 0.85rem 1rem; border-radius: 4px; font-weight: 600; cursor: pointer; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; transition: all 0.2s;">
                Buy Now
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    this.overlay.innerHTML = html;
  }
}
