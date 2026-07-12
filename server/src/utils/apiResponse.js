/**
 * Unified API response helpers.
 * Every endpoint returns the same envelope shape.
 */

function success(res, message, data = null, statusCode = 200) {
  const payload = { success: true, message };

  if (data !== null) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
}

function error(res, message, errorDetail = null, statusCode = 500) {
  const payload = { success: false, message };

  if (errorDetail) {
    payload.error = errorDetail;
  }

  return res.status(statusCode).json(payload);
}

function created(res, message, data = null) {
  return success(res, message, data, 201);
}

module.exports = { success, error, created };
