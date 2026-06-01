/* ==========================================================================
   Craftera Real-Time Product Customizer Component
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from './NotificationCenter.js';

export class CustomizerModal {
  constructor() {
    this.overlay = null;
    this.product = null;
    this.renderFramePending = false;
    this.config = {
      size: '',
      color: '',
      quantity: 1,
      customWood: '',
      customFinish: '',
      customHeight: 85,  // default standard height cm
      customWidth: 65,   // default standard width cm
      customName: ''
    };
    
    this.createElements();
  }

  createElements() {
    if (document.getElementById('customizerModal')) return;

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.id = 'customizerModal';
    
    document.body.appendChild(this.overlay);
    this.bindEvents();
  }

  bindEvents() {
    // Dismiss modal click outside
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    // Handle delegated clicks and inputs
    this.overlay.addEventListener('click', (e) => {
      const target = e.target;
      
      // Close
      if (target.closest('.modal-close-btn')) {
        this.close();
      }

      // Quantity adjustments
      const qtyBtn = target.closest('.qty-btn');
      if (qtyBtn) {
        const change = parseInt(qtyBtn.getAttribute('data-change'));
        const newQty = Math.max(1, this.config.quantity + change);
        this.config.quantity = newQty;
        const input = this.overlay.querySelector('.qty-input');
        if (input) input.value = newQty;
      }

      // Option selecting chips
      const chip = target.closest('.chip-btn');
      if (chip) {
        const optionType = chip.getAttribute('data-opt-type');
        const optionValue = chip.getAttribute('data-value');
        
        // Remove active from peers
        chip.parentNode.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
        chip.classList.add('active');

        // Save selection
        this.config[optionType] = optionValue;
        this.updatePreview();
      }

      // Color select circles
      const colorBtn = target.closest('.color-btn');
      if (colorBtn) {
        const value = colorBtn.getAttribute('data-value');
        colorBtn.parentNode.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
        colorBtn.classList.add('active');

        this.config.color = value;
        this.updatePreview();
      }

      // Add customized item to cart
      if (target.closest('#addCustomizedBtn')) {
        this.submitCustomization();
      }
    });

    // Listen to slider/input updates
    this.overlay.addEventListener('input', (e) => {
      const target = e.target;
      if (target.classList.contains('custom-range')) {
        const type = target.getAttribute('data-range-type');
        const val = parseInt(target.value);
        this.config[type] = val;
        
        // Update range display text
        const display = this.overlay.querySelector(`.range-val[data-range-type="${type}"]`);
        if (display) display.textContent = `${val} cm`;

        if (!this.renderFramePending) {
          this.renderFramePending = true;
          requestAnimationFrame(() => {
            this.updatePreview();
            this.renderFramePending = false;
          });
        }
      }

      if (target.id === 'customEngraving') {
        this.config.customName = target.value;
        if (!this.renderFramePending) {
          this.renderFramePending = true;
          requestAnimationFrame(() => {
            this.updatePreview();
            this.renderFramePending = false;
          });
        }
      }
    });
  }

  open(productId) {
    this.product = store.getProductById(productId);
    if (!this.product) return;

    // Safe access to product options with fallbacks
    const sizes = this.product.options?.sizes || ['Standard'];
    const colors = this.product.options?.colors || [{ name: 'Default', code: '#FFFFFF' }];
    const customWood = this.product.options?.custom?.wood || [];
    const customFinish = this.product.options?.custom?.finish || [];

    // Reset initial config values based on product options
    this.config = {
      size: sizes[0],
      color: colors[0]?.name || 'Default',
      quantity: 1,
      customWood: customWood[0] || '',
      customFinish: customFinish[0] || '',
      customHeight: this.product.id === 'ceramic-vase' ? 20 : this.product.id === 'pendant-light' ? 150 : 60,
      customWidth: this.product.id === 'ceramic-vase' ? 15 : this.product.id === 'pendant-light' ? 45 : 60,
      customName: ''
    };

    this.render();
    this.overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    this.updatePreview();
  }

  close() {
    this.overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  // Draw the customized product using interactive SVG vectors
  renderSVG() {
    const pId = this.product.id;
    // Safe array access with optional chaining
    const colorsArray = this.product.options?.colors || [];
    const colorObj = colorsArray.find(c => c.name === this.config.color) || colorsArray[0] || { code: '#E6DFD3' };
    const fillHex = colorObj.code;
    
    let svgHtml = '';

    // Dynamically render visual representation of dimensions and features
    if (pId === 'ceramic-vase') {
      const heightVal = this.config.customHeight; // 15 - 35
      const widthVal = this.config.customWidth;   // 10 - 25
      const hScale = (heightVal - 15) / 20;
      const wScale = (widthVal - 10) / 15;

      const vaseH = 100 + (hScale * 60);
      const vaseW = 70 + (wScale * 40);
      const topY = 280 - vaseH;

      // Select vase color filter
      let vaseColor = '#E6DFD3'; // natural straw
      if (this.config.color === 'Sand Grey') vaseColor = '#D9D7CE';
      if (this.config.color === 'Raw Ochre') vaseColor = '#C29B90';

      svgHtml = `
        <svg class="customizer-preview-svg" viewBox="0 0 400 400" width="100%">
          <ellipse cx="200" cy="290" rx="${vaseW - 10}" ry="10" fill="rgba(0,0,0,0.06)" />
          
          <!-- Nursery Pot Body shape -->
          <path d="
            M ${200 - vaseW/2} ${topY}
            L ${200 + vaseW/2} ${topY}
            L ${200 + vaseW/2.5} 280
            L ${200 - vaseW/2.5} 280
            Z
          " fill="${vaseColor}" stroke="#D1CDC2" stroke-width="1.5" />
          
          <!-- Pot Rim Collar Lip -->
          <rect x="${200 - vaseW/2 - 4}" y="${topY}" width="${vaseW + 8}" height="14" rx="2" fill="${vaseColor}" stroke="#C5BFB3" stroke-width="1" />

          <!-- Laser Engraving Text Preview -->
          ${this.config.customName ? `
            <text x="200" y="${topY + vaseH/2 + 10}" font-size="8" font-family="'Inter', sans-serif" fill="#7A7062" opacity="0.6" text-anchor="middle" letter-spacing="1">
              ${this.config.customName.toUpperCase()}
            </text>
          ` : ''}

          <!-- Size indicators -->
          <g stroke="var(--color-accent)" stroke-dasharray="3,3" stroke-width="1">
            <line x1="90" y1="${topY}" x2="90" y2="280" />
            <line x1="${200 - vaseW/2}" y1="315" x2="${200 + vaseW/2}" y2="315" />
          </g>
          <text x="80" y="${(topY + 280)/2}" text-anchor="middle" class="preview-dimension-label" transform="rotate(-90 80 ${(topY + 280)/2})">${heightVal} cm</text>
          <text x="200" y="330" text-anchor="middle" class="preview-dimension-label">${widthVal} cm</text>
        </svg>
      `;
    } else if (pId === 'pendant-light') {
      const heightVal = this.config.customHeight; // 120 - 180
      const widthVal = this.config.customWidth;   // 35 - 60
      const hScale = (heightVal - 120) / 60;
      const wScale = (widthVal - 35) / 25;

      const shadeH = 50 + (hScale * 20);
      const shadeW = 40 + (wScale * 20);
      const lampTotalH = 180 + (hScale * 80);
      const topY = 320 - lampTotalH;
      
      let lampColor = '#E6E4DC'; // natural sand
      if (this.config.color === 'Bleached Flax') lampColor = '#F5F5F2';
      if (this.config.color === 'Charcoal Black') lampColor = '#2D2D2D';

      svgHtml = `
        <svg class="customizer-preview-svg" viewBox="0 0 400 400" width="100%">
          <!-- Floor stand tripod legs -->
          <line x1="200" y1="${topY + shadeH}" x2="150" y2="330" stroke="#8B5A2B" stroke-width="3" />
          <line x1="200" y1="${topY + shadeH}" x2="250" y2="330" stroke="#8B5A2B" stroke-width="3" />
          <line x1="200" y1="${topY + shadeH}" x2="200" y2="330" stroke="#6F4E37" stroke-width="2" />
          
          <!-- Floor shadow -->
          <ellipse cx="200" cy="330" rx="60" ry="6" fill="rgba(0,0,0,0.06)" />

          <!-- Bulb glow background reflection -->
          <circle cx="200" cy="${topY + shadeH/2}" r="${shadeW + 10}" fill="radial-gradient(circle, rgba(253,230,138,0.3) 0%, rgba(250,249,246,0) 70%)" opacity="0.6" />
          
          <!-- Shade Body -->
          <path d="
            M ${200 - shadeW/2} ${topY}
            L ${200 + shadeW/2} ${topY}
            L ${200 + shadeW/1.5} ${topY + shadeH}
            L ${200 - shadeW/1.5} ${topY + shadeH}
            Z
          " fill="${lampColor}" stroke="#D1CDC2" stroke-width="1.5" />
          
          <!-- Shade weave horizontal accents -->
          <path d="M ${200 - shadeW/1.8} ${topY + shadeH/2} Q 200 ${topY + shadeH/2 + 4} ${200 + shadeW/1.8} ${topY + shadeH/2}" stroke="rgba(0,0,0,0.12)" stroke-width="1.5" fill="none" />
          
          <!-- Glowing Bulb peaking out bottom -->
          <circle cx="200" cy="${topY + shadeH}" r="12" fill="#FDE047" filter="drop-shadow(0 0 10px #FDE047)" />
          
          <!-- Size indicators -->
          <g stroke="var(--color-accent)" stroke-dasharray="3,3" stroke-width="1">
            <line x1="90" y1="${topY}" x2="90" y2="330" />
            <line x1="150" y1="355" x2="250" y2="355" />
          </g>
          <text x="80" y="${(topY + 330)/2}" text-anchor="middle" class="preview-dimension-label" transform="rotate(-90 80 ${(topY + 330)/2})">${heightVal} cm</text>
          <text x="200" y="370" text-anchor="middle" class="preview-dimension-label">${widthVal} cm</text>
        </svg>
      `;
    } else if (pId === 'brass-mirror') {
      const heightVal = this.config.customHeight; // 40 - 80
      const widthVal = this.config.customWidth;   // 40 - 80
      const hScale = (heightVal - 40) / 40;
      const wScale = (widthVal - 40) / 40;

      const mirrorW = 120 + (wScale * 80);
      
      let frameColor = '#E3C7A1'; // natural rattan
      if (this.config.color === 'Smoked Amber') frameColor = '#B08D57';
      if (this.config.color === 'Midnight Cane') frameColor = '#2A2A2A';

      svgHtml = `
        <svg class="customizer-preview-svg" viewBox="0 0 400 400" width="100%">
          <!-- Floor stand shadow -->
          <ellipse cx="200" cy="330" rx="${mirrorW/2 + 20}" ry="8" fill="rgba(0,0,0,0.06)" />
          
          <!-- Rattan Outer Sunburst/Braids -->
          <circle cx="200" cy="200" r="${mirrorW/2 + 15}" fill="none" stroke="${frameColor}" stroke-width="12" stroke-dasharray="6,4" />
          <circle cx="200" cy="200" r="${mirrorW/2 + 25}" fill="none" stroke="${frameColor}" stroke-width="2" opacity="0.6" />
          
          <!-- Reflection Glass tint -->
          <circle cx="200" cy="200" r="${mirrorW/2}" fill="#E6EEF4" opacity="0.85" />
          
          <!-- Glass sheen stripes -->
          <path d="M ${200 - mirrorW/3} ${200 + mirrorW/3} L ${200 + mirrorW/3} ${200 - mirrorW/3}" stroke="#FFF" stroke-width="6" opacity="0.4" stroke-linecap="round" />
          <path d="M ${200 - mirrorW/5} ${200 + mirrorW/2.2} L ${200 + mirrorW/2.2} ${200 - mirrorW/5}" stroke="#FFF" stroke-width="3" opacity="0.4" stroke-linecap="round" />
          
          <!-- Frame Outline Ring -->
          <circle cx="200" cy="200" r="${mirrorW/2}" fill="none" stroke="${frameColor}" stroke-width="6" />
          <circle cx="200" cy="200" r="${mirrorW/2 - 3}" fill="none" stroke="#FAF9F6" stroke-width="1.5" opacity="0.5" />

          <!-- Laser Engraving Text Preview -->
          ${this.config.customName ? `
            <text x="200" y="240" font-size="8" font-family="'Inter', sans-serif" fill="#7C7461" opacity="0.6" text-anchor="middle" letter-spacing="1">
              ${this.config.customName.toUpperCase()}
            </text>
          ` : ''}

          <!-- Size indicators -->
          <g stroke="var(--color-accent)" stroke-dasharray="3,3" stroke-width="1">
            <line x1="80" y1="${200 - mirrorW/2 - 15}" x2="80" y2="${200 + mirrorW/2 + 15}" />
            <line x1="${200 - mirrorW/2 - 15}" y1="345" x2="${200 + mirrorW/2 + 15}" y2="345" />
          </g>
          <text x="70" y="200" text-anchor="middle" class="preview-dimension-label" transform="rotate(-90 70 200)">${heightVal} cm</text>
          <text x="200" y="360" text-anchor="middle" class="preview-dimension-label">${widthVal} cm</text>
        </svg>
      `;
    } else {
      // Fallback for other products
      const heightVal = this.config.customHeight;
      const widthVal = this.config.customWidth;
      
      svgHtml = `
        <svg class="customizer-preview-svg" viewBox="0 0 400 400" width="100%">
          <rect x="100" y="100" width="200" height="200" fill="#E6DFD3" stroke="#D1CDC2" stroke-width="2" rx="10" />
          <text x="200" y="190" text-anchor="middle" font-family="'Inter', sans-serif" font-size="14" fill="#7A7062">
            ${this.product.name}
          </text>
          <text x="200" y="220" text-anchor="middle" font-family="'Inter', sans-serif" font-size="12" fill="#999">
            Custom Preview Not Available
          </text>
          <g stroke="var(--color-accent)" stroke-dasharray="3,3" stroke-width="1">
            <line x1="80" y1="100" x2="80" y2="300" />
            <line x1="100" y1="320" x2="300" y2="320" />
          </g>
          <text x="70" y="200" text-anchor="middle" class="preview-dimension-label" transform="rotate(-90 70 200)">${heightVal} cm</text>
          <text x="200" y="335" text-anchor="middle" class="preview-dimension-label">${widthVal} cm</text>
        </svg>
      `;
    }

    return svgHtml;
  }

  updatePreview() {
    const pane = this.overlay.querySelector('.modal-preview-pane');
    if (!pane) return;
    
    // Select or recreate SVG container
    let container = pane.querySelector('.svg-render-wrap');
    if (!container) {
      container = document.createElement('div');
      container.className = 'svg-render-wrap';
      container.style.width = '100%';
      container.style.display = 'flex';
      container.style.justifyContent = 'center';
      pane.appendChild(container);
    }
    
    container.innerHTML = this.renderSVG();
    
    // Update live pricing calculation in B2B tiers is removed, WhatsApp inquiry handled instead
  }

  // Pricing is no longer auto-calculated for custom items; handled via WhatsApp inquiry

  submitCustomization() {
    const qty = this.config.quantity;
    const size = this.config.size;
    const color = this.config.color;
    
    // Construct the WhatsApp message text based on customization
    let messageText = `হ্যালো Craftera, আমি আপনাদের এই প্রোডাক্টটির একটি কাস্টম সাইজ/ডিজাইনের ব্যাপারে জানতে চাচ্ছি:\n`;
    messageText += `- প্রোডাক্ট: ${this.product.name}\n`;
    messageText += `- পরিমাণ: ${qty} টি\n`;
    messageText += `- বেসিক সাইজ: ${size}\n`;
    messageText += `- কালার: ${color}\n`;
    
    if (this.config.customWood) messageText += `- কাস্টম উড: ${this.config.customWood}\n`;
    if (this.config.customFinish) messageText += `- কাস্টম ফিনিশ: ${this.config.customFinish}\n`;
    messageText += `- কাস্টম উচ্চতা: ${this.config.customHeight} cm\n`;
    messageText += `- কাস্টম প্রস্থ: ${this.config.customWidth} cm\n`;
    
    if (this.config.customName) {
      messageText += `- কাস্টম খোদাই/এনগ্রেভিং: "${this.config.customName}"\n`;
    }
    
    messageText += `\nএই সাইজ এবং ডিজাইনটি দেওয়া কি সম্ভব হবে? এবং এর দাম ও ডেলিভারি সময় কতদিন লাগতে পারে?`;

    const waUrl = `https://wa.me/8801873711726?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, '_blank');

    this.close();

    // Track as conversion
    if (window.crafteraApp && typeof window.crafteraApp.trackConversion === 'function') {
      window.crafteraApp.trackConversion();
    }
  }

  render() {
    const isVase = this.product.id === 'ceramic-vase';
    const isLamp = this.product.id === 'pendant-light';
    const isMirror = this.product.id === 'brass-mirror';

    const colorTitle = isVase ? 'Nursery Pot Hue' : isMirror ? 'Rattan Tone' : isLamp ? 'Linen Shade Color' : 'Color Finish';

    let html = `
      <div class="modal-container">
        <!-- Live Preview Panel (SVG drawing area) -->
        <div class="modal-preview-pane">
          <button class="modal-close-btn" aria-label="Close modal"><i class="fa-solid fa-xmark"></i></button>
          <!-- SVG injected here via updatePreview() -->
        </div>

        <!-- Configurations Form Pane -->
        <div class="modal-config-pane">
          <div class="product-meta-top">
            <span class="product-cat">Craft Your Design</span>
            <h3 class="customizer-title">${this.product.name}</h3>
          </div>

          <!-- Color selection -->
          <div class="config-item">
            <span class="option-title">${colorTitle}</span>
            <div class="color-chips">
              ${(this.product.options?.colors || [{ name: 'Default', code: '#FFFFFF' }]).map((c, i) => `
                <button class="color-btn ${c.name === this.config.color ? 'active' : ''}" style="background-color: ${c.code};" data-value="${c.name}" aria-label="${c.name}"></button>
              `).join('')}
            </div>
          </div>

          <!-- Ceramic Finish custom selection -->
          ${this.product.options?.custom?.finish ? `
            <div class="config-item">
              <span class="option-title">Pot Finish Texture</span>
              <div class="size-chips">
                ${this.product.options.custom.finish.map((f, i) => `
                  <button class="chip-btn ${f === this.config.customFinish ? 'active' : ''}" data-opt-type="customFinish" data-value="${f}">${f}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Size specifications selection -->
          <div class="config-item">
            <span class="option-title">Layout Profile</span>
            <div class="size-chips">
              ${(this.product.options?.sizes || ['Standard']).map((s, i) => `
                <button class="chip-btn ${s === this.config.size ? 'active' : ''}" data-opt-type="size" data-value="${s}">${s}</button>
              `).join('')}
            </div>
          </div>

          <!-- Sliders for Height / Width dimensions -->
          <div class="config-item">
            <span class="option-title">Custom Dimensions (Stretch Preview)</span>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <!-- Height Slider -->
              <div>
                <div class="slider-group">
                  <span style="font-size: 0.8rem;">Height / Vertical Diameter</span>
                  <span class="range-val" data-range-type="customHeight">${this.config.customHeight} cm</span>
                </div>
                <input type="range" class="custom-range" data-range-type="customHeight" 
                  min="${isVase ? 15 : isLamp ? 120 : 40}" 
                  max="${isVase ? 35 : isLamp ? 180 : 80}" 
                  value="${this.config.customHeight}">
              </div>
              
              <!-- Width Slider -->
              <div>
                <div class="slider-group">
                  <span style="font-size: 0.8rem;">Width / Horizontal Diameter</span>
                  <span class="range-val" data-range-type="customWidth">${this.config.customWidth} cm</span>
                </div>
                <input type="range" class="custom-range" data-range-type="customWidth" 
                  min="${isVase ? 10 : isLamp ? 35 : 40}" 
                  max="${isVase ? 25 : isLamp ? 60 : 80}" 
                  value="${this.config.customWidth}">
              </div>
            </div>
          </div>

          <!-- Custom laser branding engraving (B2B/Gifting hooks) -->
          <div class="config-item">
            <span class="option-title">Corporate Logo / Text Engraving</span>
            <input type="text" id="customEngraving" class="form-input" placeholder="Enter brand name, logo text or initials..." maxlength="20" style="padding: 0.6rem 1rem;">
          </div>

          <!-- Bottom Purchase Row -->
          <div style="margin-top: auto; border-top: 1px solid var(--color-border); padding-top: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <span class="option-title" style="display: block;">Quantity</span>
                <!-- Qty selectors -->
                <div class="quantity-selector" style="margin-top: 0.5rem;">
                  <button class="qty-btn" data-change="-1"><i class="fa-solid fa-minus"></i></button>
                  <input type="number" class="qty-input" value="${this.config.quantity}" readonly>
                  <button class="qty-btn" data-change="1"><i class="fa-solid fa-plus"></i></button>
                </div>
              </div>
              <div style="text-align: right; color: var(--color-sage); font-size: 0.85rem; max-width: 150px;">
                *Pricing & feasibility will be confirmed via WhatsApp
              </div>
            </div>

            <button class="btn btn-primary btn-block" id="addCustomizedBtn" style="background-color: #25D366; border-color: #25D366;">
              <i class="fa-brands fa-whatsapp"></i> Send Custom Request via WhatsApp
            </button>
          </div>
        </div>
      </div>
    `;

    this.overlay.innerHTML = html;
  }
}
