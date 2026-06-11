// AURA CHECKOUT PAGE VIEW

import { stateManager } from '../state.js';

export const CheckoutView = {
  async render() {
    const cartItems = stateManager.get('cart');
    const totalAmount = stateManager.getCartTotal();
    
    // Redirect if cart is empty
    if (cartItems.length === 0) {
      return `
        <div style="text-align:center; padding: 100px 24px;">
          <h2>Your bag is empty</h2>
          <p style="color:var(--text-secondary); margin:16px 0;">You cannot checkout with an empty bag.</p>
          <a href="#/catalog" class="btn btn--primary">Browse Products</a>
        </div>
      `;
    }

    // Generate summary rows
    const summaryItemsHtml = cartItems.map(item => `
      <div class="checkout-summary-item">
        <div class="checkout-summary-item__info">
          <img class="checkout-summary-item__img" src="${item.product.imageUrl}" alt="${item.product.name}" />
          <div>
            <h5 style="font-weight:600">${item.product.name}</h5>
            <span style="font-size:12px; color:var(--text-muted)">Qty: ${item.quantity}</span>
          </div>
        </div>
        <span style="font-weight:600">$${(item.product.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');

    return `
      <div class="checkout-layout">
        <!-- Billing/Shipping details Form -->
        <div class="checkout-card">
          <h3 class="checkout-card__title">Checkout Details</h3>
          
          <form id="checkout-form" class="checkout-form" novalidate>
            <!-- Personal Info -->
            <div class="form-row">
              <div class="form-group">
                <label for="checkout-first-name">First Name *</label>
                <input type="text" id="checkout-first-name" required />
              </div>
              <div class="form-group">
                <label for="checkout-last-name">Last Name *</label>
                <input type="text" id="checkout-last-name" required />
              </div>
            </div>

            <div class="form-group">
              <label for="checkout-email">Email Address *</label>
              <input type="email" id="checkout-email" required />
            </div>

            <!-- Shipping address -->
            <div class="form-group">
              <label for="checkout-address">Shipping Address *</label>
              <input type="text" id="checkout-address" placeholder="Street Address" required />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="checkout-city">City *</label>
                <input type="text" id="checkout-city" required />
              </div>
              <div class="form-group">
                <label for="checkout-zip">Postal Code *</label>
                <input type="text" id="checkout-zip" required />
              </div>
            </div>

            <!-- Payment details -->
            <h4 style="font-size: 16px; font-weight: 600; margin-top: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">
              Payment Information
            </h4>

            <div class="form-group">
              <label for="checkout-card-num">Credit Card Number *</label>
              <input type="text" id="checkout-card-num" placeholder="XXXX XXXX XXXX XXXX" maxlength="19" required />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="checkout-card-expiry">Expiration Date *</label>
                <input type="text" id="checkout-card-expiry" placeholder="MM/YY" maxlength="5" required />
              </div>
              <div class="form-group">
                <label for="checkout-card-cvv">Security Code (CVV) *</label>
                <input type="text" id="checkout-card-cvv" placeholder="XXX" maxlength="4" required />
              </div>
            </div>

            <!-- Error container -->
            <div id="checkout-error" style="color:var(--accent-color); font-size:14px; font-weight:500; display:none;"></div>

            <!-- Submit Button -->
            <button type="submit" class="btn btn--primary btn--full" style="margin-top: 12px;" id="order-submit-btn">
              Complete Order ($${totalAmount.toFixed(2)})
            </button>
          </form>
        </div>

        <!-- Sidebar Summary -->
        <div class="checkout-card" style="height: fit-content;">
          <h3 class="checkout-card__title">Order Summary</h3>
          
          <!-- Summary listings -->
          <div class="checkout-summary-items">
            ${summaryItemsHtml}
          </div>

          <!-- Total breakdowns -->
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="cart-summary-row">
              <span style="color:var(--text-secondary)">Subtotal</span>
              <span>$${totalAmount.toFixed(2)}</span>
            </div>
            <div class="cart-summary-row">
              <span style="color:var(--text-secondary)">Shipping</span>
              <span style="color: hsl(140, 70%, 45%); font-weight: 500">Free</span>
            </div>
            <div class="cart-summary-row cart-summary-row--total">
              <span>Total</span>
              <span style="font-family: var(--font-display); font-weight: 700">$${totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Confirmation Overlay Placeholder -->
      <div id="confirmation-overlay-target" style="display: none;"></div>
    `;
  },

  async afterRender() {
    const form = document.getElementById('checkout-form');
    if (!form) return;

    // Mask Credit Card input values as typing (Credit Card grouping formatter)
    const cardInput = document.getElementById('checkout-card-num');
    if (cardInput) {
      cardInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let matches = value.match(/\d{4,16}/g);
        let match = (matches && matches[0]) || '';
        let parts = [];

        for (let i = 0, len = match.length; i < len; i += 4) {
          parts.push(match.substring(i, i + 4));
        }

        if (parts.length > 0) {
          e.target.value = parts.join(' ');
        } else {
          e.target.value = value;
        }
      });
    }

    // Expiry input formatter (MM/YY)
    const expiryInput = document.getElementById('checkout-card-expiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 2) {
          e.target.value = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
        } else {
          e.target.value = value;
        }
      });
    }

    // CVV input constraint check
    const cvvInput = document.getElementById('checkout-card-cvv');
    if (cvvInput) {
      cvvInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
      });
    }

    // Bind form submission event
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const errorDiv = document.getElementById('checkout-error');
      if (errorDiv) errorDiv.style.display = 'none';

      // Perform field validation check
      const validationError = this.validateForm();
      if (validationError) {
        if (errorDiv) {
          errorDiv.textContent = validationError;
          errorDiv.style.display = 'block';
          errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // If valid, submit order dynamically
      const submitBtn = document.getElementById('order-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing Secure Order...';
      }

      // Simulate API ordering delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Show gorgeous confirmation modal overlay
      const overlayContainer = document.getElementById('confirmation-overlay-target');
      if (overlayContainer) {
        const orderNumber = `AU-${Math.floor(100000 + Math.random() * 900000)}`;
        
        overlayContainer.innerHTML = `
          <div class="confirm-overlay">
            <div class="confirm-card">
              <span class="confirm-card__success-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </span>
              <h2 style="font-size: 28px; font-weight: 700;">Order Confirmed!</h2>
              <p style="color:var(--text-secondary); margin-top: -8px;">Thank you for shopping with Aura. Your premium essentials are on their way.</p>
              
              <div style="background-color:var(--bg-secondary); padding: 16px 24px; border-radius:var(--radius-md); width:100%; text-align:left; border: 1px solid var(--border-color)">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:14px;">
                  <span style="color:var(--text-secondary)">Order Number</span>
                  <span style="font-weight:600; font-family:var(--font-display);">${orderNumber}</span>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:14px;">
                  <span style="color:var(--text-secondary)">Estimate Delivery</span>
                  <span style="font-weight:600;">3-5 Business Days</span>
                </div>
              </div>

              <button class="btn btn--primary btn--full" id="finish-order-btn" style="margin-top: 12px;">
                Continue Shopping
              </button>
            </div>
          </div>
        `;
        overlayContainer.style.display = 'block';

        // Bind reset cart and redirect
        const finishBtn = document.getElementById('finish-order-btn');
        if (finishBtn) {
          finishBtn.addEventListener('click', () => {
            stateManager.clearCart();
            window.location.hash = '#/';
          });
        }
      }
    });
  },

  validateForm() {
    const firstName = document.getElementById('checkout-first-name').value.trim();
    const lastName = document.getElementById('checkout-last-name').value.trim();
    const email = document.getElementById('checkout-email').value.trim();
    const address = document.getElementById('checkout-address').value.trim();
    const city = document.getElementById('checkout-city').value.trim();
    const zip = document.getElementById('checkout-zip').value.trim();
    const cardNum = document.getElementById('checkout-card-num').value.replace(/\s/g, '');
    const expiry = document.getElementById('checkout-card-expiry').value.trim();
    const cvv = document.getElementById('checkout-card-cvv').value.trim();

    if (!firstName || !lastName) {
      return "Please enter your first and last name.";
    }

    // Email format checks
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return "Please enter a valid email address.";
    }

    if (!address) {
      return "Please enter your shipping address.";
    }

    if (!city || !zip) {
      return "Please complete the city and postal code fields.";
    }

    // Credit Card format checks
    if (!cardNum || cardNum.length < 15 || cardNum.length > 16) {
      return "Please enter a valid 15 or 16-digit credit card number.";
    }

    const expiryRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
    if (!expiry || !expiryRegex.test(expiry)) {
      return "Please enter a valid card expiration date in MM/YY format.";
    }

    if (!cvv || cvv.length < 3 || cvv.length > 4) {
      return "Please enter a valid 3 or 4-digit security code (CVV).";
    }

    return null; // Passes validations
  }
};

export default CheckoutView;
