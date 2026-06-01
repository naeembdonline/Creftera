/* ==========================================================================
   Craftera SPA Core Router & Main Entry
   ========================================================================== */

import { store } from './store.js';
import { HomeView } from './views/HomeView.js';
import { ProductView } from './views/ProductView.js';
import { CheckoutView } from './views/CheckoutView.js';
import { BlogView } from './views/BlogView.js';
import { AdminDashboardView } from './views/AdminDashboardView.js';
import { CartModal } from './components/CartModal.js';
import { QuickViewModal } from './components/QuickViewModal.js';
import { NotificationCenter } from './components/NotificationCenter.js';

class CrafteraApp {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.deferredPrompt = null;
    window.crafteraApp = this; // Expose globally for View events
    
    // Components
    this.cartModal = new CartModal();
    this.quickViewModal = new QuickViewModal();
    
    // A/B testing & Telemetry props
    this.abBucket = 'A';
    this.vitals = { LCP: null, INP: null, CLS: null };
    
    this.initAbTesting();
    this.init();
  }

  async init() {
    // Register Service Worker
    this.registerServiceWorker();
    
    // Load products from API dynamically before first render
    await store.loadProducts();
    
    // Router Hook
    window.addEventListener('hashchange', () => this.handleRouting());
    
    const initApp = () => {
      this.handleRouting();
      this.initNavbarListeners();
      this.initPwaPromptListeners();
    };

    if (document.readyState === 'complete') {
      initApp();
    } else {
      window.addEventListener('load', initApp);
    }

    // Subscribe to store updates to keep header/cart badges updated
    store.subscribe((state) => this.updateGlobalUI(state));
    
    // Initial global UI sync
    this.updateGlobalUI(store.state);
    
    // Load Web Vitals & Telemetry
    this.initWebVitals();
    this.injectTelemetryDashboard();
    
    // Inject WhatsApp Chat Widget
    this.injectWhatsAppWidget();
  }

  injectWhatsAppWidget() {
    // Multiple checks to prevent duplicate widget injection
    if (document.getElementById('waWidget')) return;
    if (document.querySelector('.floating-chat-btn')) return;
    if (window.crafteraWhatsAppInjected) return;

    const wa = document.createElement('a');
    wa.id = 'waWidget';
    wa.className = 'floating-chat-btn';
    wa.href = 'https://wa.me/8801873711726?text=Hello%20Craftera,%20I%20would%20like%20to%20know%20more%20about%20your%20products.';
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.setAttribute('aria-label', 'Chat on WhatsApp');
    wa.innerHTML = `
      <i class="fa-brands fa-whatsapp"></i>
      <div class="floating-chat-tooltip">Chat with us!</div>
    `;
    document.body.appendChild(wa);

    // Mark as injected globally
    window.crafteraWhatsAppInjected = true;
  }

  // SPA Routing Handler
  handleRouting() {
    const hash = window.location.hash || '#/';
    
    // Smooth transition between pages
    this.appContainer.classList.remove('fade-in-content');
    
    // Trigger scroll-to-top on page change
    window.scrollTo(0, 0);

    setTimeout(() => {
      this.appContainer.innerHTML = '';
      
      // Update active nav links
      this.updateActiveNavLink(hash);
      
      // Close mobile menu and cart overlay on navigation
      document.getElementById('navLinks').classList.remove('active');
      this.cartModal.close();

      // Route Resolution
      if (hash === '#/' || hash === '' || hash.startsWith('#/category')) {
        HomeView.render(this.appContainer);
      } else if (hash.startsWith('#/product/')) {
        const id = hash.split('#/product/')[1];
        ProductView.render(this.appContainer, id);
      } else if (hash === '#/checkout') {
        CheckoutView.render(this.appContainer);
      } else if (hash === '#/wishlist') {
        // Render HomeView with wishlist filter active
        HomeView.render(this.appContainer, 'wishlist');
      } else if (hash === '#/journal' || hash.startsWith('#/journal/')) {
        const id = hash.split('/')[2];
        BlogView.render(this.appContainer, id);
      } else if (hash === '#/admin') {
        AdminDashboardView.render(this.appContainer);
      } else if (hash === '#/about') {
        this.renderAboutView();
      } else {
        // Fallback 404
        this.appContainer.innerHTML = `
          <div class="container" style="padding: 10rem 2rem; text-align: center;">
            <h2 style="margin-bottom: 1rem;">Collection Not Found</h2>
            <p style="margin-bottom: 2rem;">The piece you are looking for has been archived.</p>
            <a href="#/" class="btn btn-primary">Return to Shop</a>
          </div>
        `;
      }

      this.appContainer.classList.add('fade-in-content');
      
      // Log A/B testing page view
      this.trackPageView(hash);
    }, 100);
  }

  updateActiveNavLink(hash) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      const route = item.getAttribute('href');
      if (hash === route || (hash === '#/' && route === '#/')) {
        item.classList.add('active');
      } else if (hash.startsWith('#/product/') && route === '#/') {
        // Active shop tab if we are viewing a product
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  renderAboutView() {
    this.appContainer.innerHTML = `
      <div class="container" style="padding: 6rem 2rem; max-width: 800px;">
        <h2 style="font-size: 2.5rem; margin-bottom: 2rem; text-align: center;">Our Story</h2>
        <p style="font-size: 1.1rem; line-height: 1.9; margin-bottom: 1.5rem; text-align: justify;">
          Craftera was founded on the philosophy of <em>Wabi-Sabi</em> — the appreciation of beauty in imperfection and impermanence. We believe home décor should tell a story of natural origin, organic texture, and fine craftsmanship.
        </p>
        <p style="font-size: 1.1rem; line-height: 1.9; margin-bottom: 1.5rem; text-align: justify;">
          Collaborating directly with artisans across Bangladesh and importing sustainable raw elements, our design studio crafts furniture and decor that bring a sense of quiet luxury, light, and balance into your sanctuary.
        </p>
        <div style="margin-top: 3rem; text-align: center;">
          <a href="#/" class="btn btn-primary">Discover the Collection</a>
        </div>
      </div>
    `;
  }

  // Global UI Updaters
  updateGlobalUI(state) {
    const totals = store.getCartTotals();
    const currency = store.getCurrencyDetails();

    // Update Cart Badge
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
      const currentVal = parseInt(cartCountEl.textContent) || 0;
      cartCountEl.textContent = totals.totalItems;
      if (currentVal !== totals.totalItems) {
        cartCountEl.classList.add('pulse');
        setTimeout(() => cartCountEl.classList.remove('pulse'), 400);
      }
    }

    // Update Wishlist Badge
    const wishCountEl = document.getElementById('wishlistCount');
    if (wishCountEl) {
      const currentVal = parseInt(wishCountEl.textContent) || 0;
      wishCountEl.textContent = state.wishlist.length;
      if (currentVal !== state.wishlist.length) {
        wishCountEl.classList.add('pulse');
        setTimeout(() => wishCountEl.classList.remove('pulse'), 400);
      }
    }

    // Update Currency Flag & Flag text in picker
    const currencyBtn = document.getElementById('currencyBtn');
    if (currencyBtn) {
      currencyBtn.innerHTML = `${currency.flag} <span class="current-code">${currency.code}</span> <i class="fa-solid fa-chevron-down"></i>`;
    }

    // Update Offline Banner
    const offlineBanner = document.getElementById('offlineBanner');
    if (offlineBanner) {
      if (state.offline) {
        offlineBanner.classList.add('show');
      } else {
        offlineBanner.classList.remove('show');
      }
    }
  }

  // Interactive Listeners for Navbar, Currency, and Cart overlays
  initNavbarListeners() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const cartToggle = document.getElementById('cartToggle');
    const currencyBtn = document.getElementById('currencyBtn');
    const currencyDropdown = document.getElementById('currencyDropdown');

    // Hamburger Mobile Menu
    if (menuToggle && navLinks) {
      menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if (navLinks.classList.contains('active')) {
          icon.className = 'fa-solid fa-xmark';
        } else {
          icon.className = 'fa-solid fa-bars-staggered';
        }
      });
    }

    // Cart Modal Slide Toggle
    if (cartToggle) {
      cartToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.cartModal.toggle();
      });
    }

    // Currency Switcher toggling and select actions
    if (currencyBtn && currencyDropdown) {
      currencyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currencyDropdown.classList.toggle('show');
      });

      document.addEventListener('click', () => {
        currencyDropdown.classList.remove('show');
      });

      const currencyOpts = document.querySelectorAll('.currency-opt');
      currencyOpts.forEach(opt => {
        opt.addEventListener('click', (e) => {
          const selected = e.target.getAttribute('data-currency');
          store.setCurrency(selected);
          currencyDropdown.classList.remove('show');
          
          NotificationCenter.show({
            title: 'Currency Updated',
            message: `Pricing switched to ${selected}`,
            type: 'success'
          });
        });
      });
    }
  }

  // Service Worker Registration for PWA Features
  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then((reg) => {
          console.log('[SPA] Service Worker Registered successfully', reg.scope);
        })
        .catch((err) => {
          console.error('[SPA] Service Worker registration failed', err);
        });
    }
  }

  // PWA Home Screen Install Banner Logic
  initPwaPromptListeners() {
    const installPrompt = document.getElementById('installPrompt');
    const installAccept = document.getElementById('installAccept');
    const installDismiss = document.getElementById('installDismiss');

    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent standard mini-infobar from appearing
      e.preventDefault();
      // Cache prompt trigger
      this.deferredPrompt = e;
      
      // Delay prompt showing by 3 seconds for elegant, non-intrusive appearance
      setTimeout(() => {
        if (installPrompt && !localStorage.getItem('craftera_install_dismissed')) {
          installPrompt.classList.add('show');
        }
      }, 3000);
    });

    if (installAccept && installPrompt) {
      installAccept.addEventListener('click', () => {
        if (!this.deferredPrompt) return;
        installPrompt.classList.remove('show');
        
        this.deferredPrompt.prompt();
        this.deferredPrompt.userChoice.then((choiceResult) => {
          if (choiceResult.outcome === 'accepted') {
            console.log('[PWA] User accepted the install prompt');
          } else {
            console.log('[PWA] User dismissed the install prompt');
          }
          this.deferredPrompt = null;
        });
      });
    }

    if (installDismiss && installPrompt) {
      installDismiss.addEventListener('click', () => {
        installPrompt.classList.remove('show');
        // Persist rejection so we do not prompt again in same session
        localStorage.setItem('craftera_install_dismissed', 'true');
      });
    }
  }

  // Subscribe to PWA VAPID Background Web Push Notifications
  async subscribeUserToPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('[PWA] Push Notifications are not supported in this browser environment');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Check if user already holds active subscriptions
      const existingSub = await registration.pushManager.getSubscription();
      if (existingSub) {
        console.log('[PWA] Active push subscription detected:', JSON.stringify(existingSub));
        NotificationCenter.show({
          title: 'Push Enabled',
          message: 'You are already subscribed to restocks and cart reminders.',
          type: 'success'
        });
        return existingSub;
      }

      // Mock VAPID Public Key for client-side subscription checks
      const VAPID_KEY = 'BEl62i1z36ssq7_P9PCE46P2fJjC8Qy07V7i837262V7i21s36217sV1726ssq7_VAPID_MOCK';
      const convertedKey = this.urlB64ToUint8Array(VAPID_KEY);
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedKey
      });

      console.log('[PWA] Push Subscription registered successfully:', JSON.stringify(subscription));
      
      NotificationCenter.show({
        title: 'Push Notifications Enabled',
        message: 'Subscription registered! You will receive abandoned cart and restock alerts.',
        type: 'success'
      });

      return subscription;
    } catch (err) {
      console.error('[PWA] Web Push subscription registration failed:', err);
      // Fallback: Notify user that background pings will simulate internally
      NotificationCenter.show({
        title: 'In-App Alerts Ready',
        message: 'VAPID endpoints failed or blocked. Internal simulated triggers will fire.',
        type: 'warning'
      });
    }
  }

  // Helper utility converting VAPID key base64 URL to array format
  urlB64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // ==========================================================================
  // Phase 5: Telemetry, Web Vitals, & A/B testing methods
  // ==========================================================================
  
  initAbTesting() {
    let bucket = localStorage.getItem('craftera_ab_bucket');
    if (!bucket) {
      bucket = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem('craftera_ab_bucket', bucket);
    }
    this.abBucket = bucket;
    console.log(`%c[A/B Test] Assigned to Bucket ${bucket}`, 'color: #8A9A86; font-weight: bold; font-size: 1.1em;');
  }

  initWebVitals() {
    // Dynamic import of unpkg CDN web-vitals
    import('https://unpkg.com/web-vitals@3/dist/web-vitals.js?module')
      .then(({ onLCP, onINP, onCLS }) => {
        const logMetric = ({ name, value, rating }) => {
          console.log(`%c[Web Vitals] ${name}: ${value.toFixed(2)} (${rating})`, 'color: #C5A880; font-weight: bold;');
          
          this.vitals[name] = { value, rating };
          
          const logs = JSON.parse(localStorage.getItem('craftera_vitals_log') || '[]');
          logs.push({
            metric: name,
            value: value,
            rating: rating,
            timestamp: Date.now(),
            path: window.location.hash || '#/',
            connection: navigator.connection ? navigator.connection.effectiveType : 'unknown'
          });
          
          if (logs.length > 50) logs.shift();
          localStorage.setItem('craftera_vitals_log', JSON.stringify(logs));
          
          this.updateTelemetryUI();
        };
        
        onLCP(logMetric);
        onINP(logMetric);
        onCLS(logMetric);
      })
      .catch(err => {
        console.warn('[SPA] Web Vitals failed to load (offline mode)', err);
      });
  }

  trackPageView(path) {
    if (!this.abBucket) return;
    
    // Prevent view duplication inside same session on reload
    const cleanPath = (path || '#/').replace('#/product/', 'product/');
    const sessionKey = `craftera_viewed_${cleanPath}`;
    if (!sessionStorage.getItem(sessionKey)) {
      sessionStorage.setItem(sessionKey, 'true');
      
      const viewsKey = `craftera_views_bucket_${this.abBucket}`;
      const currentViews = parseInt(localStorage.getItem(viewsKey) || '0');
      localStorage.setItem(viewsKey, currentViews + 1);
      
      this.updateTelemetryUI();
    }

    // Google Tag Manager pageview tracking
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'page_view',
      page_path: path || '#/',
      ab_bucket: this.abBucket
    });
  }

  trackConversion() {
    if (!this.abBucket) return;
    
    const conversionsKey = `craftera_conversions_bucket_${this.abBucket}`;
    const currentConversions = parseInt(localStorage.getItem(conversionsKey) || '0');
    localStorage.setItem(conversionsKey, currentConversions + 1);
    
    this.updateTelemetryUI();

    // Google Tag Manager conversion / purchase event tracking
    const totals = store.getCartTotals();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'purchase',
      ecommerce: {
        transaction_id: 'CFT-' + Math.floor(Math.random() * 900000 + 100000),
        value: totals.total,
        currency: totals.currencyCode || 'BDT',
        ab_bucket: this.abBucket,
        items: store.state.cart.map(item => ({
          item_id: item.productId,
          item_name: item.name,
          price: item.price[totals.currencyCode] || 0,
          quantity: item.quantity
        }))
      }
    });
  }

  injectTelemetryDashboard() {
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'telemetry-panel-toggle';
    toggleBtn.id = 'telemetryToggle';
    toggleBtn.innerHTML = '<i class="fa-solid fa-chart-line"></i> Telemetry';
    
    const dashboard = document.createElement('div');
    dashboard.className = 'telemetry-dashboard';
    dashboard.id = 'telemetryDashboard';
    
    document.body.appendChild(toggleBtn);
    document.body.appendChild(dashboard);
    
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dashboard.classList.toggle('show');
    });
    
    document.addEventListener('click', (e) => {
      if (!dashboard.contains(e.target) && e.target !== toggleBtn) {
        dashboard.classList.remove('show');
      }
    });
    
    this.updateTelemetryUI();
  }

  updateTelemetryUI() {
    const dashboard = document.getElementById('telemetryDashboard');
    if (!dashboard) return;
    
    const viewsA = parseInt(localStorage.getItem('craftera_views_bucket_A') || '0');
    const convA = parseInt(localStorage.getItem('craftera_conversions_bucket_A') || '0');
    const rateA = viewsA > 0 ? ((convA / viewsA) * 100).toFixed(1) : '0.0';
    
    const viewsB = parseInt(localStorage.getItem('craftera_views_bucket_B') || '0');
    const convB = parseInt(localStorage.getItem('craftera_conversions_bucket_B') || '0');
    const rateB = viewsB > 0 ? ((convB / viewsB) * 100).toFixed(1) : '0.0';
    
    const currentPath = window.location.hash || '#/';
    const connSpeed = navigator.connection ? navigator.connection.effectiveType : 'unknown';
    
    const formatMetric = (metricName) => {
      const item = this.vitals[metricName];
      if (!item) return `<span class="rating-needs-improvement">--</span>`;
      
      let ratingClass = 'rating-needs-improvement';
      if (item.rating === 'good') ratingClass = 'rating-good';
      else if (item.rating === 'poor') ratingClass = 'rating-poor';
      
      let displayVal = item.value.toFixed(2);
      if (metricName === 'LCP') displayVal = (item.value / 1000).toFixed(2) + 's';
      else if (metricName === 'INP') displayVal = item.value.toFixed(0) + 'ms';
      
      return `<span class="${ratingClass}">${displayVal}</span>`;
    };
    
    dashboard.innerHTML = `
      <h3>
        <span><i class="fa-solid fa-chart-line"></i> Telemetry & Stats</span>
        <button class="telemetry-footer-btn" id="closeTelemetry" style="padding: 0; font-size: 0.85rem;"><i class="fa-solid fa-xmark"></i></button>
      </h3>
      
      <div>
        <div class="telemetry-section-title">A/B Testing (Active: Variant ${this.abBucket})</div>
        <div class="ab-metrics-row">
          <span><strong>Variant A (Control):</strong></span>
          <span>${viewsA} views | ${convA} conv | <strong>${rateA}%</strong></span>
        </div>
        <div class="ab-metrics-row">
          <span><strong>Variant B (Design Focus):</strong></span>
          <span>${viewsB} views | ${convB} conv | <strong>${rateB}%</strong></span>
        </div>
        <div class="telemetry-btn-row">
          <button class="telemetry-footer-btn" id="btnSwitchBucket" style="color: var(--color-accent); font-weight: 600; padding-left: 0;">
            <i class="fa-solid fa-arrows-rotate"></i> Switch to ${this.abBucket === 'A' ? 'Variant B' : 'Variant A'}
          </button>
          <button class="telemetry-footer-btn" id="btnResetStats" style="color: var(--color-error); padding-right: 0;">
            <i class="fa-solid fa-trash-can"></i> Reset
          </button>
        </div>
      </div>
      
      <div>
        <div class="telemetry-section-title">Core Web Vitals</div>
        <div class="telemetry-grid">
          <div class="telemetry-card">
            <span class="telemetry-card-label">LCP</span>
            <span class="telemetry-card-val">${formatMetric('LCP')}</span>
          </div>
          <div class="telemetry-card">
            <span class="telemetry-card-label">CLS</span>
            <span class="telemetry-card-val">${formatMetric('CLS')}</span>
          </div>
          <div class="telemetry-card">
            <span class="telemetry-card-label">INP</span>
            <span class="telemetry-card-val">${formatMetric('INP')}</span>
          </div>
          <div class="telemetry-card">
            <span class="telemetry-card-label">Connection</span>
            <span class="telemetry-card-val" style="font-size: 0.75rem; text-transform: uppercase;">${connSpeed}</span>
          </div>
        </div>
        <div style="font-size: 0.65rem; color: #8E8C86; margin-top: 0.5rem; text-align: right;">
          Path: <code>${currentPath}</code>
        </div>
      </div>
    `;
    
    const closeBtn = dashboard.querySelector('#closeTelemetry');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dashboard.classList.remove('show');
      });
    }
    
    const switchBtn = dashboard.querySelector('#btnSwitchBucket');
    if (switchBtn) {
      switchBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const newBucket = this.abBucket === 'A' ? 'B' : 'A';
        localStorage.setItem('craftera_ab_bucket', newBucket);
        this.abBucket = newBucket;
        
        this.handleRouting();
        this.updateTelemetryUI();
        
        NotificationCenter.show({
          title: 'A/B Bucket Switched',
          message: `You are now viewing Variant ${newBucket}`,
          type: 'success'
        });
      });
    }
    
    const resetBtn = dashboard.querySelector('#btnResetStats');
    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        localStorage.setItem('craftera_views_bucket_A', '0');
        localStorage.setItem('craftera_conversions_bucket_A', '0');
        localStorage.setItem('craftera_views_bucket_B', '0');
        localStorage.setItem('craftera_conversions_bucket_B', '0');
        sessionStorage.clear();
        
        this.updateTelemetryUI();
        
        NotificationCenter.show({
          title: 'Stats Reset',
          message: 'A/B testing views and conversions reset.',
          type: 'warning'
        });
      });
    }
  }
}

// Instantiate SPA
new CrafteraApp();
