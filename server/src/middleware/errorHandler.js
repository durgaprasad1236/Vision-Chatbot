const AppError = require('../utils/AppError');
const config = require('../config/env');

/**
 * Global error handling middleware.
 * Catches all errors thrown in route handlers and returns consistent JSON.
 */
function errorHandler(err, req, res, _next) {
  // Default to 500 if no status code is set
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  // Log the full error in development, or just the message in production
  if (config.isDev) {
    console.error(`\n[ERROR] ${req.method} ${req.originalUrl}`);
    console.error(err.stack || err.message);
  } else if (!isOperational) {
    // Unexpected errors always get logged, even in production
    console.error('[UNEXPECTED ERROR]', err.message);
  }

  // Operational errors get their real message sent to the client.
  // Unexpected errors get a generic message to avoid leaking internals.
  const message = isOperational
    ? err.message
    : 'An unexpected error occurred. Please try again later.';

  const response = {
    success: false,
    message,
  };

  // Include error details in development for easier debugging
  if (config.isDev && err.details) {
    response.error = err.details;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorHandler;
