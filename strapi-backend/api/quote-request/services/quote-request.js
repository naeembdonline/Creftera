'use strict';

/**
 * Strapi v4 Quote Request Service
 *
 * Business logic layer for quote requests
 * Separation of concerns from controllers
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::quote-request.quote-request', ({ strapi }) => ({
  /**
   * Validate MOQ for quote items against product database
   * @param {Array} items - Quote items to validate
   * @returns {Object} Validation result with errors array
   */
  async validateMoq(items) {
    const errors = [];

    if (!items || !Array.isArray(items)) {
      return { valid: false, errors: [{ message: 'Items must be an array' }] };
    }

    // Fetch all products in a single query
    const productIds = items.map(item => item.productId).filter(Boolean);

    if (productIds.length === 0) {
      return { valid: false, errors: [{ message: 'No valid product IDs provided' }] };
    }

    const products = await strapi.entityService.findMany('api::product.product', {
      filters: {
        $or: productIds.map(id => ({ id })),
      },
      fields: ['id', 'slug', 'name', 'sku', 'moq', 'minimumOrderQuantity', 'stock'],
    });

    // Create product MOQ lookup map
    const productMoqMap = new Map();
    for (const product of products) {
      const attrs = product.attributes || product;
      const productId = product.id;
      const moq = attrs.moq || attrs.minimumOrderQuantity || 10;
      productMoqMap.set(productId, moq);
    }

    // Validate each item
    for (const item of items) {
      if (!item.productId) {
        errors.push({
          item,
          error: 'Product ID is required',
        });
        continue;
      }

      const moq = productMoqMap.get(item.productId);

      if (moq === undefined) {
        errors.push({
          productId: item.productId,
          name: item.name,
          error: 'Product not found in database',
        });
      } else if (item.qty < moq) {
        errors.push({
          productId: item.productId,
          name: item.name,
          requestedQty: item.qty,
          requiredMoq: moq,
          error: `Quantity ${item.qty} is below minimum order quantity of ${moq}`,
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  /**
   * Fetch client details for authenticated user
   * @param {Object} user - Authenticated user from JWT
   * @returns {Object} Client details object
   */
  async getClientDetails(user) {
    if (!user) {
      return this.getGuestClientDetails();
    }

    try {
      // Try to fetch B2B client record
      const b2bClient = await strapi.entityService.findOne(
        'api::b2b-client.b2b-client',
        user.b2bClientId || user.id,
        {
          fields: ['id', 'companyName', 'contactName', 'contactPhone', 'contactEmail', 'businessType', 'country'],
        }
      );

      if (b2bClient) {
        return {
          contactName: b2bClient.contactName || user.username || '',
          contactPhone: b2bClient.contactPhone || '',
          contactEmail: b2bClient.contactEmail || user.email || '',
          companyName: b2bClient.companyName || '',
          businessType: b2bClient.businessType || '',
          country: b2bClient.country || '',
          userId: user.id,
        };
      }
    } catch (error) {
      strapi.log.warn('[Quote Service] Could not fetch B2B client, using user data fallback:', error.message);
    }

    // Fallback to user data
    return {
      contactName: user.username || 'User',
      contactPhone: '',
      contactEmail: user.email || '',
      companyName: '',
      businessType: '',
      country: '',
      userId: user.id,
    };
  },

  /**
   * Get guest client details for unauthenticated requests
   * @returns {Object} Guest client details
   */
  getGuestClientDetails() {
    return {
      contactName: 'Guest User',
      contactPhone: '',
      contactEmail: '',
      companyName: '',
      businessType: '',
      country: '',
      userId: null,
    };
  },

  /**
   * Generate unique quote reference
   * @returns {String} Unique reference like "QFT-ABC123-XYZ"
   */
  generateQuoteRef() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `QFT-${timestamp}-${random}`;
  },

  /**
   * Calculate quote totals from items
   * @param {Array} items - Quote items
   * @returns {Object} Totals object
   */
  calculateTotals(items) {
    return items.reduce(
      (acc, item) => ({
        totalUnits: acc.totalUnits + (item.qty || 0),
        estimatedTotal: acc.estimatedTotal + ((item.wholesalePrice || 0) * (item.qty || 0)),
      }),
      { totalUnits: 0, estimatedTotal: 0 }
    );
  },

  /**
   * Send quote confirmation notification
   * @param {Object} quote - Saved quote entity
   * @param {Object} clientDetails - Client details
   */
  async sendConfirmationNotification(quote, clientDetails) {
    try {
      // Send email notification
      await strapi.plugin('email').send({
        to: clientDetails.contactEmail,
        subject: `Quote Request Received - ${quote.attributes.quoteRef}`,
        html: `
          <h2>Quote Request Confirmation</h2>
          <p>Thank you for your wholesale inquiry with Craftera.</p>
          <p><strong>Quote Reference:</strong> ${quote.attributes.quoteRef}</p>
          <p><strong>Total Items:</strong> ${quote.attributes.totalItems}</p>
          <p><strong>Total Units:</strong> ${quote.attributes.totalUnits}</p>
          <p><strong>Estimated Total:</strong> ${new Intl.NumberFormat('en-BD', {
            style: 'currency',
            currency: quote.attributes.currency,
          }).format(quote.attributes.estimatedTotal)}</p>
          <p>Our team will review your request and send a detailed quote within 1-2 business days.</p>
        `,
      });

      strapi.log.info('[Quote Service] Confirmation email sent:', {
        quoteId: quote.id,
        email: clientDetails.contactEmail,
      });
    } catch (error) {
      strapi.log.error('[Quote Service] Failed to send confirmation email:', error);
      // Don't throw - email failure shouldn't block quote creation
    }
  },

  /**
   * Get quote statistics for a user
   * @param {Object} user - Authenticated user
   * @returns {Object} Statistics object
   */
  async getUserStats(user) {
    const filters = user?.role?.type !== 'admin'
      ? { 'clientDetails.userId': user.id }
      : {};

    const quotes = await strapi.entityService.findMany('api::quote-request.quote-request', {
      filters,
      fields: ['status', 'totalUnits', 'estimatedTotal', 'currency', 'createdAt'],
      limit: 1000,
    });

    const stats = {
      total: quotes.length,
      byStatus: {
        pending: 0,
        reviewed: 0,
        quoted: 0,
        accepted: 0,
        rejected: 0,
        expired: 0,
      },
      totalValue: 0,
      totalUnits: 0,
      averageOrderSize: 0,
      recentActivity: [],
    };

    for (const quote of quotes) {
      const attrs = quote.attributes || quote;

      // Count by status
      stats.byStatus[attrs.status] = (stats.byStatus[attrs.status] || 0) + 1;

      // Sum values
      stats.totalValue += attrs.estimatedTotal || 0;
      stats.totalUnits += attrs.totalUnits || 0;

      // Track recent activity (last 30 days)
      const createdAt = new Date(attrs.createdAt);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      if (createdAt > thirtyDaysAgo) {
        stats.recentActivity.push({
          id: quote.id,
          status: attrs.status,
          date: attrs.createdAt,
        });
      }
    }

    stats.averageOrderSize = stats.total > 0
      ? Math.round(stats.totalUnits / stats.total)
      : 0;

    return stats;
  },
}));
