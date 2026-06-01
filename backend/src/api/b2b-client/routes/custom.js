'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/b2b/register',
      handler: 'b2b-client.register',
      config: {
        auth: false, // Make this endpoint public
      },
    },
  ],
};
