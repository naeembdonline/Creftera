'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::b2b-client.b2b-client', ({ strapi }) => ({
  async register(ctx) {
    const { email, password, companyName, tradeLicenseOrVat, countryRegion, contactName, contactPhone } = ctx.request.body;

    if (!email || !password || !companyName || !contactName || !contactPhone) {
      return ctx.badRequest('Email, password, companyName, contactName, and contactPhone are required.');
    }

    // Enforce Bangladeshi phone format
    const bdPhoneRegex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
    if (!bdPhoneRegex.test(contactPhone)) {
      return ctx.badRequest('Invalid Bangladeshi phone number. Please enter a valid number (e.g., 017XXXXXXXX or +88017XXXXXXXX).');
    }

    try {
      // 1. Check if user already exists
      const existingUser = await strapi.query('plugin::users-permissions.user').findOne({
        where: { email }
      });
      if (existingUser) {
        return ctx.badRequest('Email is already taken.');
      }

      // 2. Fetch authenticated role
      const role = await strapi.query('plugin::users-permissions.role').findOne({
        where: { type: 'authenticated' }
      });

      if (!role) {
        return ctx.internalServerError('Default authenticated role not found');
      }

      // 3. Create the User via users-permissions plugin
      const newUser = await strapi.entityService.create('plugin::users-permissions.user', {
        data: {
          username: email, // Using email as username
          email,
          password,
          role: role.id,
          confirmed: true, // Auto confirm for now, can be changed later
          provider: 'local',
        }
      });

      // 4. Create the B2B Client profile and link it to the new user
      const b2bClient = await strapi.entityService.create('api::b2b-client.b2b-client', {
        data: {
          companyName,
          contactName,
          contactPhone,
          tradeLicenseOrVat,
          countryRegion,
          accountStatus: 'Pending Review',
          creditLimit: 0,
          tier: 'Standard',
          user: newUser.id, // Link to the user
          publishedAt: new Date(),
        }
      });

      // 5. Issue JWT
      const jwt = strapi.plugin('users-permissions').service('jwt').issue({ id: newUser.id });

      // Clean up sensitive data before sending
      const sanitizedUser = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        confirmed: newUser.confirmed
      };

      ctx.send({
        jwt,
        user: sanitizedUser,
        b2bClient
      });
    } catch (err) {
      console.error('B2B Registration Error:', err);
      return ctx.internalServerError('Failed to register B2B client.');
    }
  }
}));
