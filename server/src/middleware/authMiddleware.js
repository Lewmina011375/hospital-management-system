const { ApiError } = require('../utils/apiResponse');
const { verifyToken } = require('../utils/generateToken');
const userModel = require('../models/userModel');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiError(401, 'Authentication token missing.');
    }

    const decoded = verifyToken(token);
    const user = await userModel.findById(decoded.id);

    if (!user || !user.is_active) {
      throw new ApiError(401, 'User account is inactive or no longer exists.');
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role_name,
      role_id: user.role_id,
      department_id: user.department_id,
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired. Please log in again.'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid authentication token.'));
    }
    return next(err);
  }
}

module.exports = authMiddleware;
