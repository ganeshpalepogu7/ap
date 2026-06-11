// AURA REACTIVE STATE MANAGER

class AppState {
  constructor() {
    // Load persisted state from localStorage or default
    this.state = {
      theme: localStorage.getItem('aura-theme') || 'light',
      cart: JSON.parse(localStorage.getItem('aura-cart')) || [],
      filters: {
        search: '',
        category: 'All',
        maxPrice: 500,
        sort: 'featured'
      }
    };
    
    // Observers/Subscribers Registry
    this.listeners = {};
  }

  // Subscribe to changes on a specific state key
  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = [];
    }
    this.listeners[key].push(callback);
    // Return unsubscribe function
    return () => {
      this.listeners[key] = this.listeners[key].filter(cb => cb !== callback);
    };
  }

  // Notify all listeners of a state change
  notify(key) {
    if (this.listeners[key]) {
      this.listeners[key].forEach(callback => callback(this.state[key]));
    }
  }

  // Retrieve state parameters
  get(key) {
    return this.state[key];
  }

  // Theme management
  toggleTheme() {
    const newTheme = this.state.theme === 'light' ? 'dark' : 'light';
    this.state.theme = newTheme;
    localStorage.setItem('aura-theme', newTheme);
    this.notify('theme');
  }

  // Cart operations
  addToCart(product, quantity = 1) {
    const existingIndex = this.state.cart.findIndex(item => item.product.id === product.id);
    if (existingIndex > -1) {
      this.state.cart[existingIndex].quantity += quantity;
    } else {
      this.state.cart.push({ product, quantity });
    }
    this.saveCart();
  }

  updateCartQuantity(productId, quantity) {
    const item = this.state.cart.find(item => item.product.id === productId);
    if (item) {
      item.quantity = Math.max(1, parseInt(quantity));
      this.saveCart();
    }
  }

  removeFromCart(productId) {
    this.state.cart = this.state.cart.filter(item => item.product.id !== productId);
    this.saveCart();
  }

  clearCart() {
    this.state.cart = [];
    this.saveCart();
  }

  saveCart() {
    localStorage.setItem('aura-cart', JSON.stringify(this.state.cart));
    this.notify('cart');
  }

  getCartCount() {
    return this.state.cart.reduce((total, item) => total + item.quantity, 0);
  }

  getCartTotal() {
    return this.state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }

  // Filters and Sorting
  updateFilters(updates) {
    this.state.filters = { ...this.state.filters, ...updates };
    this.notify('filters');
  }

  resetFilters() {
    this.state.filters = {
      search: '',
      category: 'All',
      maxPrice: 500,
      sort: 'featured'
    };
    this.notify('filters');
  }
}

export const stateManager = new AppState();
export default stateManager;
