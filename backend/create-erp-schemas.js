const fs = require('fs');
const path = require('path');

const collections = [
  {
    name: 'customer',
    schema: {
      kind: 'collectionType',
      collectionName: 'customers',
      info: { singularName: 'customer', pluralName: 'customers', displayName: 'Customer', description: 'CRM Customer Profiles' },
      options: { draftAndPublish: false },
      pluginOptions: {},
      attributes: {
        name: { type: 'string', required: true },
        phone: { type: 'string', required: true, unique: true },
        email: { type: 'email' },
        address: { type: 'text' },
        clientType: { type: 'enumeration', enum: ['Retail_B2C', 'Wholesale_B2B'], default: 'Retail_B2C' },
        accountManager: { type: 'relation', relation: 'manyToOne', target: 'admin::user', inversedBy: 'managedClients' },
        segmentTag: { type: 'enumeration', enum: ['New', 'Regular', 'VIP', 'At-Risk'], default: 'New' },
        lifetimeValue: { type: 'decimal', default: 0 },
        orders: { type: 'relation', relation: 'oneToMany', target: 'api::order.order', mappedBy: 'customer' }
      }
    }
  },
  {
    name: 'order',
    schema: {
      kind: 'collectionType',
      collectionName: 'orders',
      info: { singularName: 'order', pluralName: 'orders', displayName: 'Order', description: 'Sales Orders' },
      options: { draftAndPublish: false },
      pluginOptions: {},
      attributes: {
        orderId: { type: 'uid', required: true },
        customer: { type: 'relation', relation: 'manyToOne', target: 'api::customer.customer', inversedBy: 'orders' },
        items: { type: 'json', required: true },
        grossRevenue: { type: 'decimal', required: true, default: 0 },
        cogs: { type: 'decimal', required: true, default: 0 },
        shippingCost: { type: 'decimal', default: 0 },
        status: { type: 'enumeration', enum: ['Lead_Generated', 'Quote_Sent', 'Order_Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Order_Confirmed' },
        orderDate: { type: 'datetime' }
      }
    }
  },
  {
    name: 'expense',
    schema: {
      kind: 'collectionType',
      collectionName: 'expenses',
      info: { singularName: 'expense', pluralName: 'expenses', displayName: 'Expense', description: 'Business Overhead Costs' },
      options: { draftAndPublish: false },
      pluginOptions: {},
      attributes: {
        title: { type: 'string', required: true },
        amount: { type: 'decimal', required: true },
        category: { type: 'enumeration', enum: ['Rent', 'Salary', 'Marketing', 'Utilities', 'Packaging', 'Software', 'Other'], default: 'Other' },
        date: { type: 'date', required: true },
        notes: { type: 'text' }
      }
    }
  }
];

const apiDir = path.join(__dirname, 'src', 'api');

collections.forEach(col => {
  const dirPath = path.join(apiDir, col.name);
  const contentTypesDir = path.join(dirPath, 'content-types', col.name);
  const controllersDir = path.join(dirPath, 'controllers');
  const routesDir = path.join(dirPath, 'routes');
  const servicesDir = path.join(dirPath, 'services');

  // Create directories
  fs.mkdirSync(contentTypesDir, { recursive: true });
  fs.mkdirSync(controllersDir, { recursive: true });
  fs.mkdirSync(routesDir, { recursive: true });
  fs.mkdirSync(servicesDir, { recursive: true });

  // Write Schema
  fs.writeFileSync(path.join(contentTypesDir, 'schema.json'), JSON.stringify(col.schema, null, 2));

  // Write Controller
  fs.writeFileSync(path.join(controllersDir, `${col.name}.js`), `'use strict';
const { createCoreController } = require('@strapi/strapi').factories;
module.exports = createCoreController('api::${col.name}.${col.name}');`);

  // Write Route
  fs.writeFileSync(path.join(routesDir, `${col.name}.js`), `'use strict';
const { createCoreRouter } = require('@strapi/strapi').factories;
module.exports = createCoreRouter('api::${col.name}.${col.name}');`);

  // Write Service
  fs.writeFileSync(path.join(servicesDir, `${col.name}.js`), `'use strict';
const { createCoreService } = require('@strapi/strapi').factories;
module.exports = createCoreService('api::${col.name}.${col.name}');`);
  
  console.log(`Created ${col.name} API files.`);
});

console.log('Done!');
