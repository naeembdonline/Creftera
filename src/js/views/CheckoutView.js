/* ==========================================================================
   Craftera Checkout View
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from '../components/NotificationCenter.js';

export class CheckoutView {
  static render(container) {
    this.container = container;
    this.activeTab = 'cod'; // default
    
    const cartState = store.state.cart;
    if (cartState.length === 0) {
      this.renderEmptyState();
    } else {
      this.drawMarkup();
      this.bindEvents();
    }
  }

  static renderEmptyState() {
    this.container.innerHTML = `
      <div class="container" style="padding: 10rem 2rem; text-align: center;">
        <i class="fa-solid fa-basket-shopping" style="font-size: 3rem; color: var(--color-border-dark); margin-bottom: 1.5rem;"></i>
        <h2>Your Bag is Empty</h2>
        <p style="margin-bottom: 2rem;">You must place a piece in your bag before checking out.</p>
        <a href="#/" class="btn btn-primary">Discover Pieces</a>
      </div>
    `;
  }

  static drawMarkup() {
    const cart = store.state.cart;
    const totals = store.getCartTotals();
    const currency = store.getCurrencyDetails();

    let html = `
      <section class="checkout-section">
        <div class="container">
          <div class="checkout-grid">
            
            <!-- Left Side: Interactive Checkout Form -->
            <div>
              <div class="checkout-tabs">
                <button class="checkout-tab-btn ${this.activeTab === 'cod' ? 'active' : ''}" data-tab="cod">Bangladesh Retail (COD)</button>
                <button class="checkout-tab-btn ${this.activeTab === 'b2b' ? 'active' : ''}" data-tab="b2b">International B2B Quote</button>
              </div>

              <div class="checkout-form-container">
                <!-- Tab 1: Bangladesh COD Form -->
                <form class="checkout-form ${this.activeTab === 'cod' ? '' : 'hide-element'}" id="codForm" novalidate>
                  <h3 class="form-title">Delivery Details</h3>
                  <p style="font-size: 0.85rem; margin-bottom: 1rem;">Payment is Cash on Delivery. Standard rates apply: ৳150 inside Dhaka, ৳300 outside Dhaka.</p>
                  
                  <div class="form-group">
                    <label class="form-label" for="codName">Full Name</label>
                    <input type="text" id="codName" class="form-input" placeholder="e.g. Nafis Rahman" required>
                  </div>
                  
                  <div class="form-group-row">
                    <div class="form-group">
                      <label class="form-label" for="codPhone">Phone Number</label>
                      <input type="tel" id="codPhone" class="form-input" placeholder="e.g. 01712345678" required>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="codDistrict">District</label>
                      <select id="codDistrict" class="form-input" style="appearance: auto; padding: 0.85rem;" required>
                        <option value="" disabled selected>Select District</option>
                        <option value="Dhaka">Dhaka</option>
                        <option value="Chattogram">Chattogram</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Khulna">Khulna</option>
                        <option value="Barishal">Barishal</option>
                        <option value="Rangpur">Rangpur</option>
                        <option value="Mymensingh">Mymensingh</option>
                      </select>
                    </div>
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label" for="codAddress">Delivery Address</label>
                    <textarea id="codAddress" class="form-input" rows="3" placeholder="Apartment, Street Name, House Number..." required></textarea>
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="codNotes">Special Delivery Instructions (Optional)</label>
                    <input type="text" id="codNotes" class="form-input" placeholder="e.g. Please call before arriving.">
                  </div>

                  <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1rem;">
                    Place Cash on Delivery Order
                  </button>
                </form>

                <!-- Tab 2: B2B Quote Request Form -->
                <form class="checkout-form ${this.activeTab === 'b2b' ? '' : 'hide-element'}" id="b2bForm" novalidate>
                  <h3 class="form-title">Wholesale Quote Request</h3>
                  <p style="font-size: 0.85rem; margin-bottom: 1rem;">Complete the form to request a custom container shipment invoice. Payments via L/C or T/T Wire Transfer.</p>
                  
                  <div class="form-group-row">
                    <div class="form-group">
                      <label class="form-label" for="b2bName">Contact Person Name</label>
                      <input type="text" id="b2bName" class="form-input" placeholder="e.g. Sarah Jenkins" required>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="b2bEmail">Corporate Email</label>
                      <input type="email" id="b2bEmail" class="form-input" placeholder="e.g. sarah@decordesigns.com" required>
                    </div>
                  </div>

                  <div class="form-group-row">
                    <div class="form-group">
                      <label class="form-label" for="b2bCompany">Company Name</label>
                      <input type="text" id="b2bCompany" class="form-input" placeholder="e.g. Jenkins Decor Inc." required>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="b2bTax">VAT / Business Registration ID</label>
                      <input type="text" id="b2bTax" class="form-input" placeholder="e.g. EU123456789" required>
                    </div>
                  </div>

                  <div class="form-group-row">
                    <div class="form-group">
                      <label class="form-label" for="b2bPort">Target Delivery Port / Destination</label>
                      <input type="text" id="b2bPort" class="form-input" placeholder="e.g. Port of Rotterdam, Netherlands" required>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="b2bCurrency">Invoice Currency</label>
                      <select id="b2bCurrency" class="form-input" style="appearance: auto; padding: 0.85rem;">
                        <option value="USD">🇺🇸 USD ($)</option>
                        <option value="EUR">🇪🇺 EUR (€)</option>
                        <option value="BDT">🇧🇩 BDT (৳)</option>
                      </select>
                    </div>
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="b2bSpecs">Material & FSC Certification Notes (Optional)</label>
                    <textarea id="b2bSpecs" class="form-input" rows="3" placeholder="Enter instructions regarding timber certification, custom packaging, or special raw finishes..."></textarea>
                  </div>

                  <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1rem;">
                    Submit Wholesale Invoice Quote
                  </button>
                </form>
              </div>
            </div>

            <!-- Right Side: Order Summary Pane -->
            <div class="checkout-summary-pane">
              <h3 class="checkout-summary-title">Order Summary</h3>
              
              <!-- Cart Items Mini-List -->
              <div class="checkout-items-mini">
                ${cart.map(item => {
                  const specs = [];
                  if (item.options.size) specs.push(item.options.size);
                  if (item.options.color) specs.push(item.options.color);
                  const specStr = specs.join(', ');
                  
                  const linePrice = store.formatPrice({
                    BDT: item.price.BDT * item.quantity,
                    USD: item.price.USD * item.quantity,
                    EUR: item.price.EUR * item.quantity
                  });

                  return `
                    <div class="checkout-item-mini">
                      <div class="checkout-item-mini-details">
                        <span class="mini-name">${item.name}</span>
                        <span class="mini-qty">Qty: ${item.quantity} ${specStr ? `(${specStr})` : ''}</span>
                      </div>
                      <span class="mini-price">${linePrice}</span>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Cost breakdown -->
              <div style="border-top: 1px solid var(--color-border); padding-top: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem;">
                <div class="cart-summary-row">
                  <span>Subtotal</span>
                  <span>${store.formatPrice({ BDT: totals.subtotal, USD: totals.subtotal, EUR: totals.subtotal })}</span>
                </div>
                
                ${totals.discount > 0 ? `
                  <div class="cart-summary-row" style="color: var(--color-sage);">
                    <span>B2B Discount (${totals.discountPercent}%)</span>
                    <span>-${store.formatPrice({ BDT: totals.discount, USD: totals.discount, EUR: totals.discount })}</span>
                  </div>
                ` : ''}

                <div class="cart-summary-row">
                  <span>Shipping</span>
                  <span>${totals.shipping > 0 ? store.formatPrice({ BDT: totals.shipping, USD: totals.shipping, EUR: totals.shipping }) : 'Free Shipping'}</span>
                </div>

                <div class="cart-summary-row total" style="border-top: 1px solid var(--color-border); padding-top: 1rem; margin-top: 0.5rem;">
                  <span>Grand Total</span>
                  <span>${store.formatPrice({ BDT: totals.total, USD: totals.total, EUR: totals.total })}</span>
                </div>
              </div>
              
              <!-- Conversion Guarantee Seals -->
              <div style="margin-top: 1.5rem; background-color: var(--color-white); padding: 1.25rem; border-radius: var(--border-radius-sm); border: 1px solid var(--color-border); display: flex; flex-direction: column; gap: 0.75rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem; font-size: 0.8rem;">
                  <i class="fa-solid fa-shield-halved" style="color: var(--color-sage);"></i>
                  <span>Artisanal Quality Handcraft Guarantee</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.75rem; font-size: 0.8rem;">
                  <i class="fa-solid fa-leaf" style="color: var(--color-sage);"></i>
                  <span>FSC-Certified Sustainable Timber Sourcing</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    `;

    this.container.innerHTML = html;
    
    // Inject hide styling helper since inline is cleaner for templates
    const styleHelper = document.createElement('style');
    styleHelper.textContent = `
      .hide-element { display: none !important; }
      .form-error-msg { font-size: 0.75rem; color: var(--color-error); margin-top: 0.25rem; }
      .border-error { border-color: var(--color-error) !important; }
    `;
    this.container.appendChild(styleHelper);
  }

  static bindEvents() {
    const tabBtns = this.container.querySelectorAll('.checkout-tab-btn');
    const codForm = this.container.querySelector('#codForm');
    const b2bForm = this.container.querySelector('#b2bForm');

    // Tab switcher toggles
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tab = btn.getAttribute('data-tab');
        this.activeTab = tab;
        
        if (tab === 'cod') {
          codForm.classList.remove('hide-element');
          b2bForm.classList.add('hide-element');
          store.setCurrency('BDT'); // auto BDT inside BD
        } else {
          codForm.classList.add('hide-element');
          b2bForm.classList.remove('hide-element');
          store.setCurrency('USD'); // default international USD
        }
      });
    });

    // Auto-update currency from B2B Dropdown
    const b2bCurrencySelect = this.container.querySelector('#b2bCurrency');
    if (b2bCurrencySelect) {
      b2bCurrencySelect.value = store.state.currentCurrency;
      b2bCurrencySelect.addEventListener('change', (e) => {
        store.setCurrency(e.target.value);
        // Force refresh view to apply correct converted totals
        this.render(this.container);
      });
    }

    // Submit COD billing forms
    if (codForm) {
      codForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.validateCod()) {
          this.triggerOrderSuccess('cod');
        }
      });
    }

    // Submit B2B inquiries forms
    if (b2bForm) {
      b2bForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.validateB2b()) {
          this.triggerOrderSuccess('b2b');
        }
      });
    }
  }

  // Bangladesh COD Forms validation logic
  static validateCod() {
    let isValid = true;
    
    const nameInput = this.container.querySelector('#codName');
    const phoneInput = this.container.querySelector('#codPhone');
    const districtSelect = this.container.querySelector('#codDistrict');
    const addressInput = this.container.querySelector('#codAddress');

    this.clearErrors();

    // Name
    if (!nameInput.value.trim()) {
      this.showError(nameInput, 'Full Name is required.');
      isValid = false;
    }

    // Phone Regex: validates Bangladeshi formats e.g. 01712345678 or +8801812345678
    const bdPhoneRegex = /^(\+88)?01[3-9]\d{8}$/;
    if (!phoneInput.value.trim()) {
      this.showError(phoneInput, 'Phone number is required.');
      isValid = false;
    } else if (!bdPhoneRegex.test(phoneInput.value.trim().replace(/\s+/g, ''))) {
      this.showError(phoneInput, 'Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX).');
      isValid = false;
    }

    // District
    if (!districtSelect.value) {
      this.showError(districtSelect, 'Please choose a delivery district.');
      isValid = false;
    }

    // Address
    if (!addressInput.value.trim()) {
      this.showError(addressInput, 'Delivery address is required.');
      isValid = false;
    }

    return isValid;
  }

  // B2B Wholesale Forms validation logic
  static validateB2b() {
    let isValid = true;
    
    const nameInput = this.container.querySelector('#b2bName');
    const emailInput = this.container.querySelector('#b2bEmail');
    const companyInput = this.container.querySelector('#b2bCompany');
    const taxInput = this.container.querySelector('#b2bTax');
    const portInput = this.container.querySelector('#b2bPort');

    this.clearErrors();

    if (!nameInput.value.trim()) {
      this.showError(nameInput, 'Contact name is required.');
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      this.showError(emailInput, 'Corporate email is required.');
      isValid = false;
    } else if (!emailRegex.test(emailInput.value.trim())) {
      this.showError(emailInput, 'Enter a valid corporate email.');
      isValid = false;
    }

    if (!companyInput.value.trim()) {
      this.showError(companyInput, 'Company name is required.');
      isValid = false;
    }

    if (!taxInput.value.trim()) {
      this.showError(taxInput, 'VAT / Registration ID is required.');
      isValid = false;
    }

    if (!portInput.value.trim()) {
      this.showError(portInput, 'Delivery Port / Address is required.');
      isValid = false;
    }

    return isValid;
  }

  static showError(inputElement, msg) {
    inputElement.classList.add('border-error');
    const error = document.createElement('span');
    error.className = 'form-error-msg';
    error.textContent = msg;
    inputElement.parentNode.appendChild(error);
  }

  static clearErrors() {
    const errors = this.container.querySelectorAll('.form-error-msg');
    errors.forEach(e => e.remove());
    
    const inputs = this.container.querySelectorAll('.form-input');
    inputs.forEach(i => i.classList.remove('border-error'));
  }

  // Trigger Order success display
  static triggerOrderSuccess(orderType) {
    const orderRef = 'CFT-' + Math.floor(Math.random() * 900000 + 100000);
    const totals = store.getCartTotals();
    const formattedTotal = store.formatPrice({ BDT: totals.total, USD: totals.total, EUR: totals.total });

    // Track conversion for current A/B testing bucket
    if (window.crafteraApp && typeof window.crafteraApp.trackConversion === 'function') {
      window.crafteraApp.trackConversion();
    }

    // Collect values from the DOM for WhatsApp message compilation
    const nameVal = this.container.querySelector('#codName')?.value || '';
    const phoneVal = this.container.querySelector('#codPhone')?.value || '';
    const districtVal = this.container.querySelector('#codDistrict')?.value || '';
    const addressVal = this.container.querySelector('#codAddress')?.value || '';
    const notesVal = this.container.querySelector('#codNotes')?.value || '';

    const b2bName = this.container.querySelector('#b2bName')?.value || '';
    const b2bCompany = this.container.querySelector('#b2bCompany')?.value || '';
    const b2bEmail = this.container.querySelector('#b2bEmail')?.value || '';
    const b2bPort = this.container.querySelector('#b2bPort')?.value || '';

    // Compile backend order payload before clearing the cart
    const itemsPayload = store.state.cart.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      options: item.options,
      quantity: item.quantity
    }));

    const orderPayload = {
      orderRef,
      customerName: orderType === 'cod' ? nameVal : b2bName,
      customerPhone: orderType === 'cod' ? phoneVal : '',
      customerEmail: orderType === 'cod' ? '' : b2bEmail,
      customerAddress: orderType === 'cod' ? addressVal : b2bPort,
      district: orderType === 'cod' ? districtVal : null,
      grandTotal: formattedTotal,        // formatted string for display (success screen / WA message)
      grandTotalRaw: totals.total,       // numeric value for Strapi decimal field
      orderType,
      items: itemsPayload,
      notes: orderType === 'cod' ? notesVal : this.container.querySelector('#b2bSpecs')?.value || null
    };

    // Save order in backend database asynchronously
    store.submitOrder(orderPayload);

    // Empty shopping cart state
    store.clearCart();

    // Generate WhatsApp link with prefilled order summary
    let waUrl = '';
    if (orderType === 'cod') {
      const messageText = `হ্যালো Craftera, আমি ক্যাশ অন ডেলিভারি (COD) অর্ডারটি হোয়াটসঅ্যাপের মাধ্যমে নিশ্চিত করতে চাই:
- অর্ডার রেফারেন্স: ${orderRef}
- নাম: ${nameVal}
- মোবাইল নম্বর: ${phoneVal}
- জেলা: ${districtVal}
- ঠিকানা: ${addressVal}
${notesVal ? `- নির্দেশনাবলী: ${notesVal}\n` : ''}- মোট মূল্য: ${formattedTotal}

অনুগ্রহ করে অর্ডারটি দ্রুত প্রসেস করুন। ধন্যবাদ!`;
      waUrl = `https://wa.me/8801873711726?text=${encodeURIComponent(messageText)}`;
    } else {
      const messageText = `হ্যালো Craftera, আমি একটি B2B হোলসেল কোটেশন রিকোয়েস্ট সাবমিট করেছি:
- রেফারেন্স আইডি: ${orderRef}
- নাম: ${b2bName}
- কোম্পানি: ${b2bCompany}
- ইমেইল: ${b2bEmail}
- গন্তব্য পোর্ট: ${b2bPort}
- আনুমানিক মূল্য: ${formattedTotal}

দয়া করে আমাদের এই ইনভয়েসের কোটেশনটি মেইলে পাঠান।`;
      waUrl = `https://wa.me/8801873711726?text=${encodeURIComponent(messageText)}`;
    }

    let successHtml = `
      <div class="success-screen">
        <div class="success-icon">
          <i class="fa-solid fa-circle-check"></i>
        </div>
        
        <h2>${orderType === 'cod' ? 'Order Placed Successfully' : 'Quote Submitted Successfully'}</h2>
        <p>Reference ID: <strong>${orderRef}</strong></p>
        
        <p style="margin: 1rem 0; font-size: 0.95rem; line-height: 1.8;">
          ${orderType === 'cod' 
            ? `Thank you for your purchase. We have received your Cash on Delivery request totaling <strong>${formattedTotal}</strong>. Our logistics representative will call your number in 12 hours to confirm shipping details.`
            : `Your wholesale quote enquiry totaling <strong>${formattedTotal}</strong> has been logged. An export sales manager will analyze the container volume shipping estimates for <strong>${b2bPort}</strong> and email your L/C invoice details in 1 business day.`}
        </p>

        <div style="margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
          <a href="#/" class="btn btn-primary">Return to Shop</a>
          <a href="${waUrl}" target="_blank" class="btn" style="background-color: #25D366; color: white; display: inline-flex; gap: 0.5rem; align-items: center; justify-content: center; border-radius: var(--border-radius-sm); border: none;">
            <i class="fa-brands fa-whatsapp" style="font-size: 1.25rem;"></i> ${orderType === 'cod' ? 'WhatsApp-এ নিশ্চিত করুন' : 'WhatsApp-এ যোগাযোগ করুন'}
          </a>
          <button class="btn btn-secondary" onclick="window.print()"><i class="fa-solid fa-print"></i> Print Invoice</button>
        </div>
      </div>
    `;

    this.container.innerHTML = successHtml;

    NotificationCenter.show({
      title: orderType === 'cod' ? 'Order Placed' : 'Inquiry Submitted',
      message: `Your reference ID is ${orderRef}`,
      type: 'success'
    });
  }
}
