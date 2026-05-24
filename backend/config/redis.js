const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient = null;

if (process.env.REDIS_URL) {
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('connect', () => {
      logger.info('Connected to Redis server successfully.');
    });

    redisClient.on('error', (err) => {
      logger.error(`Redis error: ${err.message}`);
    });
  } catch (error) {
    logger.error(`Failed to initialize Redis client: ${error.message}`);
  }
} else {
  logger.warn('REDIS_URL environment variable is missing. Redis capabilities (rate limiting, caching) will be simulated or limited.');
}

module.exports = redisClient;
