module.exports = ({ env }) => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET', 'testAdminJwtSecret1234567890'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT', 'testApiTokenSalt1234567890'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT', 'testTransferTokenSalt1234567890'),
    },
  },
});
