const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

let razorpay = null;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  logger.info('Razorpay client initialized.');
} else {
  logger.warn('Razorpay credentials missing. Payments will work in simulated mode.');
}

const createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (order.isPaid) {
      return next(new ApiError(400, 'Order has already been paid.'));
    }

    // Fallback Mock Mode if credentials are not configured (useful for sandbox tests)
    if (!razorpay) {
      const mockOrderId = `mock_rzp_${Date.now()}`;
      order.paymentResult = {
        razorpay_order_id: mockOrderId,
        status: 'created',
      };
      await order.save();

      return res.status(200).json({
        success: true,
        isMock: true,
        key_id: 'mock_key',
        amount: order.totalPrice * 100,
        currency: 'INR',
        razorpay_order_id: mockOrderId,
        orderId: order._id,
      });
    }

    // Standard Razorpay Order Creation
    const options = {
      amount: Math.round(order.totalPrice * 100), // Paise
      currency: 'INR',
      receipt: order._id.toString(),
    };

    const rzpOrder = await razorpay.orders.create(options);

    order.paymentResult = {
      razorpay_order_id: rzpOrder.id,
      status: 'created',
    };
    await order.save();

    res.status(200).json({
      success: true,
      key_id: process.env.RAZORPAY_KEY_ID,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      razorpay_order_id: rzpOrder.id,
      orderId: order._id,
    });
  } catch (error) {
    logger.error(`Razorpay Create Order Error: ${error.message}`);
    next(new ApiError(500, 'Failed to create payment order.'));
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new ApiError(404, 'Order matching this payment not found.'));
    }

    // Mock confirmation for testing if Razorpay client wasn't loaded
    if (!razorpay && razorpay_order_id.startsWith('mock_rzp_')) {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.status = 'processing';
      order.paymentResult = {
        razorpay_order_id,
        razorpay_payment_id: `mock_pay_${Date.now()}`,
        status: 'captured',
      };

      // Decrease stocks
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock = Math.max(0, product.stock - item.qty);
          await product.save();
        }
      }

      await order.save();

      // Clear User Cart
      const cart = await Cart.findOne({ user: order.user });
      if (cart) {
        cart.items = [];
        await cart.save();
      }

      return res.status(200).json({
        success: true,
        message: 'Payment verified and order finalized (Mock Mode).',
        order,
      });
    }

    // standard SHA256 Signature verification
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      order.paymentResult = {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        status: 'failed',
      };
      await order.save();
      return next(new ApiError(400, 'Cryptographic payment signature mismatch. Potential fraud blocked.'));
    }

    // Payment Successful, finalize order status
    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'processing';
    order.paymentResult = {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      status: 'captured',
    };

    // Update product stock counts
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
        await product.save();
      }
    }

    await order.save();

    // Clear User Cart
    const cart = await Cart.findOne({ user: order.user });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    logger.info(`Razorpay Payment Successful for Order ID: ${order._id}`);

    res.status(200).json({
      success: true,
      message: 'Payment verified and order processed successfully.',
      order,
    });
  } catch (error) {
    logger.error(`Razorpay Signature Verification Error: ${error.message}`);
    next(new ApiError(500, 'Payment verification failed.'));
  }
};

const getRazorpayKey = async (req, res, next) => {
  res.status(200).json({
    success: true,
    key_id: process.env.RAZORPAY_KEY_ID || 'mock_key',
  });
};

const razorpayWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    if (!signature) {
      return next(new ApiError(400, 'Webhook signature missing.'));
    }

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const bodyStr = JSON.stringify(req.body);

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(bodyStr)
      .digest('hex');

    if (expectedSignature !== signature) {
      logger.warn('Unauthorized Razorpay Webhook Call attempted. Blocked.');
      return next(new ApiError(400, 'Invalid webhook signature.'));
    }

    const event = req.body.event;
    logger.info(`Razorpay Webhook Event Received: ${event}`);

    // If payment.captured event fires, perform idempotent order updates as safety net
    if (event === 'payment.captured') {
      const payload = req.body.payload.payment.entity;
      const orderId = payload.notes?.orderId || payload.description;

      const order = await Order.findOne({
        $or: [{ _id: orderId }, { 'paymentResult.razorpay_order_id': payload.order_id }],
      });

      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.status = 'processing';
        order.paymentResult = {
          razorpay_order_id: payload.order_id,
          razorpay_payment_id: payload.id,
          status: 'captured',
        };

        // Update product stock counts
        for (const item of order.orderItems) {
          const product = await Product.findById(item.product);
          if (product) {
            product.stock = Math.max(0, product.stock - item.qty);
            await product.save();
          }
        }

        await order.save();

        const cart = await Cart.findOne({ user: order.user });
        if (cart) {
          cart.items = [];
          await cart.save();
        }

        logger.info(`Webhook successfully backfilled order: ${order._id}`);
      }
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    logger.error(`Webhook processing error: ${error.message}`);
    next(new ApiError(500, 'Webhook capture failed.'));
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getRazorpayKey,
  razorpayWebhook,
};
