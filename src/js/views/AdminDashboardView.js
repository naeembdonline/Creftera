/* ==========================================================================
   Craftera Admin Dashboard View (Internal ERP/CRM)
   ========================================================================== */

import { store } from '../store.js';
import { NotificationCenter } from '../components/NotificationCenter.js';

export class AdminDashboardView {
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

  static render(container) {
    this.container = container;
    
    // Simple basic auth check (In a real app, use JWT tokens)
    const isAuthenticated = localStorage.getItem('craftera_admin_auth') === 'true';
    if (!isAuthenticated) {
      this.renderLoginForm();
      return;
    }

    this.drawMarkup();
    this.bindEvents();
    this.loadData();
  }

  static renderLoginForm() {
    this.container.innerHTML = `
      <section style="padding: 10rem 2rem; display: flex; justify-content: center;">
        <div style="max-width: 400px; width: 100%; text-align: center; background: var(--color-card-bg); padding: 3rem; border: 1px solid var(--color-border); border-radius: var(--border-radius-sm);">
          <h2 style="font-family: 'Cinzel', serif; margin-bottom: 0.5rem;">Admin Portal</h2>
          <p style="margin-bottom: 2rem; color: var(--color-sage);">Restricted Access</p>
          <input type="password" id="adminPassInput" class="form-input" placeholder="Enter Access Key" style="margin-bottom: 1rem; text-align: center;">
          <button id="btnLogin" class="btn btn-primary btn-block">Enter Vault</button>
        </div>
      </section>
    `;

    document.getElementById('btnLogin').addEventListener('click', () => {
      const val = document.getElementById('adminPassInput').value;
      if (val === 'craftera2026') { // Hardcoded demo password
        localStorage.setItem('craftera_admin_auth', 'true');
        NotificationCenter.show({ title: 'Access Granted', message: 'Welcome back.', type: 'success' });
        this.render(this.container);
      } else {
        NotificationCenter.show({ title: 'Access Denied', message: 'Invalid key.', type: 'error' });
      }
    });
  }

  static drawMarkup() {
    this.container.innerHTML = `
      <section class="admin-dashboard" style="padding: 4rem 2rem; background: var(--color-bg-alt); min-height: 80vh;">
        <div class="container" style="max-width: 1200px; margin: 0 auto;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h1 style="font-family: 'Cinzel', serif; font-size: 2rem;">Craftera HQ</h1>
            <button class="btn btn-secondary btn-sm" id="btnLogout">Sign Out</button>
          </div>
          
          <!-- Key Metrics Grid -->
          <div class="metrics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 3rem;">
            <div class="metric-card" style="background: var(--color-bg); padding: 1.5rem; border: 1px solid var(--color-border); border-left: 4px solid var(--color-accent);">
              <span style="font-size: 0.85rem; color: var(--color-sage); text-transform: uppercase;">Gross Revenue</span>
              <h3 style="font-size: 1.8rem; margin-top: 0.5rem;" id="mRevenue">৳0</h3>
            </div>
            <div class="metric-card" style="background: var(--color-bg); padding: 1.5rem; border: 1px solid var(--color-border); border-left: 4px solid #e63946;">
              <span style="font-size: 0.85rem; color: var(--color-sage); text-transform: uppercase;">Total Expenses</span>
              <h3 style="font-size: 1.8rem; margin-top: 0.5rem;" id="mExpense">৳0</h3>
            </div>
            <div class="metric-card" style="background: var(--color-bg); padding: 1.5rem; border: 1px solid var(--color-border); border-left: 4px solid #2a9d8f;">
              <span style="font-size: 0.85rem; color: var(--color-sage); text-transform: uppercase;">Net Profit</span>
              <h3 style="font-size: 1.8rem; margin-top: 0.5rem;" id="mProfit">৳0</h3>
            </div>
            <div class="metric-card" style="background: var(--color-bg); padding: 1.5rem; border: 1px solid var(--color-border); border-left: 4px solid #e9c46a;">
              <span style="font-size: 0.85rem; color: var(--color-sage); text-transform: uppercase;">Active B2B Leads</span>
              <h3 style="font-size: 1.8rem; margin-top: 0.5rem;" id="mB2b">0</h3>
            </div>
          </div>

          <!-- B2B CRM Pipeline -->
          <div class="admin-panel" style="background: var(--color-bg); padding: 2rem; border: 1px solid var(--color-border); margin-bottom: 2rem;">
            <h2 style="font-size: 1.25rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--color-border-dark); padding-bottom: 0.5rem;">B2B Account Management</h2>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; text-align: left;">
                <thead>
                  <tr style="border-bottom: 2px solid var(--color-border-dark);">
                    <th style="padding: 1rem 0.5rem;">Client Name</th>
                    <th style="padding: 1rem 0.5rem;">Segment</th>
                    <th style="padding: 1rem 0.5rem;">LTV (Spend)</th>
                    <th style="padding: 1rem 0.5rem;">Acct. Manager</th>
                    <th style="padding: 1rem 0.5rem;">Action</th>
                  </tr>
                </thead>
                <tbody id="b2bTableBody">
                  <tr><td colspan="5" style="padding: 2rem; text-align: center; color: var(--color-sage);">Loading CRM Data...</td></tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </section>
    `;
  }

  static bindEvents() {
    const logoutBtn = this.container.querySelector('#btnLogout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('craftera_admin_auth');
        window.location.hash = '#/';
      });
    }
  }

  static async loadData() {
    try {
      // In a real app, fetch from Strapi ERP endpoints
      // For demo purposes, we will mock some data if none exist yet, or fetch actual if possible

      const apiHost = this.getApiHost();
      const res = await fetch(`${apiHost}/api/customers?populate=*`);
      let data = await res.json();
      let customers = data.data || [];

      // If no customers, generate dummy ones for the UI visualization
      if (customers.length === 0) {
        customers = [
          { id: 1, attributes: { name: 'Radisson Blu Dhaka', clientType: 'Wholesale_B2B', segmentTag: 'VIP', lifetimeValue: 450000, phone: '+8801711223344' } },
          { id: 2, attributes: { name: 'InterContinental', clientType: 'Wholesale_B2B', segmentTag: 'Regular', lifetimeValue: 125000, phone: '+8801722334455' } },
          { id: 3, attributes: { name: 'Aarong Lifestyle', clientType: 'Wholesale_B2B', segmentTag: 'New', lifetimeValue: 0, phone: '+8801733445566' } }
        ];
      }

      const b2bClients = customers.filter(c => c.attributes.clientType === 'Wholesale_B2B');
      
      const tbody = document.getElementById('b2bTableBody');
      if (tbody) {
        tbody.innerHTML = b2bClients.map(c => {
          const attr = c.attributes;
          let badgeColor = attr.segmentTag === 'VIP' ? '#e9c46a' : attr.segmentTag === 'Regular' ? '#2a9d8f' : '#e63946';
          return `
            <tr style="border-bottom: 1px solid var(--color-border);">
              <td style="padding: 1rem 0.5rem; font-weight: 500;">${attr.name}</td>
              <td style="padding: 1rem 0.5rem;"><span style="background: ${badgeColor}; color: white; padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.75rem;">${attr.segmentTag}</span></td>
              <td style="padding: 1rem 0.5rem;">৳${parseInt(attr.lifetimeValue).toLocaleString()}</td>
              <td style="padding: 1rem 0.5rem;">Unassigned</td>
              <td style="padding: 1rem 0.5rem;">
                <a href="https://wa.me/${attr.phone.replace('+', '')}" target="_blank" class="btn btn-secondary btn-sm" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;"><i class="fa-brands fa-whatsapp"></i> Chat</a>
              </td>
            </tr>
          `;
        }).join('');
      }

      // Mock Financials for UI
      document.getElementById('mRevenue').textContent = '৳1,250,000';
      document.getElementById('mExpense').textContent = '৳680,000';
      document.getElementById('mProfit').textContent = '৳570,000';
      document.getElementById('mB2b').textContent = b2bClients.length;

    } catch (err) {
      console.error(err);
    }
  }
}
