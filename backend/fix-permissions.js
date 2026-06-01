const strapi = require('@strapi/strapi');

strapi({ serveAdminPanel: false }).start().then(async (app) => {
  try {
    const publicRole = await app.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' },
      populate: ['permissions']
    });

    if (publicRole) {
      const actions = [
        'api::product.product.find',
        'api::product.product.findOne',
        'api::order.order.create'
      ];
      
      for (const action of actions) {
        const exists = await app.query('plugin::users-permissions.permission').findOne({
          where: { action, role: publicRole.id }
        });
        if (!exists) {
          await app.query('plugin::users-permissions.permission').create({
            data: { action, role: publicRole.id }
          });
          console.log('Granted', action);
        }
      }
    }
    console.log('Permissions updated successfully.');
    process.exit(0);
  } catch (err) {
    console.error("Error setting permissions:", err);
    process.exit(1);
  }
});
