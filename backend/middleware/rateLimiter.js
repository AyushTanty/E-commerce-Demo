const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const redisClient = require('../config/redis');
const ApiError = require('../utils/ApiError');

const createLimiter = (windowMs, max, message) => {
  const options = {
    windowMs,
    max,
    standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req, res, next) => {
      next(new ApiError(429, message || 'Too many requests, please try again later.'));
    },
  };

  // If Redis client is running, use it for production clustering
  if (redisClient) {
    options.store = new RedisStore({
      // @ts-ignore
      sendCommand: (...args) => redisClient.call(...args),
    });
  }

  return rateLimit(options);
};

const apiLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  100, // Limit each IP to 100 requests per window
  'Too many API requests from this IP, please try again in 15 minutes.'
);

const authLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  15, // Limit each IP to 15 login/register attempts per window
  'Too many authentication attempts from this IP, please try again in 15 minutes.'
);

module.exports = {
  apiLimiter,
  authLimiter,
};
