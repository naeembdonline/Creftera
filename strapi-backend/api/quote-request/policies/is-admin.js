'use strict';

/**
 * Strapi v4 Policy: Is Admin
 *
 * Security policy to restrict access to administrators only
 * Used for sensitive operations like status updates and deletions
 */

module.exports = async (policyContext, config, { strapi }) => {
  const { user } = policyContext.state;

  // Check if user is authenticated
  if (!user) {
    return false;
  }

  // Check if user has admin role
  const isAdmin = user.role?.type === 'admin' || user.role?.name === 'Admin';

  if (!isAdmin) {
    // Log unauthorized access attempt
    strapi.log.warn('[Policy: isAdmin] Unauthorized access attempt:', {
      userId: user.id,
      email: user.email,
      role: user.role,
      action: policyContext.action,
    });

    return false;
  }

  // User is authenticated and has admin role
  return true;
};
