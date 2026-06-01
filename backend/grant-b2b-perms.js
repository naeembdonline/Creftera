const strapi = require('@strapi/strapi');

strapi({ serveAdminPanel: false }).start().then(async (app) => {
  try {
    const publicRole = await app.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' }
    });
    if (publicRole) {
      const publicActions = [
        'api::b2b-client.b2b-client.register'
      ];
      for (const action of publicActions) {
        const exists = await app.query('plugin::users-permissions.permission').findOne({
          where: { action, role: publicRole.id }
        });
        if (!exists) {
          await app.query('plugin::users-permissions.permission').create({
            data: { action, role: publicRole.id }
          });
          console.log('Granted Public:', action);
        }
      }
    }

    const authRole = await app.query('plugin::users-permissions.role').findOne({
      where: { type: 'authenticated' }
    });
    if (authRole) {
      const authActions = [
        'api::quote-request.quote-request.create',
        'api::quote-request.quote-request.find',
        'api::quote-request.quote-request.findOne',
        'api::b2b-client.b2b-client.find',
        'api::b2b-client.b2b-client.findOne'
      ];
      for (const action of authActions) {
        const exists = await app.query('plugin::users-permissions.permission').findOne({
          where: { action, role: authRole.id }
        });
        if (!exists) {
          await app.query('plugin::users-permissions.permission').create({
            data: { action, role: authRole.id }
          });
          console.log('Granted Authenticated:', action);
        }
      }
    }
    console.log('B2B permissions updated successfully.');
    process.exit(0);
  } catch (err) {
    console.error("Error setting B2B permissions:", err);
    process.exit(1);
  }
});
