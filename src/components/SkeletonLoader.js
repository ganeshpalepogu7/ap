// AURA SKELETON LOADER GRAPHICS

export const SkeletonLoader = {
  // Render placeholder cards for product grids
  renderProductGrid(count = 6) {
    let placeholders = '';
    
    for (let i = 0; i < count; i++) {
      placeholders += `
        <div class="product-card skeleton-card-placeholder">
          <!-- Image Shimmer -->
          <div class="skeleton skeleton--img"></div>
          
          <!-- Content Shimmers -->
          <div class="product-card__content">
            <div class="skeleton skeleton--text" style="width: 30%; height: 10px; margin-bottom: 12px;"></div>
            <div class="skeleton skeleton--title"></div>
            <div class="skeleton skeleton--text" style="width: 50%; height: 12px; margin-bottom: 24px;"></div>
            
            <div class="product-card__footer">
              <div class="skeleton skeleton--price"></div>
              <div class="skeleton skeleton--btn"></div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="products-grid">
        ${placeholders}
      </div>
    `;
  },

  // Render detail view layout shimmers
  renderProductDetails() {
    return `
      <div class="product-details">
        <!-- Gallery Shimmer -->
        <div class="product-gallery">
          <div class="skeleton" style="width: 100%; aspect-ratio: 1.1 / 1; border-radius: var(--radius-lg);"></div>
        </div>

        <!-- Details Info Shimmer -->
        <div class="product-info">
          <div class="skeleton skeleton--text" style="width: 20%; height: 14px; margin-bottom: 8px;"></div>
          <div class="skeleton skeleton--title" style="width: 70%; height: 40px; margin-bottom: 16px;"></div>
          <div class="skeleton skeleton--text" style="width: 30%; height: 16px; margin-bottom: 24px;"></div>
          <div class="skeleton skeleton--price" style="width: 40%; height: 36px; margin-bottom: 32px;"></div>
          
          <div class="skeleton skeleton--text" style="width: 100%; height: 16px; margin-bottom: 8px; border-top: 1px solid var(--border-color); padding-top: 24px;"></div>
          <div class="skeleton skeleton--text" style="width: 100%; height: 16px; margin-bottom: 8px;"></div>
          <div class="skeleton skeleton--text" style="width: 80%; height: 16px; margin-bottom: 40px;"></div>
          
          <div class="skeleton" style="width: 100%; height: 50px; border-radius: var(--radius-md);"></div>
        </div>
      </div>
    `;
  }
};

export default SkeletonLoader;
