const strapi = require('@strapi/strapi');

async function run() {
  const app = await strapi().load();
  
  const publicRole = await app.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' }
  });

  if (publicRole) {
    // Check if permission already exists
    const existingPerms = await app.db.query('plugin::users-permissions.permission').findMany({
      where: { role: publicRole.id, action: { $in: ['api::article.article.find', 'api::article.article.findOne'] } }
    });

    const hasFind = existingPerms.find(p => p.action === 'api::article.article.find');
    const hasFindOne = existingPerms.find(p => p.action === 'api::article.article.findOne');

    if (!hasFind) {
      await app.db.query('plugin::users-permissions.permission').create({
        data: { action: 'api::article.article.find', role: publicRole.id }
      });
    }
    if (!hasFindOne) {
      await app.db.query('plugin::users-permissions.permission').create({
        data: { action: 'api::article.article.findOne', role: publicRole.id }
      });
    }
    console.log("Permissions granted!");
  }
  process.exit(0);
}

run().catch(console.error);
