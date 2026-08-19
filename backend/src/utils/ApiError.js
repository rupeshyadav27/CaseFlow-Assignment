/**
 * Custom API Error Class
 * Used for throwing consistent API errors
 */

class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isCustom = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
