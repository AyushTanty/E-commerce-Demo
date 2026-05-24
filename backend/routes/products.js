const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} = require('../controllers/productController');
const { protect, authorizeAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { productSchema, reviewSchema } = require('../utils/validators');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

// Protected user routes
router.post('/:id/reviews', protect, validate(reviewSchema), createProductReview);

// Admin-only routes
router.post('/', protect, authorizeAdmin, upload.single('image'), validate(productSchema), createProduct);
router.put('/:id', protect, authorizeAdmin, upload.single('image'), updateProduct);
router.delete('/:id', protect, authorizeAdmin, deleteProduct);

module.exports = router;
