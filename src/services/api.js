// AURA SIMULATED API SERVICE

import { products, categories } from '../data.js';

export const ApiService = {
  // Simulate network latency (Promise wrapper)
  delay(ms = 500) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // Fetch all products with optional filters
  async getProducts(filters = {}) {
    await this.delay(600); // 600ms latency
    
    let filteredList = [...products];

    // Filter by text search
    if (filters.search && filters.search.trim() !== '') {
      const query = filters.search.toLowerCase().trim();
      filteredList = filteredList.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (filters.category && filters.category !== 'All') {
      filteredList = filteredList.filter(p => p.category === filters.category);
    }

    // Filter by price limit
    if (filters.maxPrice) {
      filteredList = filteredList.filter(p => p.price <= filters.maxPrice);
    }

    // Sort order mapping
    if (filters.sort) {
      switch (filters.sort) {
        case 'price-low':
          filteredList.sort((a, b) => a.price - b.price);
          break;
        case 'price-high':
          filteredList.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          filteredList.sort((a, b) => b.rating - a.rating);
          break;
        case 'featured':
        default:
          // Premium/Featured badges first
          filteredList.sort((a, b) => {
            const valA = a.badgeType === 'featured' ? 1 : 0;
            const valB = b.badgeType === 'featured' ? 1 : 0;
            return valB - valA;
          });
          break;
      }
    }

    return filteredList;
  },

  // Fetch a single product by ID
  async getProductById(id) {
    await this.delay(400); // 400ms latency
    const product = products.find(p => p.id === parseInt(id));
    if (!product) {
      throw new Error(`Product with ID ${id} not found.`);
    }
    return product;
  },

  // Fetch related products (same category)
  async getRelatedProducts(category, excludeId) {
    await this.delay(300);
    return products.filter(p => p.category === category && p.id !== parseInt(excludeId)).slice(0, 4);
  },

  // Fetch distinct categories list
  async getCategories() {
    await this.delay(200);
    return ['All', ...categories];
  }
};

export default ApiService;
