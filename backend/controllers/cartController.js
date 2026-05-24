const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice imageUrl stock brand category',
    });

    if (!cart) {
      // Create lazy cart if one doesn't exist
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);

    // Verify Product exists
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return next(new ApiError(404, 'Product not found or inactive.'));
    }

    if (product.stock < qty) {
      return next(new ApiError(400, `Insufficient stock. Only ${product.stock} left.`));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Check if item already exists in cart
    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);

    if (itemIndex > -1) {
      // Product exists, update quantity
      const newQty = cart.items[itemIndex].quantity + qty;
      if (product.stock < newQty) {
        return next(new ApiError(400, `Cannot add more. Insufficient stock (Limit: ${product.stock}).`));
      }
      cart.items[itemIndex].quantity = newQty;
    } else {
      // Add new product item
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    
    // Populate cart items to return full context to front-end
    await cart.populate({
      path: 'items.product',
      select: 'name price discountPrice imageUrl stock brand category',
    });

    res.status(200).json({
      success: true,
      message: 'Product added to cart successfully.',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    const product = await Product.findById(productId);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    if (product.stock < qty) {
      return next(new ApiError(400, `Insufficient stock. Only ${product.stock} items left.`));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return next(new ApiError(404, 'Shopping cart not found.'));
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex === -1) {
      return next(new ApiError(404, 'Product not found in cart.'));
    }

    cart.items[itemIndex].quantity = qty;
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name price discountPrice imageUrl stock brand category',
    });

    res.status(200).json({
      success: true,
      message: 'Cart updated successfully.',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return next(new ApiError(404, 'Shopping cart not found.'));
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name price discountPrice imageUrl stock brand category',
    });

    res.status(200).json({
      success: true,
      message: 'Product removed from cart.',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully.',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
