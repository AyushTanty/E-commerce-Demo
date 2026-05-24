const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.empty': 'Name cannot be empty',
    'string.min': 'Name should be at least 2 characters long',
    'string.max': 'Name should not exceed 50 characters',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address',
    'string.empty': 'Email is required',
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.empty': 'Password is required',
  }),
  phone: Joi.string().pattern(/^[0-9]{10}$/).optional().messages({
    'string.pattern.base': 'Phone number must be a valid 10-digit number',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address',
    'string.empty': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
  }),
});

const productSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  price: Joi.number().positive().required(),
  discountPrice: Joi.number().min(0).less(Joi.ref('price')).optional(),
  category: Joi.string().trim().required(),
  brand: Joi.string().trim().required(),
  stock: Joi.number().integer().min(0).required(),
  imageUrl: Joi.string().uri().optional(),
  isFeatured: Joi.boolean().default(false),
  isActive: Joi.boolean().default(true),
});

const reviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(500).required(),
});

const orderSchema = Joi.object({
  shippingAddress: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().default('India'),
  }).required(),
  paymentMethod: Joi.string().valid('razorpay', 'cod').default('razorpay'),
});

const cartItemSchema = Joi.object({
  productId: Joi.string().hex().length(24).required().messages({
    'string.length': 'Invalid product ID format',
  }),
  quantity: Joi.number().integer().min(1).required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  productSchema,
  reviewSchema,
  orderSchema,
  cartItemSchema,
};
