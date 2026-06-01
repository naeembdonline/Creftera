'use strict';

/**
 * Quote Request API Index
 *
 * Main entry point for the quote-request API
 * Exports controller, service, routes, and configuration
 */

const controller = require('./controllers/quote-request');
const service = require('./services/quote-request');
const routes = require('./routes/quote-request');
const policies = require('./policies');

module.exports = {
  controller,
  service,
  routes,
  policies,
};
