const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    // Get active user cart
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice imageUrl stock isActive',
    });

    if (!cart || cart.items.length === 0) {
      return next(new ApiError(400, 'Your shopping cart is empty.'));
    }

    const orderItems = [];
    let itemsPrice = 0;

    // Validate stock and build order items
    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        return next(new ApiError(400, `Product ${product ? product.name : 'Unknown'} is no longer available.`));
      }

      if (product.stock < item.quantity) {
        return next(new ApiError(400, `Insufficient stock for ${product.name}. Only ${product.stock} available.`));
      }

      const activePrice = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
      itemsPrice += activePrice * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        qty: item.quantity,
        price: activePrice,
        image: product.imageUrl,
      });
    }

    // Calculations (INR base)
    const taxPrice = Math.round(itemsPrice * 0.18); // 18% GST standard
    const shippingPrice = itemsPrice >= 1000 ? 0 : 60; // Free shipping above Rs 1000, else Rs 60
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    // Create database Order
    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      status: 'pending',
    });

    logger.info(`Order initialized in DB: Order ID ${order._id} for User: ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, totalOrders] = await Promise.all([
      Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Order.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalOrders / limitNum),
        totalOrders,
      },
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .lean();

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    // Authorization: User can only view their own order, Admin can view any
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError(403, 'Unauthorized access to this order.'));
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// --- ADMIN CONTROLLERS ---

const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (status) {
      query.status = status;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalOrders / limitNum),
        totalOrders,
      },
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, comment } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (order.status === 'delivered') {
      return next(new ApiError(400, 'Order is already delivered.'));
    }

    if (order.status === 'cancelled') {
      return next(new ApiError(400, 'Order is already cancelled.'));
    }

    order.status = status;
    if (comment) {
      order.statusHistory.push({ status, comment });
    }

    if (status === 'delivered') {
      order.deliveredAt = Date.now();
      
      // If payment method is COD, mark it paid upon delivery
      if (order.paymentMethod === 'cod') {
        order.isPaid = true;
        order.paidAt = Date.now();
      }
    }

    // If order is cancelled, return product stocks
    if (status === 'cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.qty },
        });
      }
    }

    // Decrease stocks when transitioning from pending to processing (order confirmed)
    if (status === 'processing' && order.statusHistory.length <= 2) {
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock = Math.max(0, product.stock - item.qty);
          await product.save();
        }
      }
    }

    await order.save();
    logger.info(`Admin updated Order ID: ${order._id} status to: ${status}`);

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminStats = async (req, res, next) => {
  try {
    // 1. Total revenue, total orders, average order value
    const salesStats = await Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
          totalPaidOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$totalPrice' },
        },
      },
    ]);

    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments({ isActive: true });

    // 2. Sales by Category
    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' },
        },
      },
    ]);

    // 3. Monthly Sales chart details (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Format monthly data for frontend Recharts
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedMonthlySales = monthlySales.map((item) => ({
      name: `${months[item._id.month - 1]} ${item._id.year}`,
      revenue: Math.round(item.revenue),
      orders: item.orders,
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue: salesStats[0]?.totalRevenue || 0,
        totalPaidOrders: salesStats[0]?.totalPaidOrders || 0,
        avgOrderValue: Math.round(salesStats[0]?.avgOrderValue || 0),
        totalOrders,
        totalUsers,
        totalProducts,
        categoryStats,
        monthlySales: formattedMonthlySales,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
  getAdminStats,
};
