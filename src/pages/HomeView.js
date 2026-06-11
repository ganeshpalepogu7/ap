// AURA HOME VIEW PAGE

import { ApiService } from '../services/api.js';
import { ProductCard } from '../components/ProductCard.js';
import { SkeletonLoader } from '../components/SkeletonLoader.js';
import { stateManager } from '../state.js';

export const HomeView = {
  // Renders the page view container layout
  async render() {
    return `
      <!-- Premium Hero Section -->
      <section class="hero">
        <span class="hero__subtitle">Curated Collection</span>
        <h2 class="hero__title">Experience Luxury in Simplicity.</h2>
        <p class="hero__desc">Explore Aura's handpicked collection of minimalist electronics, furniture, and premium lifestyle essentials designed for modern environments.</p>
        <div class="hero__actions">
          <a href="#/catalog" class="btn btn--primary">Shop Collection</a>
          <a href="#/catalog" class="btn btn--secondary filter-new-btn">View What's New</a>
        </div>
      </section>

      <!-- Category Highlight Sections -->
      <section class="home-categories">
        <h3 class="home-section-title">Shop by Category</h3>
        
        <div class="category-grid">
          <!-- Electronics Category -->
          <div class="category-card" data-category="Electronics">
            <span class="category-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
            </span>
            <h4 class="category-card__name">Electronics</h4>
            <a href="#/catalog" class="category-card__link category-link-trigger" data-category="Electronics">
              Explore <span>&rarr;</span>
            </a>
          </div>

          <!-- Furniture Category -->
          <div class="category-card" data-category="Furniture">
            <span class="category-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 0 0-10 10c0 5.523 4.477 10 10 10s10-4.477 10-10A10 10 0 0 0 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"></path>
              </svg>
            </span>
            <h4 class="category-card__name">Furniture</h4>
            <a href="#/catalog" class="category-card__link category-link-trigger" data-category="Furniture">
              Explore <span>&rarr;</span>
            </a>
          </div>

          <!-- Lifestyle Category -->
          <div class="category-card" data-category="Lifestyle">
            <span class="category-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
              </svg>
            </span>
            <h4 class="category-card__name">Lifestyle</h4>
            <a href="#/catalog" class="category-card__link category-link-trigger" data-category="Lifestyle">
              Explore <span>&rarr;</span>
            </a>
          </div>

          <!-- Accessories Category -->
          <div class="category-card" data-category="Accessories">
            <span class="category-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </span>
            <h4 class="category-card__name">Accessories</h4>
            <a href="#/catalog" class="category-card__link category-link-trigger" data-category="Accessories">
              Explore <span>&rarr;</span>
            </a>
          </div>
        </div>
      </section>

      <!-- Featured Items Carousel Grid -->
      <section class="featured-products">
        <h3 class="home-section-title">Featured Design</h3>
        <div id="featured-products-target">
          ${SkeletonLoader.renderProductGrid(4)}
        </div>
      </section>
    `;
  },

  // Mounting lifecycle hook (asynchronous fetches and binding events)
  async afterRender() {
    this.bindStaticControls();
    
    try {
      // Async fetch featured catalog
      const featured = await ApiService.getProducts({ sort: 'featured' });
      const subset = featured.slice(0, 4);
      
      const target = document.getElementById('featured-products-target');
      if (target) {
        target.innerHTML = `
          <div class="products-grid">
            ${subset.map(p => ProductCard.render(p)).join('')}
          </div>
        `;
        
        // Re-bind quick add listeners
        this.bindQuickAddListeners(subset);
      }
    } catch (error) {
      console.error("Home view afterRender API error:", error);
    }
  },

  bindStaticControls() {
    // Handle category link triggers (set active state and navigate to catalog)
    const links = document.querySelectorAll('.category-link-trigger, .category-card');
    links.forEach(element => {
      element.addEventListener('click', (e) => {
        const category = element.getAttribute('data-category') || element.querySelector('.category-card__link')?.getAttribute('data-category');
        if (category) {
          stateManager.resetFilters();
          stateManager.updateFilters({ category });
        }
      });
    });

    const newBtn = document.querySelector('.filter-new-btn');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        stateManager.resetFilters();
        stateManager.updateFilters({ sort: 'featured' });
      });
    }
  },

  bindQuickAddListeners(productsList) {
    const quickAddBtns = document.querySelectorAll('.quick-add-btn');
    quickAddBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        const productId = parseInt(btn.getAttribute('data-id'));
        const product = productsList.find(p => p.id === productId);
        
        if (product) {
          stateManager.addToCart(product, 1);
          this.triggerToast(`${product.name} added to cart!`);
        }
      });
    });
  },

  triggerToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast toast--success';
    toast.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: hsl(140, 70%, 45%)">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove toast
    setTimeout(() => {
      toast.classList.add('toast--fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
};

export default HomeView;
