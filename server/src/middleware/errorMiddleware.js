const env = require('../config/environment');
const { errorResponse } = require('../utils/apiResponse');

function notFoundHandler(req, res) {
  return errorResponse(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Microsoft SQL Server error numbers
  if (err.number === 2627 || err.number === 2601) {
    statusCode = 409;
    message = 'A record with that unique value already exists.';
  } else if (err.number === 547) {
    statusCode = 400;
    message = 'Referenced related record does not exist or violates a constraint.';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'ESOCKET' || err.code === 'ELOGIN') {
    statusCode = 503;
    message = 'SQL Server connection unavailable. Please check SSMS / SQL Server settings in server/.env.';
  }

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    console.error('[HMS Error]', err);
  }

  return errorResponse(res, {
    statusCode,
    message,
    errors,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
