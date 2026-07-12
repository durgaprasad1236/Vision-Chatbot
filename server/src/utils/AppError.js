class AppError extends Error {
  constructor(message, statusCode, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Invalid request', details = null) {
    return new AppError(message, 400, details);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(message, 404);
  }

  static tooMany(message = 'Too many requests. Please slow down.') {
    return new AppError(message, 429);
  }

  static internal(message = 'Something went wrong') {
    return new AppError(message, 500);
  }

  static serviceUnavailable(message = 'Service temporarily unavailable') {
    return new AppError(message, 503);
  }
}

module.exports = AppError;
