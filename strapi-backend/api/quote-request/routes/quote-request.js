'use strict';

/**
 * Strapi v4 Quote Request Routes Configuration
 *
 * Registers custom routes for the quote-request content type:
 * - Extended CREATE with validation
 * - Stats endpoint
 * - Status update endpoint
 */

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/quote-requests/stats',
      handler: 'quote-request.getStats',
      config: {
        auth: true, // Requires authentication
        policies: [],
      },
    },
    {
      method: 'PUT',
      path: '/quote-requests/:id/status',
      handler: 'quote-request.updateStatus',
      config: {
        auth: true, // Requires authentication
        policies: ['is-admin'], // Admin-only policy
      },
    },
    {
      method: 'POST',
      path: '/quote-requests',
      handler: 'quote-request.create',
      config: {
        auth: false, // Allow public submissions (can be enabled as needed)
        policies: [],
      },
    },
    {
      method: 'GET',
      path: '/quote-requests',
      handler: 'quote-request.find',
      config: {
        auth: true,
        policies: [],
      },
    },
    {
      method: 'GET',
      path: '/quote-requests/:id',
      handler: 'quote-request.findOne',
      config: {
        auth: true,
        policies: [],
      },
    },
    {
      method: 'PUT',
      path: '/quote-requests/:id',
      handler: 'quote-request.update',
      config: {
        auth: true,
        policies: ['is-admin'],
      },
    },
    {
      method: 'DELETE',
      path: '/quote-requests/:id',
      handler: 'quote-request.delete',
      config: {
        auth: true,
        policies: ['is-admin'],
      },
    },
  ],
};
