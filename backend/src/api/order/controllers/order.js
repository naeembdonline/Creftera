'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::order.order', ({ strapi }) => ({

  /**
   * POST /api/orders
   * Validates phone, upserts Customer, then creates the Order with relation.
   */
  async create(ctx) {
    const body = ctx.request.body?.data || {};
    const {
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      district,
      orderType = 'cod',
      items,
      grandTotal,
      notes,
      orderRef,
      status = 'pending',
    } = body;

    // ── Validation ────────────────────────────────────────────────
    if (!customerName || !customerName.trim()) {
      return ctx.badRequest('Customer name is required.');
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return ctx.badRequest('Order must contain at least one item.');
    }

    // Phone validation only for COD (BD retail)
    if (orderType === 'cod') {
      if (!customerPhone) {
        return ctx.badRequest('Phone number is required for COD orders.');
      }
      const bdPhoneRegex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
      if (!bdPhoneRegex.test(customerPhone.trim().replace(/\s+/g, ''))) {
        return ctx.badRequest(
          'Invalid Bangladeshi phone number. Please use format: 017XXXXXXXX or +88017XXXXXXXX'
        );
      }
    }

    // ── Customer Upsert ───────────────────────────────────────────
    let customerId = null;

    try {
      const lookupField = orderType === 'cod' ? customerPhone : customerEmail;

      if (lookupField) {
        // Try to find existing customer by phone (COD) or email (B2B)
        let existing = null;

        if (orderType === 'cod') {
          const results = await strapi.entityService.findMany('api::customer.customer', {
            filters: { phone: { $contains: lookupField.replace(/^\+88|^88/, '') } },
            limit: 1,
          });
          existing = results?.[0] || null;
        } else if (customerEmail) {
          const results = await strapi.entityService.findMany('api::customer.customer', {
            filters: { email: customerEmail },
            limit: 1,
          });
          existing = results?.[0] || null;
        }

        if (existing) {
          // Update lifetimeValue: add this order's grandTotal
          const addedValue = parseFloat(grandTotal) || 0;
          await strapi.entityService.update('api::customer.customer', existing.id, {
            data: {
              lifetimeValue: (existing.lifetimeValue || 0) + addedValue,
              // Bump segment if needed
              segmentTag: _resolveSegmentTag(existing.lifetimeValue + addedValue, existing.segmentTag),
            },
          });
          customerId = existing.id;
          strapi.log.info(`[Order] Found existing customer #${customerId} — lifetimeValue updated.`);
        } else {
          // Create a new Customer profile
          const newCustomer = await strapi.entityService.create('api::customer.customer', {
            data: {
              name: customerName.trim(),
              phone: customerPhone || '',
              email: customerEmail || null,
              address: customerAddress || null,
              clientType: orderType === 'b2b' ? 'Wholesale_B2B' : 'Retail_B2C',
              segmentTag: 'New',
              lifetimeValue: parseFloat(grandTotal) || 0,
            },
          });
          customerId = newCustomer.id;
          strapi.log.info(`[Order] New customer created: #${customerId} (${customerName})`);
        }
      }
    } catch (customerErr) {
      // Non-fatal: log but don't block the order
      strapi.log.error('[Order] Customer upsert error (non-fatal):', customerErr.message);
    }

    // ── Create Order ──────────────────────────────────────────────
    const orderData = {
      orderRef: orderRef || `CFT-${Date.now()}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone || null,
      customerEmail: customerEmail || null,
      customerAddress: customerAddress || null,
      district: district || null,
      items,
      grandTotal: parseFloat(grandTotal) || 0,
      grossRevenue: parseFloat(grandTotal) || 0,
      cogs: 0,
      shippingCost: 0,
      orderType,
      status,
      notes: notes || null,
      orderDate: new Date().toISOString(),
      ...(customerId ? { customer: customerId } : {}),
    };

    try {
      const createdOrder = await strapi.entityService.create('api::order.order', {
        data: orderData,
        populate: ['customer'],
      });

      strapi.log.info(`[Order] Order #${createdOrder.orderRef} created successfully.`);

      return ctx.created({ data: createdOrder });
    } catch (createErr) {
      strapi.log.error('[Order] Failed to create order:', createErr.message);
      return ctx.internalServerError(`Order creation failed: ${createErr.message}`);
    }
  },
}));

/**
 * Determines CRM segment tag based on cumulative lifetime value (BDT)
 */
function _resolveSegmentTag(ltv, currentTag) {
  if (ltv >= 50000) return 'VIP';
  if (ltv >= 10000) return 'Regular';
  if (currentTag === 'At-Risk') return 'At-Risk'; // don't auto-upgrade at-risk
  return currentTag || 'New';
}