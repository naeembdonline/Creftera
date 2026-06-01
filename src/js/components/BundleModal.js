/* ==========================================================================
   Craftera One-Tap Cross-Sell Bundle Modal
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from './NotificationCenter.js';

export class BundleModal {
  constructor() {
    this.overlay = null;
    this.productId = '';
    this.createElements();
  }

  createElements() {
    if (document.getElementById('bundleModal')) return;

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.id = 'bundleModal';
    
    document.body.appendChild(this.overlay);
    this.bindEvents();
  }

  bindEvents() {
    // Close click outside
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    // Close button and quick add buttons
    this.overlay.addEventListener('click', (e) => {
      const target = e.target;

      if (target.closest('.modal-close-btn') || target.closest('#btnDismissBundle')) {
        this.close();
      }

      // Add single accessory to cart
      const addAccessoryBtn = target.closest('.btn-add-accessory');
      if (addAccessoryBtn) {
        const id = addAccessoryBtn.getAttribute('data-id');
        const product = store.getProductById(id);
        
        const defaultOptions = {
          size: product.options.sizes[0],
          color: product.options.colors[0].name
        };

        store.addToCart(id, 1, defaultOptions);
        
        NotificationCenter.show({
          title: 'Accessory Added',
          message: `${product.name} has been added to your bag.`,
          type: 'success'
        });

        // Disable button to show it has been added
        addAccessoryBtn.textContent = '✓ Added';
        addAccessoryBtn.disabled = true;
        addAccessoryBtn.style.backgroundColor = 'var(--color-sage)';
        addAccessoryBtn.style.borderColor = 'var(--color-sage)';
        addAccessoryBtn.style.color = 'var(--color-bg)';

        // Open cart drawer shortly after
        setTimeout(() => {
          this.close();
          const cartBtn = document.getElementById('cartToggle');
          if (cartBtn) cartBtn.click();
        }, 800);
      }
    });
  }

  open(productId) {
    this.productId = productId;
    this.product = store.getProductById(productId);
    
    if (!this.product || !this.product.completeTheSet || this.product.completeTheSet.length === 0) return;

    this.render();
    this.overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  render() {
    const p = this.product;
    
    // Get accessory details from database
    const accessories = p.completeTheSet
      .map(id => store.getProductById(id))
      .filter(x => x !== undefined);

    let html = `
      <div class="modal-container" style="max-width: 520px; display: flex; flex-direction: column; padding: 2.5rem; gap: 1.5rem; text-align: center; position: relative; border-radius: var(--border-radius-sm);">
        <button class="modal-close-btn" aria-label="Close modal"><i class="fa-solid fa-xmark"></i></button>
        
        <div style="font-size: 2rem; color: var(--color-accent);"><i class="fa-solid fa-wand-magic-sparkles"></i></div>
        
        <div class="product-meta-top" style="align-items: center;">
          <span class="product-cat">Complete Your Space</span>
          <h3 style="font-size: 1.35rem; margin-top: 0.25rem;">Complete the Set</h3>
          <p style="font-size: 0.85rem; max-width: 400px; margin: 0.5rem auto 0;">Add matching wabi-sabi details to pair perfectly with your new <strong>${p.name}</strong>.</p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; text-align: left; margin-top: 0.5rem;">
          ${accessories.map(acc => {
            const formatted = store.formatPrice(acc.price);
            return `
              <div class="bundle-item" style="background-color: var(--color-card-bg); padding: 1rem; border-radius: var(--border-radius-sm); border: 1px solid var(--color-border); align-items: center;">
                <div class="bundle-item-left">
                  <img src="${acc.images[0]}" alt="${acc.name}" class="bundle-item-img" style="width: 60px; height: 60px;">
                  <div class="bundle-item-details">
                    <span class="bundle-item-name" style="font-size: 0.9rem;">${acc.name}</span>
                    <span class="bundle-item-price" style="font-size: 0.8rem; margin-top: 0.15rem;">${formatted}</span>
                  </div>
                </div>
                <button class="btn btn-secondary btn-sm btn-add-accessory" data-id="${acc.id}" style="padding: 0.4rem 1rem; font-size: 0.7rem; letter-spacing: 0.05em; height: 36px; min-width: 90px; text-align: center;">
                  + Add
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 0.5rem; justify-content: center; width: 100%;">
          <button class="btn btn-secondary btn-block btn-sm" id="btnDismissBundle" style="letter-spacing: 0.1em;">Skip & Continue</button>
        </div>
      </div>
    `;

    this.overlay.innerHTML = html;
  }
}
