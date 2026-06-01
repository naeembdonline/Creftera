'use strict';

/**
 * Product Lifecycle Hooks
 *
 * Handles automatic migration from legacy `images` array structure
 * to new `defaultImage`/`hoverImage` fields during database operations.
 */

module.exports = {
  /**
   * BeforeCreate - Auto-migrate legacy data before saving
   */
  async beforeCreate(event) {
    const { data } = event.params;

    // Auto-migrate legacy images array if present
    if (data.images && Array.isArray(data.images) && data.images.length > 0) {
      // Set defaultImage if not provided
      if (!data.defaultImage && data.images[0]) {
        data.defaultImage = data.images[0];
      }

      // Set hoverImage if not provided
      if (!data.hoverImage && data.images[1]) {
        data.hoverImage = data.images[1];
      } else if (!data.hoverImage && data.images[0]) {
        data.hoverImage = data.images[0];
      }
    }

    // Ensure defaultImage exists (required field)
    if (!data.defaultImage) {
      // Create a placeholder if no image provided
      data.defaultImage = {
        url: '/uploads/placeholder_product.png',
        name: 'Placeholder',
        alternativeText: 'Product image coming soon',
      };
    }
  },

  /**
   * BeforeUpdate - Handle legacy data during updates
   */
  async beforeUpdate(event) {
    const { data } = event.params;

    // Auto-migrate legacy images array if present
    if (data.images && Array.isArray(data.images) && data.images.length > 0) {
      if (!data.defaultImage && data.images[0]) {
        data.defaultImage = data.images[0];
      }

      if (!data.hoverImage && data.images[1]) {
        data.hoverImage = data.images[1];
      } else if (!data.hoverImage && data.images[0]) {
        data.hoverImage = data.images[0];
      }
    }
  },

  /**
   * AfterFind - Sanitize response for legacy data compatibility
   */
  async afterFindMany(event) {
    const { result } = event.params;

    // Handle single result
    if (result && !Array.isArray(result)) {
      const attrs = result.attributes || result;

      if (attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0) {
        if (!attrs.defaultImage) {
          result.attributes = {
            ...attrs,
            defaultImage: attrs.images[0],
            hoverImage: attrs.hoverImage || (attrs.images[1] || attrs.images[0]),
          };
        }
      }

      // Handle missing defaultImage
      if (!attrs.defaultImage) {
        result.attributes = {
          ...attrs,
          defaultImage: {
            url: '/uploads/placeholder_product.png',
            name: 'Placeholder',
            alternativeText: 'Product image coming soon',
          },
        };
      }
    }

    // Handle array results
    if (result && Array.isArray(result)) {
      result.forEach(product => {
        const attrs = product.attributes || product;

        if (attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0) {
          if (!attrs.defaultImage) {
            product.attributes = {
              ...attrs,
              defaultImage: attrs.images[0],
              hoverImage: attrs.hoverImage || (attrs.images[1] || attrs.images[0]),
            };
          }
        }

        // Handle missing defaultImage
        if (!attrs.defaultImage) {
          product.attributes = {
            ...attrs,
            defaultImage: {
              url: '/uploads/placeholder_product.png',
              name: 'Placeholder',
              alternativeText: 'Product image coming soon',
            },
          };
        }
      });
    }
  },
};