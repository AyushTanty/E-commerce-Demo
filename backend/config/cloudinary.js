const cloudinary = require('cloudinary').v2;
const logger = require('../utils/logger');

if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  logger.info('Cloudinary SDK configured successfully.');
} else {
  logger.warn('Cloudinary config environment variables are missing. Product images will fall back to static image URLs.');
}

module.exports = cloudinary;
