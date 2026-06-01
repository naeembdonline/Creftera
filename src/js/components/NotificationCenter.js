/* ==========================================================================
   Craftera Notification Center & PWA Push Simulator
   ========================================================================== */

export class NotificationCenter {
  // Show a standard in-app toast alert
  static show({ title, message, type = 'info', duration = 3000 }) {
    const container = document.getElementById('notificationContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-alert alert-${type}`;

    let iconClass = 'fa-solid fa-circle-info';
    if (type === 'success') iconClass = 'fa-solid fa-circle-check success';
    if (type === 'warning') iconClass = 'fa-solid fa-triangle-exclamation warning';

    toast.innerHTML = `
      <i class="${iconClass} toast-icon"></i>
      <div class="toast-content">
        <h4>${title}</h4>
        <p>${message}</p>
      </div>
      <div class="toast-close"><i class="fa-solid fa-xmark"></i></div>
    `;

    container.appendChild(toast);

    // Bind close click
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.style.animation = 'fade-out-anim 0.3s ease-out forwards';
      setTimeout(() => toast.remove(), 300);
    });

    // Auto dismiss
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = 'fade-out-anim 0.3s ease-out forwards';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  }

  // Request native browser notification permission for PWA mock
  static async requestPushPermission() {
    if (!('Notification' in window)) {
      console.warn('This browser does not support desktop notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  // Simulates a background PWA push notification (e.g., restocks, abandoned carts, promos)
  static simulatePush(type) {
    let title = '';
    let body = '';
    
    switch (type) {
      case 'abandoned_cart':
        title = '🛒 Items Waiting In Your Bag';
        body = 'Your premium wabi-sabi decor pieces are waiting. Complete checkout now to receive free shipping!';
        break;
      case 'restock':
        title = '✨ Restock Alert: Walnut Lounge Chair';
        body = 'The solid American Walnut Lounge Chair is back in stock. Only 3 units available. Order yours today.';
        break;
      case 'promo':
        title = '🏺 Weekend Flash Sale';
        body = 'Explore organic minimalism with 15% off all hand-thrown Ceramic Vases. Code: MODERN15.';
        break;
      default:
        title = 'Craftera Design Studio';
        body = 'Welcome to Craftera. Explore modern, wabi-sabi minimalist home decor.';
    }

    // Attempt to show native notification if allowed
    if ('Notification' in window && Notification.permission === 'granted') {
      // If service worker is active, trigger notification via SW for a more native PWA experience
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, {
            body,
            icon: 'assets/icons/icon.png',
            badge: 'assets/icons/icon.png',
            vibrate: [200, 100, 200],
            data: { url: window.location.origin + '/#/' }
          });
        });
      } else {
        // Fallback to standard web notification if SW not ready
        new Notification(title, {
          body,
          icon: 'assets/icons/icon.png',
        });
      }
    } else {
      // Fallback: Show a premium in-app toast indicating it simulated a background push
      this.show({
        title: `[Simulated Push] ${title}`,
        message: body,
        type: 'success',
        duration: 6000
      });
    }
  }
}
window.NotificationCenter = NotificationCenter; // Expose globally for dev console tests
