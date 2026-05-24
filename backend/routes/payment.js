const express = require('express');
const {
  createRazorpayOrder,
  verifyPayment,
  getRazorpayKey,
  razorpayWebhook,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/key', protect, getRazorpayKey);
router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyPayment);

// Webhook endpoint (must not have auth middleware, called by Razorpay)
router.post('/webhook', razorpayWebhook);

module.exports = router;
