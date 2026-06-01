'use strict';

/**
 * QuoteRequest controller
 * Handles bulk quote submissions with server-side validation and client snapshotting
 */

module.exports = {
  /**
   * Override the default create action to add custom validation and client snapshotting
   */
  async create(ctx) {
    const { items, notes } = ctx.request.body;
    const user = ctx.state.user; // Authenticated user from JWT via strapi-utils

    // Validate request structure
    if (!items || !Array.isArray(items) || items.length === 0) {
      return ctx.badRequest('Quote request must contain at least one item.');
    }

    // Initialize transaction for data consistency
    let strapiTransaction;
    try {
      strapiTransaction = await strapi.db.connection.transaction();
    } catch (error) {
      strapi.log.error('Failed to initialize database transaction', { error: error.message });
      return ctx.badRequest('Unable to process request. Please try again.');
    }

    try {
      // ============================================
      // STEP 1: Extract and Validate Client Context
      // ============================================
      if (!user || !user.id) {
        await strapiTransaction.rollback();
        return ctx.unauthorized('Authentication required. Please log in to submit quotes.');
      }

      // Fetch the B2bClient record associated with this user
      const b2bClient = await strapi.db.connection('b2b_clients')
        .transacting(strapiTransaction)
        .where({ users_id: user.id })
        .first();

      if (!b2bClient) {
        await strapiTransaction.rollback();
        strapi.log.warn(`Quote submission failed: No B2B client found for user ${user.id}`);
        return ctx.badRequest('Your account is not associated with a verified wholesale client profile.');
      }

      // ============================================
      // STEP 2: Server-Side Item Validation
      // ============================================
      const validationErrors = [];
      const validatedItems = [];

      for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const { productId, qty, name } = item;

        // Basic item structure validation
        if (!productId || !qty || qty <= 0) {
          validationErrors.push(`Item ${index + 1}: Invalid product ID or quantity.`);
          continue;
        }

        // Fetch product with MOQ from database
        const product = await strapi.db.connection('products')
          .transacting(strapiTransaction)
          .where({ id: productId })
          .first();

        if (!product) {
          validationErrors.push(`Item ${index + 1}: Product "${name || productId}" not found.`);
          continue;
        }

        // Validate MOQ constraint
        const minimumOrderQuantity = product.MinimumOrderQuantity || 1;
        if (qty < minimumOrderQuantity) {
          validationErrors.push(
            `Item ${index + 1} (${product.name || productId}): ` +
            `Quantity ${qty} is below minimum order quantity of ${minimumOrderQuantity}.`
          );
          continue;
        }

        // Build validated item payload
        validatedItems.push({
          product_id: productId,
          name: product.name || item.name,
          qty,
          unit_price: product.wholesalePrice || product.price || 0,
          subtotal: (product.wholesalePrice || product.price || 0) * qty,
          specifications: product.specifications || null,
        });
      }

      // Return validation errors if any items failed
      if (validationErrors.length > 0) {
        await strapiTransaction.rollback();
        strapi.log.warn('Quote validation failed', {
          userId: user.id,
          clientId: b2bClient.id,
          errors: validationErrors,
        });
        return ctx.badRequest({
          message: 'Quote request validation failed',
          errors: validationErrors,
        });
      }

      // ============================================
      // STEP 3: Build Client Snapshot
      // ============================================
      const clientDetails = {
        contactName: b2bClient.contactName || null,
        contactPhone: b2bClient.contactPhone || null,
        companyName: b2bClient.companyName || null,
        clientSnapshotAt: new Date().toISOString(),
      };

      // ============================================
      // STEP 4: Create Quote Request Record
      // ============================================
      const quoteData = {
        items: validatedItems,
        clientDetails,
        notes: notes || null,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        totalAmount: validatedItems.reduce((sum, item) => sum + (item.subtotal || 0), 0),
        b2b_client_id: b2bClient.id,
        created_by_id: user.id,
        updated_by_id: user.id,
        published_at: new Date().toISOString(),
      };

      const [insertedQuoteId] = await strapi.db.connection('quote_requests')
        .transacting(strapiTransaction)
        .insert(quoteData);

      // Commit transaction
      await strapiTransaction.commit();

      // Fetch the complete created quote for response
      const createdQuote = await strapi.db.connection('quote_requests')
        .where({ id: insertedQuoteId })
        .first();

      // Log successful submission
      strapi.log.info('Quote request created successfully', {
        quoteId: insertedQuoteId,
        clientId: b2bClient.id,
        userId: user.id,
        itemCount: validatedItems.length,
        totalAmount: quoteData.totalAmount,
      });

      // Return sanitized response
      return ctx.created({
        data: {
          id: createdQuote.id,
          attributes: {
            items: createdQuote.items,
            clientDetails: createdQuote.clientDetails,
            notes: createdQuote.notes,
            status: createdQuote.status,
            totalAmount: createdQuote.totalAmount,
            submittedAt: createdQuote.submittedAt,
            createdAt: createdQuote.created_at,
          },
        },
        meta: {
          message: 'Quote request submitted successfully. Our team will review and respond within 24-48 hours.',
        },
      });

    } catch (error) {
      // Rollback transaction on error
      if (strapiTransaction) {
        await strapiTransaction.rollback();
      }

      // Log detailed error for debugging
      strapi.log.error('Quote request creation failed', {
        error: error.message,
        stack: error.stack,
        userId: user?.id,
        payload: { itemCount: items?.length, notes },
      });

      // Return user-friendly error response
      return ctx.badRequest(
        'We encountered an issue processing your quote request. Please try again or contact support if the problem persists.'
      );
    }
  },

  /**
   * Optional: List quotes for the authenticated client
   */
  async find(ctx) {
    const user = ctx.state.user;

    if (!user || !user.id) {
      return ctx.unauthorized('Authentication required.');
    }

    try {
      // Fetch client ID for this user
      const b2bClient = await strapi.db.connection('b2b_clients')
        .where({ users_id: user.id })
        .first();

      if (!b2bClient) {
        return ctx.badRequest('No wholesale client profile found for your account.');
      }

      // Fetch quotes for this client only
      const quotes = await strapi.db.connection('quote_requests')
        .where({ b2b_client_id: b2bClient.id })
        .orderBy('submittedAt', 'desc')
        .select();

      return {
        data: quotes.map(quote => ({
          id: quote.id,
          attributes: {
            status: quote.status,
            totalAmount: quote.totalAmount,
            submittedAt: quote.submittedAt,
            itemCount: quote.items?.length || 0,
          },
        })),
        meta: {
          total: quotes.length,
        },
      };

    } catch (error) {
      strapi.log.error('Failed to fetch quote requests', {
        error: error.message,
        userId: user.id,
      });

      return ctx.badRequest('Unable to retrieve your quote requests. Please try again.');
    }
  },

  /**
   * Optional: Get a specific quote by ID (client's own quotes only)
   */
  async findOne(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;

    if (!user || !user.id) {
      return ctx.unauthorized('Authentication required.');
    }

    try {
      // Fetch client ID for this user
      const b2bClient = await strapi.db.connection('b2b_clients')
        .where({ users_id: user.id })
        .first();

      if (!b2bClient) {
        return ctx.badRequest('No wholesale client profile found for your account.');
      }

      // Fetch quote ensuring it belongs to this client
      const quote = await strapi.db.connection('quote_requests')
        .where({ id, b2b_client_id: b2bClient.id })
        .first();

      if (!quote) {
        return ctx.notFound('Quote request not found or access denied.');
      }

      return {
        data: {
          id: quote.id,
          attributes: quote,
        },
      };

    } catch (error) {
      strapi.log.error('Failed to fetch quote request', {
        error: error.message,
        quoteId: id,
        userId: user.id,
      });

      return ctx.badRequest('Unable to retrieve the quote request.');
    }
  },
};
