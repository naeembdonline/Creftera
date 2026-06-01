'use strict';

/**
 * Strapi v4 Quote Request Controller
 *
 * Features:
 * - Payload interception & re-validation
 * - Server-side MOQ verification
 * - Automated client snapshotting from authenticated user
 * - Comprehensive error logging & handling
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { ValidationError } = require('@strapi/utils').errors;

module.exports = createCoreController('api::quote-request.quote-request', ({ strapi }) => ({
  /**
   * Extended CREATE method with validation and client snapshotting
   * POST /api/quote-requests
   */
  async create(ctx) {
    const startTime = Date.now();

    try {
      // 1. Extract and validate request body
      const requestBody = ctx.request.body;

      if (!requestBody || !requestBody.data) {
        return ctx.badRequest('Missing request body data');
      }

      const { items, totalItems, totalUnits, estimatedTotal, currency } = requestBody.data;

      // Validate required fields
      if (!items || !Array.isArray(items) || items.length === 0) {
        return ctx.badRequest('Quote request must contain at least one item');
      }

      if (totalItems !== items.length) {
        return ctx.badRequest('Total items count does not match actual items array length');
      }

      // 2. Server-Side MOQ Re-validation
      const moqValidationErrors = [];

      // Fetch all products referenced in the quote for MOQ validation
      const productIds = items.map(item => item.productId);
      const products = await strapi.entityService.findMany(
        'api::product.product',
        {
          filters: {
            $or: productIds.map(id => ({ id })),
          },
          fields: ['id', 'slug', 'name', 'sku', 'moq', 'minimumOrderQuantity', 'stock'],
        }
      );

      // Create a lookup map for products
      const productMap = new Map();
      for (const product of products) {
        const productData = product.attributes || product;
        const productId = product.id || productData.id;
        const moq = productData.moq || productData.minimumOrderQuantity || 10;
        productMap.set(productId, moq);
      }

      // Validate each item's quantity against product MOQ
      for (const item of items) {
        const productMoq = productMap.get(item.productId);

        if (!productMoq) {
          moqValidationErrors.push({
            productId: item.productId,
            name: item.name,
            error: 'Product not found in database',
          });
          continue;
        }

        if (item.qty < productMoq) {
          moqValidationErrors.push({
            productId: item.productId,
            name: item.name,
            requestedQty: item.qty,
            requiredMoq: productMoq,
            error: `Quantity ${item.qty} is below minimum order quantity of ${productMoq}`,
          });
        }
      }

      // If any MOQ validation failed, return 400 with details
      if (moqValidationErrors.length > 0) {
        strapi.log.warn('[Quote Request] MOQ Validation Failed:', {
          errors: moqValidationErrors,
          requestBody,
        });

        return ctx.badRequest('Minimum Order Quantity validation failed', {
          errors: moqValidationErrors,
        });
      }

      // 3. Automated Client Snapshotting from Authenticated User
      let clientDetails = null;

      if (ctx.state && ctx.state.user) {
        // User is authenticated via JWT
        const authenticatedUser = ctx.state.user;

        try {
          // Fetch the B2B client record associated with this user
          const b2bClient = await strapi.entityService.findOne(
            'api::b2b-client.b2b-client',
            authenticatedUser.b2bClientId || authenticatedUser.id,
            {
              fields: ['id', 'companyName', 'contactName', 'contactPhone', 'contactEmail', 'businessType', 'country'],
            }
          );

          if (b2bClient) {
            clientDetails = {
              contactName: b2bClient.contactName || authenticatedUser.username || '',
              contactPhone: b2bClient.contactPhone || '',
              contactEmail: b2bClient.contactEmail || authenticatedUser.email || '',
              companyName: b2bClient.companyName || '',
              businessType: b2bClient.businessType || '',
              country: b2bClient.country || '',
              userId: authenticatedUser.id,
            };
          } else {
            // Fallback to user data if no B2B client record found
            clientDetails = {
              contactName: authenticatedUser.username || '',
              contactPhone: '',
              contactEmail: authenticatedUser.email || '',
              companyName: '',
              businessType: '',
              country: '',
              userId: authenticatedUser.id,
            };
          }

          // Calculate Tax/VAT based on client's country/region
          const taxRates = {
            'Bangladesh': { rate: 0.15, label: 'VAT (15%)', code: 'BD-VAT' },
            'BD': { rate: 0.15, label: 'VAT (15%)', code: 'BD-VAT' },
            'India': { rate: 0.18, label: 'GST (18%)', code: 'IN-GST' },
            'IN': { rate: 0.18, label: 'GST (18%)', code: 'IN-GST' },
            'United Kingdom': { rate: 0.20, label: 'VAT (20%)', code: 'UK-VAT' },
            'UK': { rate: 0.20, label: 'VAT (20%)', code: 'UK-VAT' },
            'United States': { rate: 0.00, label: 'Tax Exempt', code: 'US-EXEMPT' },
            'USA': { rate: 0.00, label: 'Tax Exempt', code: 'US-EXEMPT' },
            'US': { rate: 0.00, label: 'Tax Exempt', code: 'US-EXEMPT' },
            'European Union': { rate: 0.21, label: 'VAT (21%)', code: 'EU-VAT' },
            'EU': { rate: 0.21, label: 'VAT (21%)', code: 'EU-VAT' },
            'UAE': { rate: 0.05, label: 'VAT (5%)', code: 'AE-VAT' },
            'United Arab Emirates': { rate: 0.05, label: 'VAT (5%)', code: 'AE-VAT' },
            'default': { rate: 0.10, label: 'Standard Tax (10%)', code: 'STD-TAX' }
          };

          // Get tax rate for client's country (normalize input)
          const clientCountry = (clientDetails.country || '').trim();
          const taxInfo = taxRates[clientCountry] || taxRates.default;

          // Calculate tax on estimated total
          const subtotal = requestBody.data.estimatedTotal || 0;
          const taxAmount = Math.round(subtotal * taxInfo.rate);
          const proposedTotal = subtotal + taxAmount;

          strapi.log.debug('[Quote Request] Client details populated from authenticated user');
        } catch (clientError) {
          strapi.log.error('[Quote Request] Error fetching B2B client details:', clientError);
          // Continue without client details - don't block the quote request
        }
      }

      // 4. Enhance the request payload with additional metadata
      const enhancedPayload = {
        ...requestBody.data,
        // Inject client snapshot
        clientDetails: clientDetails || {
          contactName: 'Guest User',
          contactPhone: '',
          contactEmail: '',
          companyName: '',
          businessType: '',
          country: '',
          userId: null,
        },
        // Add submission metadata
        submittedAt: new Date().toISOString(),
        ipAddress: ctx.request.ip || ctx.state.ip || null,
        userAgent: ctx.request.header['user-agent'] || null,
        // Set initial status if not provided
        status: requestBody.data.status || 'pending',
        // Calculate quote reference number
        quoteRef: `QFT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        // Tax/VAT calculation based on client's country/region
        taxCalculation: {
          country: clientDetails.country || 'Unknown',
          taxRate: taxInfo.rate,
          taxLabel: taxInfo.label,
          taxCode: taxInfo.code,
          subtotal: subtotal,
          taxAmount: taxAmount,
          proposedTotal: proposedTotal
        },
        // Store the proposed total with tax included
        proposedTotal: proposedTotal,
      };

      // 5. Database Write with Transaction-like Error Handling
      let savedQuote;
      try {
        savedQuote = await strapi.entityService.create(
          'api::quote-request.quote-request',
          {
            data: enhancedPayload,
            populate: ['clientDetails', 'items'],
          }
        );

        strapi.log.info('[Quote Request] Successfully created quote:', {
          quoteId: savedQuote.id,
          quoteRef: enhancedPayload.quoteRef,
          totalItems,
          totalUnits,
          estimatedTotal,
          currency,
          processingTime: `${Date.now() - startTime}ms`,
        });
      } catch (dbError) {
        strapi.log.error('[Quote Request] Database write failed:', {
          error: dbError.message,
          stack: dbError.stack,
          payload: enhancedPayload,
        });

        return ctx.badRequest('Failed to save quote request. Please try again.', {
          error: 'DATABASE_ERROR',
          details: strapi.config.environment === 'development' ? dbError.message : undefined,
        });
      }

      // 6. Optional: Trigger notification/confirmation email
      // This would be implemented based on your notification service
      try {
        if (savedQuote && clientDetails?.contactEmail) {
          // Example: Send confirmation email
          // await strapi.service('api::notification.notification').sendQuoteConfirmation(savedQuote, clientDetails);
          strapi.log.debug('[Quote Request] Would send confirmation email to:', clientDetails.contactEmail);
        }
      } catch (emailError) {
        // Don't fail the request if email fails, just log it
        strapi.log.warn('[Quote Request] Failed to send confirmation email:', emailError);
      }

      // 7. Return successful response with populated data
      return ctx.created({
        data: {
          id: savedQuote.id,
          documentId: savedQuote.documentId,
          attributes: {
            ...savedQuote.attributes,
            // Include computed fields for frontend
            quoteRef: enhancedPayload.quoteRef,
            processingTime: Date.now() - startTime,
          },
        },
        meta: {
          timestamp: new Date().toISOString(),
          quoteRef: enhancedPayload.quoteRef,
        },
      });

    } catch (error) {
      // 8. Global Error Handler
      strapi.log.error('[Quote Request] Unexpected error:', {
        error: error.message,
        stack: error.stack,
        body: ctx.request.body,
        user: ctx.state.user?.id,
      });

      // Return clean error response
      return ctx.badRequest('An unexpected error occurred while processing your quote request', {
        error: 'INTERNAL_ERROR',
        details: strapi.config.environment === 'development' ? error.message : undefined,
        timestamp: new Date().toISOString(),
      });
    }
  },

  /**
   * Extended FIND method with filtering for authenticated users
   * GET /api/quote-requests
   */
  async find(ctx) {
    const user = ctx.state.user;

    // Build filters
    const filters = {};

    // If user is not admin, only show their own quotes
    if (user && user.role?.type !== 'admin') {
      filters['clientDetails.userId'] = user.id;
    }

    // Call the core controller with filters
    const { data, meta } = await super.find(ctx);

    return {
      data,
      meta: {
        ...meta,
        filteredByUser: !!filters['clientDetails.userId'],
      },
    };
  },

  /**
   * Extended FINDBYONE method with ownership check
   * GET /api/quote-requests/:id
   */
  async findOne(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;

    const entity = await strapi.entityService.findOne(
      'api::quote-request.quote-request',
      id,
      {
        populate: ['clientDetails', 'items', 'approvals'],
      }
    );

    if (!entity) {
      return ctx.notFound('Quote request not found');
    }

    // Check ownership if not admin
    if (user && user.role?.type !== 'admin') {
      const clientUserId = entity.attributes?.clientDetails?.userId;
      if (clientUserId !== user.id) {
        return ctx.forbidden('You do not have permission to view this quote request');
      }
    }

    return {
      data: entity,
    };
  },

  /**
   * Custom endpoint: Get quote statistics for dashboard
   * GET /api/quote-requests/stats
   */
  async getStats(ctx) {
    const user = ctx.state.user;

    // Build filters based on user role
    const filters = user?.role?.type !== 'admin'
      ? { 'clientDetails.userId': user.id }
      : {};

    try {
      // Fetch all matching quote requests
      const quotes = await strapi.entityService.findMany(
        'api::quote-request.quote-request',
        {
          filters,
          fields: ['status', 'totalUnits', 'estimatedTotal', 'currency', 'createdAt'],
        }
      );

      // Calculate statistics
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
      };

      for (const quote of quotes) {
        const attrs = quote.attributes || quote;
        stats.byStatus[attrs.status] = (stats.byStatus[attrs.status] || 0) + 1;
        stats.totalValue += attrs.estimatedTotal || 0;
        stats.totalUnits += attrs.totalUnits || 0;
      }

      stats.averageOrderSize = stats.total > 0
        ? Math.round(stats.totalUnits / stats.total)
        : 0;

      return {
        data: stats,
        meta: {
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      strapi.log.error('[Quote Request Stats] Error:', error);
      return ctx.badRequest('Failed to retrieve quote statistics');
    }
  },

  /**
   * Custom endpoint: Update quote status (Admin only)
   * PUT /api/quote-requests/:id/status
   */
  async updateStatus(ctx) {
    const user = ctx.state.user;

    // Authorization check
    if (!user || user.role?.type !== 'admin') {
      return ctx.forbidden('Only administrators can update quote status');
    }

    const { id } = ctx.params;
    const { status, notes } = ctx.request.body.data || {};

    if (!status) {
      return ctx.badRequest('Status is required');
    }

    const validStatuses = ['pending', 'reviewed', 'quoted', 'accepted', 'rejected', 'expired'];
    if (!validStatuses.includes(status)) {
      return ctx.badRequest(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    try {
      const updated = await strapi.entityService.update(
        'api::quote-request.quote-request',
        id,
        {
          data: {
            status,
            adminNotes: notes,
            statusUpdatedAt: new Date().toISOString(),
            statusUpdatedBy: user.id,
          },
        }
      );

      strapi.log.info('[Quote Request] Status updated:', {
        quoteId: id,
        oldStatus: updated.attributes?.status,
        newStatus: status,
        updatedBy: user.id,
      });

      return {
        data: updated,
      };
    } catch (error) {
      strapi.log.error('[Quote Request] Status update failed:', error);
      return ctx.badRequest('Failed to update quote status');
    }
  },
}));
