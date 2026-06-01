'use strict';

/**
 * Custom Product Service with Legacy Data Migration Support
 *
 * Provides safe database operations with automatic fallbacks for
 * legacy database records that still use the old `images` array structure.
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::product.product', ({ strapi }) => ({
  /**
   * Enhanced find method with legacy data support
   */
  async find(params = {}) {
    try {
      // Get all products with full population
      const products = await strapi.entityService.findMany('api::product.product', {
        ...params,
        populate: '*', // Populate all relations and media
      });

      // Migrate and sanitize results
      const migratedProducts = this.migrateLegacyProducts(products);

      return migratedProducts;
    } catch (error) {
      strapi.log.error('[Product Service] FIND error:', error);

      // Return safe fallback
      return [];
    }
  },

  /**
   * Enhanced findOne method with legacy data support
   */
  async findOne(entityId, params = {}) {
    try {
      const product = await strapi.entityService.findOne('api::product.product', entityId, {
        ...params,
        populate: '*',
      });

      if (!product) {
        return null;
      }

      // Migrate single product
      const migratedProduct = this.migrateLegacyProduct(product);

      return migratedProduct;
    } catch (error) {
      strapi.log.error('[Product Service] FINDBYONE error:', error);
      return null;
    }
  },

  /**
   * Enhanced create method with legacy data handling
   */
  async create(data, params = {}) {
    try {
      // Auto-migrate legacy images array if present
      const migratedData = this.migrateImageData(data);

      // Validate required fields
      if (!migratedData.defaultImage) {
        throw new Error('defaultImage is required');
      }

      const product = await strapi.entityService.create('api::product.product', {
        ...params,
        data: migratedData,
        populate: '*',
      });

      return product;
    } catch (error) {
      strapi.log.error('[Product Service] CREATE error:', error);
      throw error;
    }
  },

  /**
   * Enhanced update method with legacy data handling
   */
  async update(entityId, data, params = {}) {
    try {
      // Auto-migrate legacy images array if present
      const migratedData = this.migrateImageData(data);

      const product = await strapi.entityService.update('api::product.product', entityId, {
        ...params,
        data: migratedData,
        populate: '*',
      });

      return product;
    } catch (error) {
      strapi.log.error('[Product Service] UPDATE error:', error);
      throw error;
    }
  },

  /**
   * Helper method to migrate legacy images array to new structure
   */
  migrateImageData(data) {
    if (!data) return data;

    const migrated = { ...data };

    // Handle legacy images array
    if (data.images && Array.isArray(data.images) && data.images.length > 0) {
      if (!data.defaultImage) {
        migrated.defaultImage = data.images[0];
      }

      if (!data.hoverImage) {
        migrated.hoverImage = data.images[1] || data.images[0];
      }
    }

    // Ensure defaultImage exists
    if (!migrated.defaultImage) {
      migrated.defaultImage = {
        url: '/uploads/placeholder_product.png',
        name: 'Placeholder',
        alternativeText: 'Product image coming soon',
      };
    }

    return migrated;
  },

  /**
   * Helper method to migrate single product from legacy structure
   */
  migrateLegacyProduct(product) {
    if (!product) return product;

    const attrs = product.attributes || product;
    const needsMigration = this.needsMigration(attrs);

    if (needsMigration) {
      const migrated = this.migrateImageData(attrs);

      return {
        ...product,
        attributes: {
          ...attrs,
          ...migrated,
        },
      };
    }

    return product;
  },

  /**
   * Helper method to migrate array of products from legacy structure
   */
  migrateLegacyProducts(products) {
    if (!products || !Array.isArray(products)) return products;

    return products.map(product => this.migrateLegacyProduct(product));
  },

  /**
   * Helper method to check if product needs migration
   */
  needsMigration(attrs) {
    // Needs migration if it has legacy images array but no defaultImage
    const hasLegacyImages = attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0;
    const missingDefaultImage = !attrs.defaultImage;

    return hasLegacyImages && missingDefaultImage;
  },

  /**
   * Safe method to get product image URL with fallbacks
   */
  getProductImageUrl(product, type = 'default') {
    if (!product) return '/uploads/placeholder_product.png';

    const attrs = product.attributes || product;

    if (type === 'default' && attrs.defaultImage) {
      return attrs.defaultImage.url || '/uploads/placeholder_product.png';
    }

    if (type === 'hover' && attrs.hoverImage) {
      return attrs.hoverImage.url || '/uploads/placeholder_product.png';
    }

    // Fallback to legacy images array
    if (attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0) {
      return attrs.images[0].url || '/uploads/placeholder_product.png';
    }

    return '/uploads/placeholder_product.png';
  },
}));