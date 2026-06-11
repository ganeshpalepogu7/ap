// AURA CART DRAWER COMPONENT

import { stateManager } from '../state.js';

export const CartDrawer = {
  render() {
    const cartItems = stateManager.get('cart');
    const totalCount = stateManager.getCartCount();
    const totalAmount = stateManager.getCartTotal();

    let itemsHtml = '';
    
    if (cartItems.length === 0) {
      itemsHtml = `
        <div class="cart-empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p style="font-weight: 500; font-size: 16px;">Your cart is empty</p>
          <p style="color: var(--text-muted); font-size: 14px; margin-top: -8px;">Start adding products to see them here.</p>
          <a href="#/catalog" class="btn btn--secondary btn--sm close-cart-btn" style="margin-top: 8px;">Explore Catalog</a>
        </div>
      `;
    } else {
      itemsHtml = cartItems.map(item => `
        <div class="cart-item" data-id="${item.product.id}">
          <div class="cart-item__image">
            <img src="${item.product.imageUrl}" alt="${item.product.name}" />
          </div>
          <div class="cart-item__details">
            <a href="#/product/${item.product.id}" class="close-cart-btn">
              <h5 class="cart-item__title">${item.product.name}</h5>
            </a>
            <span class="cart-item__price">$${item.product.price.toFixed(2)}</span>
            
            <div class="cart-item__footer">
              <!-- Quantity Picker inside Drawer -->
              <div class="quantity-picker" style="padding: 2px;">
                <button class="quantity-picker__btn cart-qty-minus" data-id="${item.product.id}">-</button>
                <input class="quantity-picker__input cart-qty-input" type="text" value="${item.quantity}" readonly />
                <button class="quantity-picker__btn cart-qty-plus" data-id="${item.product.id}">+</button>
              </div>

              <!-- Remove button -->
              <button class="cart-item__remove remove-item-btn" data-id="${item.product.id}">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    const checkoutBtnDisabled = cartItems.length === 0 ? 'disabled style="opacity: 0.5; pointer-events: none;"' : '';

    return `
      <div id="cart-drawer-element" class="drawer">
        <!-- Drawer Header -->
        <div class="drawer__header">
          <h3 class="drawer__title">Shopping Bag (${totalCount})</h3>
          <button id="cart-drawer-close" class="drawer__close" aria-label="Close cart">&times;</button>
        </div>

        <!-- Drawer Content -->
        <div class="drawer__content">
          ${itemsHtml}
        </div>

        <!-- Drawer Footer -->
        ${cartItems.length > 0 ? `
          <div class="drawer__footer">
            <div class="cart-summary-row">
              <span style="color: var(--text-secondary)">Subtotal</span>
              <span style="font-weight: 600">$${totalAmount.toFixed(2)}</span>
            </div>
            <div class="cart-summary-row">
              <span style="color: var(--text-secondary)">Shipping</span>
              <span style="color: hsl(140, 70%, 45%); font-weight: 500">Free</span>
            </div>
            <div class="cart-summary-row cart-summary-row--total">
              <span>Total</span>
              <span style="font-family: var(--font-display); font-weight: 700">$${totalAmount.toFixed(2)}</span>
            </div>
            <a href="#/checkout" class="btn btn--primary btn--full close-cart-btn" ${checkoutBtnDisabled}>
              Proceed to Checkout
            </a>
          </div>
        ` : ''}
      </div>
    `;
  },

  // Initialize and mount to index.html container
  init() {
    const container = document.getElementById('cart-drawer-container');
    if (!container) return;

    // Render contents
    container.innerHTML = this.render();
    this.bindEvents();

    // Subscribe to state cart updates to re-render drawer content dynamically
    stateManager.subscribe('cart', () => {
      // Retain open status of drawer when re-rendering
      const wasOpen = document.getElementById('cart-drawer-element')?.classList.contains('open');
      container.innerHTML = this.render();
      this.bindEvents();
      
      if (wasOpen) {
        document.getElementById('cart-drawer-element')?.classList.add('open');
        document.getElementById('cart-drawer-overlay')?.classList.add('open');
      }
    });
  },

  bindEvents() {
    const closeBtn = document.getElementById('cart-drawer-close');
    const overlay = document.getElementById('cart-drawer-overlay');
    const drawer = document.getElementById('cart-drawer-element');

    const closeCart = () => {
      drawer?.classList.remove('open');
      overlay?.classList.remove('open');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeCart);
    if (overlay) overlay.addEventListener('click', closeCart);

    // Close on any close-cart-btn links
    const innerCloseBtns = document.querySelectorAll('.close-cart-btn');
    innerCloseBtns.forEach(btn => btn.addEventListener('click', closeCart));

    // Quantity buttons listeners
    const plusBtns = document.querySelectorAll('.cart-qty-plus');
    plusBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        const item = stateManager.get('cart').find(item => item.product.id === id);
        if (item) {
          stateManager.updateCartQuantity(id, item.quantity + 1);
        }
      });
    });

    const minusBtns = document.querySelectorAll('.cart-qty-minus');
    minusBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        const item = stateManager.get('cart').find(item => item.product.id === id);
        if (item && item.quantity > 1) {
          stateManager.updateCartQuantity(id, item.quantity - 1);
        }
      });
    });

    // Remove buttons listeners
    const removeBtns = document.querySelectorAll('.remove-item-btn');
    removeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        stateManager.removeFromCart(id);
      });
    });
  }
};

export default CartDrawer;
