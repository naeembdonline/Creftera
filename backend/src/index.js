'use strict';

module.exports = {
  register(/*{ strapi }*/) {},

  async bootstrap({ strapi }) {
    try {
      // Find roles
      const roles = await strapi.query('plugin::users-permissions.role').findMany();
      const publicRole = roles.find(r => r.type === 'public');
      const authRole = roles.find(r => r.type === 'authenticated');

      if (publicRole) {
        // Find existing permissions to prevent duplicate errors
        const existingPublic = await strapi.query('plugin::users-permissions.permission').findMany({
          where: { role: publicRole.id, action: 'api::b2b-client.b2b-client.register' }
        });
        
        if (existingPublic.length === 0) {
          await strapi.query('plugin::users-permissions.permission').create({
            data: {
              action: 'api::b2b-client.b2b-client.register',
              role: publicRole.id,
            }
          });
          console.log('Granted Public permission for B2B Registration');
        }
      }

      if (authRole) {
        const authActions = [
          'api::quote-request.quote-request.create',
          'api::quote-request.quote-request.find',
          'api::quote-request.quote-request.findOne',
          'api::b2b-client.b2b-client.find',
          'api::b2b-client.b2b-client.findOne'
        ];

        for (const action of authActions) {
          const existing = await strapi.query('plugin::users-permissions.permission').findMany({
            where: { role: authRole.id, action }
          });
          if (existing.length === 0) {
            await strapi.query('plugin::users-permissions.permission').create({
              data: {
                action,
                role: authRole.id,
              }
            });
          }
        }
        console.log('Granted Authenticated permissions for B2B schemas');
      }

      // Seed ERP Data (Customers, Orders, Expenses) if empty
      const customersCount = await strapi.query('api::customer.customer').count();
      if (customersCount === 0) {
        console.log('Seeding dummy ERP data...');
        const customer1 = await strapi.entityService.create('api::customer.customer', {
          data: { name: 'Rahim Store', phone: '01711111111', email: 'rahim@test.com', address: 'Dhaka', clientType: 'Retail_B2C', segmentTag: 'Regular', lifetimeValue: 5000 }
        });
        const customer2 = await strapi.entityService.create('api::customer.customer', {
          data: { name: 'Karim Traders', phone: '01822222222', email: 'karim@test.com', address: 'Chittagong', clientType: 'Wholesale_B2B', segmentTag: 'VIP', lifetimeValue: 120000 }
        });

        await strapi.entityService.create('api::order.order', {
          data: { orderId: 'ORD-1001', customer: customer1.id, items: [{name: 'Vase', qty: 2}], grossRevenue: 5000, cogs: 2000, status: 'Delivered', orderDate: new Date() }
        });
        await strapi.entityService.create('api::order.order', {
          data: { orderId: 'ORD-1002', customer: customer2.id, items: [{name: 'Bulk Pots', qty: 50}], grossRevenue: 120000, cogs: 70000, status: 'Processing', orderDate: new Date() }
        });

        await strapi.entityService.create('api::expense.expense', {
          data: { title: 'Facebook Ads', amount: 3000, category: 'Marketing', date: new Date().toISOString().split('T')[0] }
        });
        await strapi.entityService.create('api::expense.expense', {
          data: { title: 'Office Rent', amount: 25000, category: 'Rent', date: new Date().toISOString().split('T')[0] }
        });
        console.log('ERP Data seeded successfully.');
      }

    } catch (e) {
      console.error('Error bootstrapping permissions or data', e);
    }
  },
};
