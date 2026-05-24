const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
  getAdminStats,
} = require('../controllers/orderController');
const { protect, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { orderSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);

// User-specific order routes
router.post('/', validate(orderSchema), createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);

// Admin-only order routes
router.get('/', authorizeAdmin, getOrders);
router.get('/stats/summary', authorizeAdmin, getAdminStats);
router.put('/:id/status', authorizeAdmin, updateOrderStatus);

module.exports = router;
