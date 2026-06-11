// AURA NAVBAR COMPONENT

import { stateManager } from '../state.js';

export const Navbar = {
  render() {
    const cartCount = stateManager.getCartCount();
    const currentTheme = stateManager.get('theme');
    
    // Toggle active icon based on dark mode status
    const themeIcon = currentTheme === 'light'
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>` // Moon icon
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`; // Sun icon

    return `
      <header class="header">
        <nav class="navbar">
          <!-- Logo Brand -->
          <a href="#/" class="navbar__brand">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary-color)">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
            <span>AURA</span>
          </a>

          <!-- Nav Links -->
          <div class="navbar__nav">
            <a href="#/" class="navbar__link">Home</a>
            <a href="#/catalog" class="navbar__link">Catalog</a>
          </div>

          <!-- Quick Actions -->
          <div class="navbar__actions">
            <!-- Theme Toggle -->
            <button id="theme-toggle" class="navbar__btn" aria-label="Toggle theme" title="Toggle dark/light mode">
              ${themeIcon}
            </button>

            <!-- Cart Trigger Button -->
            <button id="cart-toggle" class="navbar__btn" aria-label="Open cart" title="View shopping cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              ${cartCount > 0 ? `<span class="navbar__cart-badge" id="cart-badge-element">${cartCount}</span>` : ''}
            </button>
          </div>
        </nav>
      </header>
    `;
  },

  // Setup events and state subscribers on mount
  init() {
    const navbarContainer = document.getElementById('navbar-container');
    if (!navbarContainer) return;

    // Render navbar shell
    navbarContainer.innerHTML = this.render();
    this.bindEvents();

    // Re-render when theme or cart state updates
    stateManager.subscribe('theme', (theme) => {
      // Toggle dark mode class on document body
      if (theme === 'dark') {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
      this.init();
    });

    stateManager.subscribe('cart', () => {
      this.init();
      // Add visual trigger animation to cart badge
      const badge = document.getElementById('cart-badge-element');
      if (badge) {
        badge.classList.add('pulse');
        setTimeout(() => badge.classList.remove('pulse'), 400);
      }
    });

    // Handle body background initialization on startup
    const initialTheme = stateManager.get('theme');
    if (initialTheme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  },

  bindEvents() {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        stateManager.toggleTheme();
      });
    }

    const cartBtn = document.getElementById('cart-toggle');
    if (cartBtn) {
      cartBtn.addEventListener('click', () => {
        const cartDrawer = document.getElementById('cart-drawer-element');
        const overlay = document.getElementById('cart-drawer-overlay');
        if (cartDrawer && overlay) {
          cartDrawer.classList.add('open');
          overlay.classList.add('open');
        }
      });
    }
  }
};

export default Navbar;
