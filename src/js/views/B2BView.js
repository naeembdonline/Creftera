/* ==========================================================================
   Craftera B2B Portal View
   ========================================================================== */

import { store, B2B_DISCOUNT_TIERS } from '../store.js';
import { NotificationCenter } from '../components/NotificationCenter.js';

export class B2BView {
  static render(container) {
    this.container = container;
    
    // Default initial calculator values
    this.calcState = {
      productId: 'brass-mirror',
      quantity: 15,
      material: 'Natural Rattan',
      currency: store.state.currentCurrency
    };

    this.drawMarkup();
    this.bindEvents();
    this.calculateWholesale();
  }

  static drawMarkup() {
    const products = store.getProducts();
    const activeProduct = store.getProductById(this.calcState.productId);
    
    let html = `
      <!-- B2B Portal Banner -->
      <section class="b2b-hero">
        <div class="container">
          <div class="b2b-hero-content">
            <span class="b2b-hero-tag">Global Wholesale & Logistics</span>
            <h2>Architectural B2B Solutions</h2>
            <p style="max-width: 600px; margin: 0 auto; color: var(--color-text-light);">
              We supply high-end minimalist home decor to hospitality groups, retail partners, and design firms globally. Utilize our volume discount calculator below.
            </p>
          </div>
        </div>
      </section>

      <!-- Calculator Section -->
      <section class="b2b-calculator-section">
        <div class="container">
          <div class="b2b-calc-grid">
            
            <!-- Left Panel: Interactive Calculator Form -->
            <div class="calculator-card">
              <h3 class="calc-title">Wholesale Volume Calculator</h3>
              <form class="calculator-form" id="wholesaleCalcForm">
                
                <div class="form-group">
                  <label class="form-label" for="calcProduct">Select Base Design Piece</label>
                  <select id="calcProduct" class="form-input" style="appearance: auto; padding: 0.85rem;">
                    ${products.map(p => `
                      <option value="${p.id}" ${p.id === this.calcState.productId ? 'selected' : ''}>${p.name}</option>
                    `).join('')}
                  </select>
                </div>

                <div class="form-group-row">
                  <div class="form-group">
                    <label class="form-label" for="calcQty">Order Quantity (Units)</label>
                    <input type="number" id="calcQty" class="form-input" min="1" value="${this.calcState.quantity}">
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label" for="calcCurrency">Currency</label>
                    <select id="calcCurrency" class="form-input" style="appearance: auto; padding: 0.85rem;">
                      <option value="USD">🇺🇸 USD ($)</option>
                      <option value="EUR">🇪🇺 EUR (€)</option>
                      <option value="BDT">🇧🇩 BDT (৳)</option>
                    </select>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="calcMaterial">Material Override Spec</label>
                  <select id="calcMaterial" class="form-input" style="appearance: auto; padding: 0.85rem;">
                    <!-- Injected dynamically based on selected product -->
                  </select>
                </div>

                <button type="button" class="btn btn-primary btn-block" id="btnAddWholesaleCart" style="margin-top: 1rem;">
                  Add Wholesale Cargo to Cart
                </button>
              </form>
            </div>

            <!-- Right Panel: Live Invoice Estimation and Discount Tiers -->
            <div class="tier-chart-pane">
              <h3 class="calc-title" style="margin-bottom: 1rem; border-bottom: none; padding-bottom: 0;">Estimate Valuation</h3>
              
              <!-- Live figures -->
              <div style="background-color: var(--color-white); padding: 1.5rem; border-radius: var(--border-radius-sm); border: 1px solid var(--color-border); display: flex; flex-direction: column; gap: 0.75rem;">
                <div class="cart-summary-row">
                  <span>Unit Base Price</span>
                  <span id="calcUnitBase">৳0</span>
                </div>
                <div class="cart-summary-row">
                  <span>Material Surcharges</span>
                  <span id="calcUnitSurcharge">৳0</span>
                </div>
                <div class="cart-summary-row" id="calcDiscountRow" style="color: var(--color-sage);">
                  <span>Volume Discount (<span id="calcDiscountPercent">0</span>%)</span>
                  <span id="calcDiscountValue">-৳0</span>
                </div>
                <div class="cart-summary-row total" style="border-top: 1px solid var(--color-border); padding-top: 0.75rem; margin-top: 0.25rem;">
                  <span>Wholesale Total</span>
                  <span id="calcTotalValue">৳0</span>
                </div>
              </div>

              <!-- Freight Estimator (Tactile conversion builder) -->
              <div style="margin-top: 0.5rem; background-color: var(--color-white); padding: 1.25rem; border-radius: var(--border-radius-sm); border: 1px solid var(--color-border);">
                <h4 style="font-family: var(--font-sans); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 0.5rem;"><i class="fa-solid fa-ship"></i> Cargo Freight & Volume Estimates</h4>
                <div class="cart-summary-row" style="font-size: 0.8rem; margin-bottom: 0.4rem;">
                  <span>Total Volume (CBM)</span>
                  <span id="calcCbm">0.0 CBM</span>
                </div>
                <div class="cart-summary-row" style="font-size: 0.8rem;">
                  <span>Recommended Cargo Mode</span>
                  <span id="calcFreightMode" style="font-weight: 500;">LCL Ocean Cargo</span>
                </div>
              </div>

              <!-- Discount tier reference matrix -->
              <div style="margin-top: 0.5rem;">
                <h4 style="font-family: var(--font-sans); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 0.5rem;">B2B Wholesale Discount Matrix</h4>
                <table class="tier-table">
                  <thead>
                    <tr>
                      <th>Quantity Tier</th>
                      <th>Discount Rate</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="tierTableBody">
                    <!-- Injected dynamically -->
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        </div>
      </section>
    `;

    this.container.innerHTML = html;
  }

  static bindEvents() {
    const productSelect = this.container.querySelector('#calcProduct');
    const qtyInput = this.container.querySelector('#calcQty');
    const currencySelect = this.container.querySelector('#calcCurrency');
    const materialSelect = this.container.querySelector('#calcMaterial');
    const addWholesaleBtn = this.container.querySelector('#btnAddWholesaleCart');

    // Populate materials list on product changes
    const populateMaterials = () => {
      const p = store.getProductById(productSelect.value);
      materialSelect.innerHTML = '';
      
      const customOptions = [];
      if (p.options.custom) {
        Object.values(p.options.custom).forEach(arr => {
          customOptions.push(...arr);
        });
      }
      
      // Fallback colors if custom parameters don't exist
      if (customOptions.length === 0) {
        p.options.colors.forEach(c => customOptions.push(c.name));
      }

      customOptions.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        materialSelect.appendChild(option);
      });
      
      this.calcState.material = customOptions[0];
    };

    populateMaterials();

    // Event updates
    productSelect.addEventListener('change', (e) => {
      this.calcState.productId = e.target.value;
      populateMaterials();
      this.calculateWholesale();
    });

    qtyInput.addEventListener('input', (e) => {
      this.calcState.quantity = Math.max(1, parseInt(e.target.value) || 1);
      this.calculateWholesale();
    });

    currencySelect.value = this.calcState.currency;
    currencySelect.addEventListener('change', (e) => {
      const selected = e.target.value;
      this.calcState.currency = selected;
      store.setCurrency(selected);
      this.calculateWholesale();
    });

    materialSelect.addEventListener('change', (e) => {
      this.calcState.material = e.target.value;
      this.calculateWholesale();
    });

    // Add Wholesale Cargo to Cart click
    if (addWholesaleBtn) {
      addWholesaleBtn.addEventListener('click', () => {
        const product = store.getProductById(this.calcState.productId);
        
        // Push computed custom line price wholesale product directly into cart
        store.state.cart.push({
          id: `${product.id}_wholesale_${Date.now()}`,
          productId: product.id,
          name: `Wholesale ${product.name} (Bulk)`,
          image: product.images[0],
          price: this.calcState.computedWholesalePrice, // overridden calculated B2B tier price
          options: {
            quantity: this.calcState.quantity,
            customMaterial: this.calcState.material,
            isB2bWholesale: 'true'
          },
          quantity: this.calcState.quantity
        });

        store.saveCart();
        
        NotificationCenter.show({
          title: 'Bulk Order Added',
          message: `${this.calcState.quantity}x ${product.name} added to cart at wholesale pricing.`,
          type: 'success'
        });

        // Trigger slide-open cart sidebar
        setTimeout(() => {
          const cartBtn = document.getElementById('cartToggle');
          if (cartBtn) cartBtn.click();
        }, 400);
      });
    }
  }

  // B2B math calculation engine
  static calculateWholesale() {
    const p = store.getProductById(this.calcState.productId);
    const qty = this.calcState.quantity;
    const curCode = this.calcState.currency;

    // Surcharges for premium materials (Teak wood, crackle glaze etc.)
    let surchargeBDT = 0;
    let surchargeUSD = 0;
    let surchargeEUR = 0;

    const m = this.calcState.material;
    if (m === 'Treated Teak' || m === 'Crackle Glaze' || m === 'Charcoal Black') {
      surchargeBDT = 1800; surchargeUSD = 20; surchargeEUR = 18;
    } else if (m === 'Sage Velvet' || m === 'Terracotta Bouclé') {
      surchargeBDT = 1200; surchargeUSD = 12; surchargeEUR = 10;
    }

    const unitBaseBDT = p.price.BDT + surchargeBDT;
    const unitBaseUSD = p.price.USD + surchargeUSD;
    const unitBaseEUR = p.price.EUR + surchargeEUR;

    // Apply Tier discounts based on unit volumes
    let discount = 0;
    for (let i = B2B_DISCOUNT_TIERS.length - 1; i >= 0; i--) {
      const tier = B2B_DISCOUNT_TIERS[i];
      if (qty >= tier.minQty) {
        discount = tier.discount;
        break;
      }
    }

    const subtotalBDT = unitBaseBDT * qty;
    const subtotalUSD = unitBaseUSD * qty;
    const subtotalEUR = unitBaseEUR * qty;

    const discountBDT = subtotalBDT * discount;
    const discountUSD = subtotalUSD * discount;
    const discountEUR = subtotalEUR * discount;

    const totalBDT = subtotalBDT - discountBDT;
    const totalUSD = subtotalUSD - discountUSD;
    const totalEUR = subtotalEUR - discountEUR;

    // Update global calculation state for cart additions
    this.calcState.computedWholesalePrice = {
      BDT: Math.round(unitBaseBDT - (unitBaseBDT * discount)),
      USD: Math.round(unitBaseUSD - (unitBaseUSD * discount)),
      EUR: Math.round(unitBaseEUR - (unitBaseEUR * discount))
    };

    // Render numbers in active currency
    const format = (bdt, usd, eur) => {
      return store.formatPrice({ BDT: bdt, USD: usd, EUR: eur });
    };

    document.getElementById('calcUnitBase').textContent = format(p.price.BDT, p.price.USD, p.price.EUR);
    document.getElementById('calcUnitSurcharge').textContent = format(surchargeBDT, surchargeUSD, surchargeEUR);
    document.getElementById('calcDiscountPercent').textContent = (discount * 100).toFixed(0);
    document.getElementById('calcDiscountValue').textContent = `-${format(discountBDT, discountUSD, discountEUR)}`;
    document.getElementById('calcTotalValue').textContent = format(totalBDT, totalUSD, totalEUR);

    // Calculate cargo ocean volume (CBM - cubic meters) estimations
    // Average unit sizes: Armchair is 0.4 CBM, Lamp is 0.1 CBM, Vase is 0.04 CBM, Mirror is 0.2 CBM
    let cbmPerUnit = 0.04;
    if (p.id === 'lounge-chair') cbmPerUnit = 0.45;
    if (p.id === 'pendant-light') cbmPerUnit = 0.12;
    if (p.id === 'brass-mirror') cbmPerUnit = 0.22;

    const totalCbm = cbmPerUnit * qty;
    document.getElementById('calcCbm').textContent = `${totalCbm.toFixed(2)} CBM`;

    // Recommend Cargo Mode
    let freightMode = 'Air Courier (Express LCL)';
    if (totalCbm > 15) {
      freightMode = '40ft Standard Ocean Container (FCL)';
    } else if (totalCbm > 5) {
      freightMode = '20ft Standard Ocean Container (FCL)';
    } else if (totalCbm > 0.5) {
      freightMode = 'Ocean Freight consolidator (LCL)';
    }
    document.getElementById('calcFreightMode').textContent = freightMode;

    // Render Matrix Table
    const tableBody = document.getElementById('tierTableBody');
    if (tableBody) {
      tableBody.innerHTML = B2B_DISCOUNT_TIERS.map(tier => {
        const isActive = qty >= tier.minQty && (
          // Is it the highest active tier or within bounds?
          B2B_DISCOUNT_TIERS.indexOf(tier) === B2B_DISCOUNT_TIERS.length - 1 ||
          qty < B2B_DISCOUNT_TIERS[B2B_DISCOUNT_TIERS.indexOf(tier) + 1].minQty
        );
        
        return `
          <tr class="${isActive ? 'active-tier' : ''}">
            <td>${tier.minQty}+ Units</td>
            <td>${(tier.discount * 100).toFixed(0)}% Off</td>
            <td>${isActive ? '✓ Active' : (qty < tier.minQty ? 'Locked' : 'Qualified')}</td>
          </tr>
        `;
      }).join('');
    }
  }
}
