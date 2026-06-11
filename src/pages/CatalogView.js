// AURA CATALOG VIEW PAGE

import { ApiService } from '../services/api.js';
import { ProductCard } from '../components/ProductCard.js';
import { SkeletonLoader } from '../components/SkeletonLoader.js';
import { stateManager } from '../state.js';

export const CatalogView = {
  async render() {
    const filters = stateManager.get('filters');
    const categoriesList = await ApiService.getCategories();
    
    // Generate category sidebar navigation buttons HTML
    const categoriesHtml = categoriesList.map(cat => {
      const activeClass = filters.category === cat ? 'active' : '';
      return `
        <button 
          class="filter-category-btn ${activeClass}" 
          data-category="${cat}"
        >
          <span>${cat}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      `;
    }).join('');

    return `
      <div class="catalog-layout">
        <!-- Sidebar Filters -->
        <aside class="catalog-sidebar">
          <!-- Search Bar -->
          <div class="filter-group">
            <h4 class="filter-group__title">Search</h4>
            <div class="filter-search">
              <svg class="filter-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input 
                id="catalog-search" 
                class="filter-search__input" 
                type="text" 
                placeholder="Search catalog..." 
                value="${filters.search}"
                aria-label="Search products"
              />
            </div>
          </div>

          <!-- Category List Filters -->
          <div class="filter-group">
            <h4 class="filter-group__title">Categories</h4>
            <div class="filter-categories-container">
              ${categoriesHtml}
            </div>
          </div>

          <!-- Price Limit Slider -->
          <div class="filter-group">
            <h4 class="filter-group__title">Price Range</h4>
            <div class="filter-range">
              <input 
                id="price-slider" 
                class="filter-range__slider" 
                type="range" 
                min="0" 
                max="500" 
                step="10" 
                value="${filters.maxPrice}" 
                aria-label="Filter by price"
              />
              <div class="filter-range__values">
                <span>$0</span>
                <span id="price-slider-label" style="font-weight:600; color:var(--primary-color)">
                  Up to $${filters.maxPrice}
                </span>
                <span>$500</span>
              </div>
            </div>
          </div>

          <!-- Reset Filter Button -->
          <button id="reset-filters-btn" class="btn btn--secondary btn--sm btn--full" style="margin-top: 8px;">
            Reset Filters
          </button>
        </aside>

        <!-- Main Products Listing -->
        <div class="catalog-content">
          <!-- Sorting Header -->
          <div class="catalog-header">
            <span class="catalog-header__results" id="results-count-label">Loading products...</span>
            
            <div class="catalog-header__sort">
              <label for="catalog-sort" style="font-size: 14px; color: var(--text-secondary)">Sort by</label>
              <select id="catalog-sort" class="sort-select" aria-label="Sort products">
                <option value="featured" ${filters.sort === 'featured' ? 'selected' : ''}>Featured</option>
                <option value="price-low" ${filters.sort === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-high" ${filters.sort === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
                <option value="rating" ${filters.sort === 'rating' ? 'selected' : ''}>Customer Rating</option>
              </select>
            </div>
          </div>

          <!-- Target Grid Container for Products -->
          <div id="catalog-products-target">
            ${SkeletonLoader.renderProductGrid(6)}
          </div>
        </div>
      </div>
    `;
  },

  // Mounting lifecycle hook (loads listings based on active filters)
  async afterRender() {
    this.bindEvents();
    
    // Perform initial products load
    await this.loadProducts();

    // Subscribe to filters store updates
    this.unsubscribeFilters = stateManager.subscribe('filters', async () => {
      await this.loadProducts();
    });
  },

  // Cleanup subscription on unmount
  destroy() {
    if (this.unsubscribeFilters) {
      this.unsubscribeFilters();
    }
  },

  async loadProducts() {
    const targetGrid = document.getElementById('catalog-products-target');
    const resultsLabel = document.getElementById('results-count-label');
    if (!targetGrid) return;

    // Show skeletons while loading
    targetGrid.innerHTML = SkeletonLoader.renderProductGrid(6);
    if (resultsLabel) resultsLabel.textContent = 'Searching catalog...';

    try {
      const activeFilters = stateManager.get('filters');
      const filteredProducts = await ApiService.getProducts(activeFilters);

      if (resultsLabel) {
        resultsLabel.textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} found`;
      }

      if (filteredProducts.length === 0) {
        targetGrid.innerHTML = `
          <div class="catalog-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <h3>No products found</h3>
            <p style="color: var(--text-secondary); margin-top: -8px;">Try adjusting your keywords, categories, or price slider constraints.</p>
            <button id="clear-search-empty-btn" class="btn btn--secondary btn--sm" style="margin-top: 8px;">Clear Search</button>
          </div>
        `;
        
        // Bind action inside empty layout
        const clearSearchBtn = document.getElementById('clear-search-empty-btn');
        if (clearSearchBtn) {
          clearSearchBtn.addEventListener('click', () => {
            stateManager.updateFilters({ search: '' });
            const searchInput = document.getElementById('catalog-search');
            if (searchInput) searchInput.value = '';
          });
        }
      } else {
        targetGrid.innerHTML = `
          <div class="products-grid">
            ${filteredProducts.map(p => ProductCard.render(p)).join('')}
          </div>
        `;

        // Bind quick add listeners to new cards
        this.bindQuickAddListeners(filteredProducts);
      }
    } catch (err) {
      console.error("Error loading products catalog:", err);
      targetGrid.innerHTML = `
        <div style="text-align:center; padding:60px 24px;">
          <h3>Failed to load catalog</h3>
          <p style="color:var(--text-secondary); margin-top:8px;">Please check your internet connection or reload the view.</p>
        </div>
      `;
    }
  },

  bindEvents() {
    // 1. Text Search Input event with debounce implementation
    const searchInput = document.getElementById('catalog-search');
    if (searchInput) {
      let debounceTimeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(() => {
          stateManager.updateFilters({ search: e.target.value });
        }, 300);
      });
    }

    // 2. Category selection button clicks
    const catBtns = document.querySelectorAll('.filter-category-btn');
    catBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const category = btn.getAttribute('data-category');
        
        // Toggle active button style
        catBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        stateManager.updateFilters({ category });
      });
    });

    // 3. Price slider adjustments
    const priceSlider = document.getElementById('price-slider');
    const priceLabel = document.getElementById('price-slider-label');
    if (priceSlider && priceLabel) {
      priceSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        priceLabel.textContent = `Up to $${value}`;
      });

      priceSlider.addEventListener('change', (e) => {
        stateManager.updateFilters({ maxPrice: parseInt(e.target.value) });
      });
    }

    // 4. Sorting selection changer
    const sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        stateManager.updateFilters({ sort: e.target.value });
      });
    }

    // 5. Reset button clicks
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stateManager.resetFilters();
        
        // Reset manual UI fields
        if (searchInput) searchInput.value = '';
        if (priceSlider) priceSlider.value = 500;
        if (priceLabel) priceLabel.textContent = 'Up to $500';
        if (sortSelect) sortSelect.value = 'featured';
        
        catBtns.forEach(b => {
          if (b.getAttribute('data-category') === 'All') {
            b.classList.add('active');
          } else {
            b.classList.remove('active');
          }
        });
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

    setTimeout(() => {
      toast.classList.add('toast--fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
};

export default CatalogView;
