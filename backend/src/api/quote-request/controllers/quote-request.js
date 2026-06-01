'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::quote-request.quote-request', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    // Find the B2B Client linked to this user
    const [b2bClient] = await strapi.entityService.findMany('api::b2b-client.b2b-client', {
      filters: { user: user.id }
    });

    if (!b2bClient) {
      return ctx.badRequest('No B2B Client profile found for this user.');
    }

    // Attach client ID and snapshot details to request body
    ctx.request.body.data = {
      ...ctx.request.body.data,
      client: b2bClient.id,
      clientDetails: {
        companyName: b2bClient.companyName || '',
        tradeLicenseOrVat: b2bClient.tradeLicenseOrVat || '',
        countryRegion: b2bClient.countryRegion || '',
        contactName: b2bClient.contactName || b2bClient.companyName || user.username,
        contactEmail: user.email,
        contactPhone: b2bClient.contactPhone || ''
      },
      status: 'Submitted'
    };

    return super.create(ctx);
  },

  async find(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const [b2bClient] = await strapi.entityService.findMany('api::b2b-client.b2b-client', {
      filters: { user: user.id }
    });

    if (!b2bClient) return ctx.send({ data: [], meta: {} });

    // Restrict find query to only this client's quotes
    ctx.query.filters = {
      ...(ctx.query.filters || {}),
      client: b2bClient.id
    };

    return super.find(ctx);
  }
}));
