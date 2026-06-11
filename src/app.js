// AURA MAIN APPLICATION ENTRYPOINT & BOOTSTRAPPER

import { Router } from './router.js';
import { stateManager } from './state.js';
import { Navbar } from './components/Navbar.js';
import { CartDrawer } from './components/CartDrawer.js';

// Views
import { HomeView } from './pages/HomeView.js';
import { CatalogView } from './pages/CatalogView.js';
import { ProductDetailsView } from './pages/ProductDetailsView.js';
import { CheckoutView } from './pages/CheckoutView.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Layout shells
  Navbar.init();
  CartDrawer.init();

  // 2. Map route targets
  const routes = [
    { 
      path: '/', 
      view: () => HomeView.render(),
      afterRender: () => HomeView.afterRender()
    },
    { 
      path: '/catalog', 
      view: () => CatalogView.render(),
      afterRender: () => CatalogView.afterRender()
    },
    { 
      path: '/product/:id', 
      view: (params) => ProductDetailsView.render(params),
      afterRender: (params) => ProductDetailsView.afterRender(params)
    },
    { 
      path: '/checkout', 
      view: () => CheckoutView.render(),
      afterRender: () => CheckoutView.afterRender()
    }
  ];

  // 3. Initialize custom Router mapping hash transitions
  const appRoot = document.getElementById('app-root');
  const router = new Router(routes, appRoot);

  // 4. Global key controls (close drawer on Escape)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const cartDrawer = document.getElementById('cart-drawer-element');
      const overlay = document.getElementById('cart-drawer-overlay');
      if (cartDrawer && cartDrawer.classList.contains('open')) {
        cartDrawer.classList.remove('open');
        overlay?.classList.remove('open');
      }
    }
  });

  // Track page transitions for analytics or debug logging
  window.addEventListener('hashchange', () => {
    const activeView = window.location.hash || '#/';
    console.log(`[Aura Router] Routed to: ${activeView}`);
  });
});
