'use strict';

/**
 * Custom Product Controller with Legacy Data Migration Support
 *
 * Handles the transition from old `images` array structure to new `defaultImage`/`hoverImage` fields
 * and provides safe fallbacks for legacy database records.
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::product.product', ({ strapi }) => ({
  /**
   * Enhanced FIND method with legacy data migration support
   * GET /api/products
   */
  async find(ctx) {
    try {
      // Populate all fields including media
      const populatedProducts = await strapi.entityService.findMany('api::product.product', {
        populate: '*',
      });

      // Migrate legacy data and sanitize response
      const sanitizedProducts = populatedProducts.map(product => {
        const attrs = product.attributes || product;

        // Handle legacy images array structure
        if (attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0) {
          // Migrate legacy images array to new structure
          const defaultImage = attrs.defaultImage || attrs.images[0];
          const hoverImage = attrs.hoverImage || (attrs.images[1] || attrs.images[0]);

          return {
            ...product,
            attributes: {
              ...attrs,
              defaultImage: defaultImage,
              hoverImage: hoverImage,
              // Keep legacy images for backward compatibility
              images: attrs.images,
            },
          };
        }

        // Handle missing defaultImage with safe fallback
        if (!attrs.defaultImage) {
          return {
            ...product,
            attributes: {
              ...attrs,
              defaultImage: {
                url: '/uploads/placeholder_product.png',
                name: 'Placeholder',
                alternativeText: 'Product image coming soon',
              },
              hoverImage: attrs.hoverImage || null,
            },
          };
        }

        return product;
      });

      return {
        data: sanitizedProducts,
        meta: {
          pagination: {
            total: sanitizedProducts.length,
          },
        },
      };
    } catch (error) {
      strapi.log.error('[Product Controller] FIND error:', error);
      // Return safe fallback on error
      return {
        data: [],
        meta: {
          pagination: { total: 0 },
          error: 'Unable to load products',
        },
      };
    }
  },

  /**
   * Enhanced FINDBYONE method with legacy data support
   * GET /api/products/:id
   */
  async findOne(ctx) {
    const { id } = ctx.params;

    try {
      const product = await strapi.entityService.findOne('api::product.product', id, {
        populate: '*',
      });

      if (!product) {
        return ctx.notFound('Product not found');
      }

      const attrs = product.attributes || product;

      // Handle legacy images array structure
      if (attrs.images && Array.isArray(attrs.images) && attrs.images.length > 0) {
        const defaultImage = attrs.defaultImage || attrs.images[0];
        const hoverImage = attrs.hoverImage || (attrs.images[1] || attrs.images[0]);

        return {
          data: {
            ...product,
            attributes: {
              ...attrs,
              defaultImage: defaultImage,
              hoverImage: hoverImage,
              images: attrs.images,
            },
          },
        };
      }

      // Handle missing defaultImage
      if (!attrs.defaultImage) {
        return {
          data: {
            ...product,
            attributes: {
              ...attrs,
              defaultImage: {
                url: '/uploads/placeholder_product.png',
                name: 'Placeholder',
                alternativeText: 'Product image coming soon',
              },
              hoverImage: attrs.hoverImage || null,
            },
          },
        };
      }

      return { data: product };
    } catch (error) {
      strapi.log.error('[Product Controller] FINDBYONE error:', error);
      return ctx.badRequest('Unable to load product details');
    }
  },

  /**
   * Enhanced CREATE method with automatic legacy data migration
   * POST /api/products
   */
  async create(ctx) {
    const { data } = ctx.request.body;

    try {
      // Auto-migrate legacy images array if present
      if (data.images && Array.isArray(data.images)) {
        data.defaultImage = data.defaultImage || data.images[0];
        data.hoverImage = data.hoverImage || (data.images[1] || data.images[0]);
      }

      // Ensure defaultImage exists
      if (!data.defaultImage) {
        return ctx.badRequest('defaultImage is required');
      }

      const product = await strapi.entityService.create('api::product.product', {
        data,
        populate: '*',
      });

      return { data: product };
    } catch (error) {
      strapi.log.error('[Product Controller] CREATE error:', error);
      return ctx.badRequest('Failed to create product');
    }
  },

  /**
   * Enhanced UPDATE method with legacy data handling
   * PUT /api/products/:id
   */
  async update(ctx) {
    const { id } = ctx.params;
    const { data } = ctx.request.body;

    try {
      // Auto-migrate legacy images array if present
      if (data.images && Array.isArray(data.images)) {
        data.defaultImage = data.defaultImage || data.images[0];
        data.hoverImage = data.hoverImage || (data.images[1] || data.images[0]);
      }

      const product = await strapi.entityService.update('api::product.product', id, {
        data,
        populate: '*',
      });

      return { data: product };
    } catch (error) {
      strapi.log.error('[Product Controller] UPDATE error:', error);
      return ctx.badRequest('Failed to update product');
    }
  },
}));