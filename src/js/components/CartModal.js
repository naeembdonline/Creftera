/* ==========================================================================
   Craftera Slide-Out Quick Cart Component
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from './NotificationCenter.js';

export class CartModal {
  constructor() {
    this.isCollapsed = false;
    this.createElements();
    this.bindEvents();
    
    // Subscribe to store changes to re-render
    store.subscribe(() => this.render());
  }

  createElements() {
    // If elements already exist, do not recreate
    if (document.getElementById('cartSidebar')) return;

    // Overlay (transparent on desktop, visible on mobile)
    this.overlay = document.createElement('div');
    this.overlay.className = 'cart-overlay';
    this.overlay.id = 'cartOverlay';
    document.body.appendChild(this.overlay);

    // Sidebar panel
    this.sidebar = document.createElement('div');
    this.sidebar.className = 'cart-sidebar';
    this.sidebar.id = 'cartSidebar';
    document.body.appendChild(this.sidebar);

    // Mini bubble widget (shown when collapsed)
    this.miniBubble = document.createElement('div');
    this.miniBubble.className = 'cart-mini-bubble';
    this.miniBubble.id = 'cartMiniBubble';
    this.miniBubble.innerHTML = `
      <span class="cart-mini-bubble-count">0 items</span>
      <span class="cart-mini-bubble-total">৳0</span>
    `;
    document.body.appendChild(this.miniBubble);

    this.render();
  }

  bindEvents() {
    // Close cart on overlay click
    this.overlay.addEventListener('click', () => this.close());

    // Mini bubble click → expand sidebar
    this.miniBubble.addEventListener('click', () => this._setCollapsed(false));

    // Event delegation on sidebar
    this.sidebar.addEventListener('click', (e) => {
      const target = e.target;

      // Close button
      if (target.closest('.cart-close-btn')) {
        this.close();
      }

      // Collapse / expand button
      if (target.closest('.cart-collapse-btn')) {
        this._setCollapsed(!this.isCollapsed);
      }

      // Collapsed header click → expand
      if (this.isCollapsed && target.closest('.cart-header')) {
        this._setCollapsed(false);
      }

      // Quantity buttons
      const qtyBtn = target.closest('.cart-qty-btn');
      if (qtyBtn) {
        const itemId = qtyBtn.getAttribute('data-id');
        const change = parseInt(qtyBtn.getAttribute('data-change'));
        const val = this.sidebar.querySelector(`.cart-qty-val[data-id="${itemId}"]`);
        if (val) {
          const newQty = parseInt(val.textContent) + change;
          store.updateCartQuantity(itemId, newQty);
        }
      }

      // Delete item
      const removeBtn = target.closest('.cart-item-remove');
      if (removeBtn) {
        const itemId = removeBtn.getAttribute('data-id');
        store.removeFromCart(itemId);
        NotificationCenter.show({
          title: 'Item Removed',
          message: 'Item has been removed from your cart.',
          type: 'warning'
        });
      }

      // Checkout Button
      if (target.closest('#checkoutBtn')) {
        this.close();
        window.location.hash = '#/checkout';
      }

      // Keep Shopping Button
      if (target.closest('#keepShoppingBtn')) {
        this.close();
      }
    });
  }

  _setCollapsed(collapsed) {
    this.isCollapsed = collapsed;
    if (collapsed) {
      this.sidebar.classList.add('collapsed');
      this.miniBubble.classList.add('show');
      document.body.classList.add('cart-collapsed');
    } else {
      this.sidebar.classList.remove('collapsed');
      this.miniBubble.classList.remove('show');
      document.body.classList.remove('cart-collapsed');
    }
    this._updateMiniBubble();
  }

  _updateMiniBubble() {
    const totals = store.getCartTotals();
    const countEl = this.miniBubble.querySelector('.cart-mini-bubble-count');
    const totalEl = this.miniBubble.querySelector('.cart-mini-bubble-total');
    if (countEl) countEl.textContent = `${totals.totalItems} item${totals.totalItems !== 1 ? 's' : ''}`;
    if (totalEl) totalEl.textContent = store.formatPrice({ BDT: totals.subtotal, USD: totals.subtotal, EUR: totals.subtotal });
  }

  open() {
    this.overlay.classList.add('show');
    this.sidebar.classList.add('show');
    document.body.classList.add('cart-open');
    // Auto-expand when opening
    this._setCollapsed(false);
  }

  close() {
    this.overlay.classList.remove('show');
    this.sidebar.classList.remove('show');
    document.body.classList.remove('cart-open');
    document.body.classList.remove('cart-collapsed');
    this.isCollapsed = false;
    this.sidebar.classList.remove('collapsed');
    this.miniBubble.classList.remove('show');
  }

  toggle() {
    const isOpen = this.sidebar.classList.contains('show');
    if (isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  // Render items and pricing — NO B2B bulk discount for retail customers
  render() {
    if (!this.sidebar) return;

    const state = store.state;
    const totals = store.getCartTotals();

    // Preserve cart-open state across re-renders (prevents cart from closing when items are added)
    const wasCartOpen = document.body.classList.contains('cart-open');
    const wasCollapsed = this.isCollapsed;

    // Update mini bubble regardless of collapsed state
    this._updateMiniBubble();

    // Build header with collapse toggle
    const collapseIcon = this.isCollapsed ? 'fa-chevron-right' : 'fa-chevron-left';
    let html = `
      <div class="cart-header">
        <h3 class="cart-header-title"><i class="fa-solid fa-bag-shopping"></i> Your Collection</h3>
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <button class="cart-collapse-btn" aria-label="${this.isCollapsed ? 'Expand cart' : 'Collapse cart'}" title="${this.isCollapsed ? 'Expand' : 'Collapse'}">
            <i class="fa-solid ${collapseIcon}"></i>
          </button>
          <button class="cart-close-btn" aria-label="Close Cart"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </div>
    `;

    // Cart list
    html += `<div class="cart-items-list">`;

    if (state.cart.length === 0) {
      html += `
        <div class="cart-empty-state">
          <i class="fa-solid fa-wind"></i>
          <p>Your bag is empty.</p>
          <a href="#/" class="btn btn-secondary btn-sm" id="keepShoppingBtn" style="margin-top: 1rem;">Discover Pieces</a>
        </div>
      `;
    } else {
      state.cart.forEach(item => {
        const displayPrice = store.formatPrice({
          BDT: item.price.BDT * item.quantity,
          USD: item.price.USD * item.quantity,
          EUR: item.price.EUR * item.quantity
        });

        const specs = [];
        if (item.options.size) specs.push(`Size: ${item.options.size}`);
        if (item.options.color) specs.push(`Fabric/Color: ${item.options.color}`);
        if (item.options.customWood) specs.push(`Wood: ${item.options.customWood}`);
        if (item.options.customHeight) specs.push(`H: ${item.options.customHeight}cm`);
        if (item.options.customWidth) specs.push(`W: ${item.options.customWidth}cm`);
        if (item.options.customName) specs.push(`Eng: "${item.options.customName}"`);

        const specString = specs.length > 0 ? specs.join(' | ') : 'Standard';

        html += `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
              <div class="cart-item-top">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-specs">${specString}</span>
              </div>
              <div class="cart-item-bottom">
                <span class="cart-item-price">${displayPrice}</span>
                <div class="cart-item-qty">
                  <button class="cart-qty-btn" data-id="${item.id}" data-change="-1"><i class="fa-solid fa-minus"></i></button>
                  <span class="cart-qty-val" data-id="${item.id}">${item.quantity}</span>
                  <button class="cart-qty-btn" data-id="${item.id}" data-change="1"><i class="fa-solid fa-plus"></i></button>
                </div>
              </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        `;
      });
    }

    html += `</div>`; // Close cart-items-list

    // Footer — simple totals, NO B2B wholesale discount tiers for retail customers
    if (state.cart.length > 0) {
      const formattedSubtotal = store.formatPrice({
        BDT: totals.subtotal, USD: totals.subtotal, EUR: totals.subtotal
      });

      const formattedTotal = store.formatPrice({
        BDT: totals.total, USD: totals.total, EUR: totals.total
      });

      const formattedShipping = totals.shipping > 0 ? store.formatPrice({
        BDT: totals.shipping, USD: totals.shipping, EUR: totals.shipping
      }) : 'Free';

      html += `
        <div class="cart-footer">
          <div class="cart-summary-row">
            <span>Subtotal <span style="opacity:0.5;font-size:0.8em;">(${totals.totalItems} items)</span></span>
            <span>${formattedSubtotal}</span>
          </div>
          <div class="cart-summary-row">
            <span>Shipping</span>
            <span style="color:var(--color-sage);">${formattedShipping}</span>
          </div>
          <div class="cart-summary-row total">
            <span>Total</span>
            <span>${formattedTotal}</span>
          </div>
          <button class="btn btn-primary btn-block" id="checkoutBtn" style="margin-top:0.5rem;">
            Proceed to Checkout
          </button>
        </div>
      `;
    }

    this.sidebar.innerHTML = html;

    // Restore cart-open state after re-render (ensures cart stays visible when adding items)
    if (wasCartOpen) {
      document.body.classList.add('cart-open');
      this.sidebar.classList.add('show');
      this.overlay.classList.add('show');
    }
    if (wasCollapsed) {
      this.sidebar.classList.add('collapsed');
      document.body.classList.add('cart-collapsed');
    }
  }
}
