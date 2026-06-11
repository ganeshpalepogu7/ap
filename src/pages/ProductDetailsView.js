// AURA PRODUCT DETAILS VIEW PAGE

import { ApiService } from '../services/api.js';
import { ProductCard } from '../components/ProductCard.js';
import { SkeletonLoader } from '../components/SkeletonLoader.js';
import { stateManager } from '../state.js';

export const ProductDetailsView = {
  // Renders container holding skeleton placeholders
  async render(params) {
    return `
      <div id="details-view-target">
        ${SkeletonLoader.renderProductDetails()}
      </div>
    `;
  },

  // Mounting lifecycle hook: loads item data from params.id
  async afterRender(params) {
    const target = document.getElementById('details-view-target');
    if (!target) return;

    try {
      const productId = parseInt(params.id);
      const product = await ApiService.getProductById(productId);
      const relatedProducts = await ApiService.getRelatedProducts(product.category, product.id);

      // Render product reviews stars
      const fullStars = Math.floor(product.rating);
      const halfStar = product.rating % 1 !== 0;
      let starsHtml = '';
      for (let i = 0; i < 5; i++) {
        if (i < fullStars) starsHtml += '★';
        else if (i === fullStars && halfStar) starsHtml += '½';
        else starsHtml += '☆';
      }

      // Generate specifications list HTML rows
      const specsHtml = Object.entries(product.specs || {}).map(([key, val]) => `
        <div class="spec-row">
          <span class="spec-row__label">${key}</span>
          <span class="spec-row__value">${val}</span>
        </div>
      `).join('');

      // Generate related products HTML cards
      let relatedHtml = '';
      if (relatedProducts.length > 0) {
        relatedHtml = `
          <section class="related-section" style="margin-top: 80px; border-top: 1px solid var(--border-color); padding-top: 40px; animation: fade-in-up var(--transition-slow) forwards;">
            <h3 class="home-section-title" style="text-align: left; margin-bottom: 32px;">You May Also Like</h3>
            <div class="products-grid">
              ${relatedProducts.map(p => ProductCard.render(p)).join('')}
            </div>
          </section>
        `;
      }

      // Populate target container with real values
      target.innerHTML = `
        <div class="product-details">
          <!-- Left side: Image -->
          <div class="product-gallery">
            <div class="product-gallery__main">
              <img src="${product.imageUrl}" alt="${product.name}" />
            </div>
          </div>

          <!-- Right side: Details -->
          <div class="product-info">
            <span class="product-info__category">${product.category}</span>
            <h2 class="product-info__title">${product.name}</h2>
            
            <div class="product-info__rating">
              <span class="product-info__rating-stars">${starsHtml}</span>
              <span style="font-weight: 500">${product.rating}</span>
              <span style="color: var(--text-muted)">(${product.reviews} reviews)</span>
            </div>

            <div class="product-info__price">$${product.price.toFixed(2)}</div>
            
            <p class="product-info__desc">${product.description}</p>
            
            <!-- Adjust and Add to Bag Controls -->
            <div class="product-actions">
              <div class="quantity-picker">
                <button class="quantity-picker__btn qty-minus-btn">-</button>
                <input class="quantity-picker__input" id="details-qty-input" type="text" value="1" readonly />
                <button class="quantity-picker__btn qty-plus-btn">+</button>
              </div>
              <button class="btn btn--primary btn--full" id="details-add-to-bag-btn">
                Add to Shopping Bag
              </button>
            </div>

            <!-- Specifications sheet -->
            <div class="product-specs">
              <h4 style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">Specifications</h4>
              ${specsHtml}
            </div>
          </div>
        </div>

        <!-- Similar items recommendation grid -->
        ${relatedHtml}
      `;

      // Bind events for details controls
      this.bindDetailsEvents(product, relatedProducts);

    } catch (error) {
      console.error("Error loading product details view:", error);
      target.innerHTML = `
        <div style="text-align:center; padding: 100px 24px;">
          <h2>Product Not Found</h2>
          <p style="color: var(--text-secondary); margin: 16px 0;">The product you are trying to view does not exist or has been removed.</p>
          <a href="#/catalog" class="btn btn--primary">Return to Catalog</a>
        </div>
      `;
    }
  },

  bindDetailsEvents(product, relatedProducts) {
    const qtyInput = document.getElementById('details-qty-input');
    const plusBtn = document.querySelector('.qty-plus-btn');
    const minusBtn = document.querySelector('.qty-minus-btn');
    const addToBagBtn = document.getElementById('details-add-to-bag-btn');

    if (plusBtn && qtyInput) {
      plusBtn.addEventListener('click', () => {
        let val = parseInt(qtyInput.value);
        qtyInput.value = val + 1;
      });
    }

    if (minusBtn && qtyInput) {
      minusBtn.addEventListener('click', () => {
        let val = parseInt(qtyInput.value);
        if (val > 1) qtyInput.value = val - 1;
      });
    }

    if (addToBagBtn && qtyInput) {
      addToBagBtn.addEventListener('click', () => {
        const quantity = parseInt(qtyInput.value);
        stateManager.addToCart(product, quantity);
        
        // Open the cart drawer automatically to show addition
        const drawer = document.getElementById('cart-drawer-element');
        const overlay = document.getElementById('cart-drawer-overlay');
        if (drawer && overlay) {
          drawer.classList.add('open');
          overlay.classList.add('open');
        }
        
        this.triggerToast(`${quantity}x ${product.name} added to cart!`);
      });
    }

    // Bind Quick Add listener to similar items cards
    if (relatedProducts.length > 0) {
      const quickAddBtns = document.querySelectorAll('.quick-add-btn');
      quickAddBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          
          const productId = parseInt(btn.getAttribute('data-id'));
          const p = relatedProducts.find(item => item.id === productId);
          
          if (p) {
            stateManager.addToCart(p, 1);
            this.triggerToast(`${p.name} added to cart!`);
          }
        });
      });
    }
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

export default ProductDetailsView;
