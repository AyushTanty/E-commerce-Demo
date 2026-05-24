const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  // Handle default errors
  if (!(err instanceof ApiError)) {
    statusCode = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
    message = err.message || 'Internal Server Error';
  }

  res.locals.errorMessage = err.message;

  const response = {
    success: false,
    status: statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  if (process.env.NODE_ENV === 'development') {
    logger.error(err);
  } else {
    // Log unexpected 500 errors in production
    if (statusCode === 500) {
      logger.error(`500 Error: ${err.message} - Path: ${req.originalUrl}`);
    }
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
