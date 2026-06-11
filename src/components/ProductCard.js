// AURA PRODUCT CARD COMPONENT

export const ProductCard = {
  render(product) {
    // Determine product badge class
    let badgeHtml = '';
    if (product.badge) {
      const isSale = product.badge.toLowerCase() === 'sale';
      const badgeClass = isSale ? 'product-card__badge--sale' : '';
      badgeHtml = `<span class="product-card__badge ${badgeClass}">${product.badge}</span>`;
    }

    // Generate star ratings
    const fullStars = Math.floor(product.rating);
    const halfStar = product.rating % 1 !== 0;
    let starsHtml = '';
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHtml += '★';
      } else if (i === fullStars && halfStar) {
        starsHtml += '½';
      } else {
        starsHtml += '☆';
      }
    }

    return `
      <article class="product-card" data-id="${product.id}">
        <!-- Product Badge -->
        ${badgeHtml}

        <!-- Product Image -->
        <a href="#/product/${product.id}" class="product-card__image-container">
          <img 
            class="product-card__img" 
            src="${product.imageUrl}" 
            alt="${product.name}" 
            loading="lazy"
          />
        </a>

        <!-- Content details -->
        <div class="product-card__content">
          <span class="product-card__category">${product.category}</span>
          <a href="#/product/${product.id}">
            <h4 class="product-card__title">${product.name}</h4>
          </a>

          <!-- Rating -->
          <div class="product-info__rating" style="margin-bottom: 16px;">
            <span class="product-info__rating-stars" style="color: #fbbf24">${starsHtml}</span>
            <span style="font-size: 12px; color: var(--text-muted)">(${product.reviews})</span>
          </div>

          <!-- Price & Quick Add -->
          <div class="product-card__footer">
            <span class="product-card__price">$${product.price.toFixed(2)}</span>
            <button 
              class="product-card__btn quick-add-btn" 
              data-id="${product.id}" 
              aria-label="Add to cart"
              title="Quick Add to Cart"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }
};

export default ProductCard;
