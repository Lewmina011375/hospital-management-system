const { ApiError } = require('../utils/apiResponse');

function roleMiddleware(...allowedRoles) {
  const normalized = allowedRoles.map((r) => r.toLowerCase());

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!normalized.includes(req.user.role.toLowerCase())) {
      return next(
        new ApiError(403, `Access denied. Required role: ${allowedRoles.join(', ')}`)
      );
    }

    return next();
  };
}

module.exports = roleMiddleware;
