const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const protect = async (req, res, next) => {
  try {
    let token;

    // Check authorization header or cookie
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new ApiError(401, 'Authentication token required. Please log in.'));
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new ApiError(401, 'Access token expired. Please refresh.'));
      }
      return next(new ApiError(401, 'Invalid authentication token. Please log in again.'));
    }

    // Get user from database
    const user = await User.findById(decoded.id).select('+password');
    if (!user) {
      return next(new ApiError(401, 'The user belonging to this token no longer exists.'));
    }

    if (!user.isActive) {
      return next(new ApiError(403, 'Your account has been deactivated. Please contact support.'));
    }

    // Set user on request object
    req.user = user;
    next();
  } catch (error) {
    logger.error(`Protect Middleware Error: ${error.message}`);
    next(new ApiError(500, 'Authentication check failed.'));
  }
};

const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    next(new ApiError(403, 'Access denied. Administrator privileges required.'));
  }
};

module.exports = {
  protect,
  authorizeAdmin,
};
