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

  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with that unique value already exists.';
  } else if (
    err.code === 'MONGO_UNAVAILABLE' ||
    err.name === 'MongoServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoParseError'
  ) {
    statusCode = 503;
    message =
      err.code === 'MONGO_UNAVAILABLE'
        ? err.message
        : 'MongoDB connection unavailable. Please check MONGODB_URI in server/.env or Vercel settings.';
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
