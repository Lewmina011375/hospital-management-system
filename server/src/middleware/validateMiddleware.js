const { ApiError } = require('../utils/apiResponse');

function validateMiddleware(validatorFn) {
  return (req, res, next) => {
    const errors = validatorFn(req.body || {}, req);
    if (Array.isArray(errors) && errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }
    return next();
  };
}

module.exports = validateMiddleware;
