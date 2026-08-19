import ApiError from '../utils/ApiError.js';

/**
 * Role-Based Authorization Middleware
 * Checks if user has required role
 * @param {...string} allowedRoles - Roles allowed to access this endpoint
 */

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(401, 'User not authenticated');
      }

      if (!allowedRoles.includes(req.user.role)) {
        throw new ApiError(
          403,
          `Only ${allowedRoles.join(' or ')} can access this resource`
        );
      }

      next();
    } catch (error) {
      if (error instanceof ApiError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }
      return res.status(500).json({
        success: false,
        message: 'Authorization error',
      });
    }
  };
};

export default roleMiddleware;
