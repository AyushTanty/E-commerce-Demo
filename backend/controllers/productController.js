const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const redisClient = require('../config/redis');
const logger = require('../utils/logger');

// Cache helpers
const CACHE_PREFIX = 'products:';
const LIST_CACHE_KEY = 'products:all';

const clearProductCache = async () => {
  if (redisClient) {
    try {
      const keys = await redisClient.keys(`${CACHE_PREFIX}*`);
      if (keys.length > 0) {
        await redisClient.del(keys);
        logger.info('Product redis cache flushed.');
      }
    } catch (err) {
      logger.error(`Error clearing redis cache: ${err.message}`);
    }
  }
};

const getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, search, category, brand, minPrice, maxPrice, sort } = req.query;

    // Build Cache Key from filters
    const cacheKey = `${CACHE_PREFIX}list:${JSON.stringify(req.query)}`;

    // Read Cache
    if (redisClient) {
      try {
        const cachedData = await redisClient.get(cacheKey);
        if (cachedData) {
          logger.debug('Product catalog cache hit');
          return res.status(200).json(JSON.parse(cachedData));
        }
      } catch (err) {
        logger.error(`Redis cache read error: ${err.message}`);
      }
    }

    // Build query filter
    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (category) {
      query.category = category;
    }

    if (brand) {
      query.brand = brand;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort) {
      if (sort === 'priceAsc') sortOptions = { price: 1 };
      else if (sort === 'priceDesc') sortOptions = { price: -1 };
      else if (sort === 'rating') sortOptions = { averageRating: -1 };
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute queries in parallel for efficiency
    const [products, totalProducts] = await Promise.all([
      Product.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNum);

    const response = {
      success: true,
      count: products.length,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalProducts,
        limit: limitNum,
      },
      products,
    };

    // Save to Cache
    if (redisClient) {
      try {
        await redisClient.set(cacheKey, JSON.stringify(response), 'EX', 300); // 5 minutes TTL
      } catch (err) {
        logger.error(`Redis cache write error: ${err.message}`);
      }
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cacheKey = `${CACHE_PREFIX}single:${id}`;

    // Read Cache
    if (redisClient) {
      try {
        const cachedProduct = await redisClient.get(cacheKey);
        if (cachedProduct) {
          logger.debug('Product detail cache hit');
          return res.status(200).json({ success: true, product: JSON.parse(cachedProduct) });
        }
      } catch (err) {
        logger.error(`Redis cache read error: ${err.message}`);
      }
    }

    const product = await Product.findById(id).lean();
    if (!product || !product.isActive) {
      return next(new ApiError(404, 'Product not found.'));
    }

    // Cache Single Product (TTL 10 min)
    if (redisClient) {
      try {
        await redisClient.set(cacheKey, JSON.stringify(product), 'EX', 600);
      } catch (err) {
        logger.error(`Redis cache write error: ${err.message}`);
      }
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, discountPrice, category, brand, stock, isFeatured } = req.body;

    let imageUrl = '';
    // Multer populates req.file when uploading
    if (req.file) {
      imageUrl = req.file.path; // Cloudinary populated URL or Local path
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    } else {
      return next(new ApiError(400, 'Product image file is required.'));
    }

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice,
      category,
      brand,
      stock,
      imageUrl,
      isFeatured,
      createdBy: req.user._id,
    });

    // Clear caches
    await clearProductCache();

    logger.info(`Product created: ${product.name} by Admin: ${req.user.email}`);
    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (req.file) {
      updateData.imageUrl = req.file.path;
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    // Clear caches
    await clearProductCache();

    logger.info(`Product updated: ${product.name} by Admin ID: ${req.user._id}`);
    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Soft delete product by setting isActive to false
    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    // Clear caches
    await clearProductCache();

    logger.info(`Product deleted (soft): ${product.name} by Admin ID: ${req.user._id}`);
    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    // Check if user already reviewed the product
    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return next(new ApiError(400, 'Product already reviewed by this user.'));
    }

    const review = {
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;

    // Calculate Average Rating
    product.averageRating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

    await product.save();

    // Clear cache
    await clearProductCache();

    res.status(201).json({
      success: true,
      message: 'Review added successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};
