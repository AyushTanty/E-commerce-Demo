const crypto = require('crypto');
const User = require('../models/User');
const Cart = require('../models/Cart');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');
const logger = require('../utils/logger');

// Helpers to hash refresh tokens for secure storage
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const sendTokenResponse = async (user, statusCode, req, res) => {
  const accessToken = generateAccessToken(user._id);
  const rawRefreshToken = generateRefreshToken(user._id);
  const hashedToken = hashToken(rawRefreshToken);

  // Set expiration for refresh token (matching 7d default)
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  // Save refresh token to database
  await RefreshToken.create({
    token: hashedToken,
    user: user._id,
    expiresAt,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });

  // Set HTTP-only secure cookie for tokens
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 }); // 15 mins
  res.cookie('refreshToken', rawRefreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 }); // 7 days

  // Remove password field
  const userResponse = user.toObject();
  delete userResponse.password;

  res.status(statusCode).json({
    success: true,
    accessToken,
    refreshToken: rawRefreshToken,
    user: userResponse,
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError(400, 'A user with this email address already exists.'));
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
    });

    // Create empty Cart for the user
    await Cart.create({ user: user._id, items: [] });

    logger.info(`New user registered: ${email}`);
    await sendTokenResponse(user, 201, req, res);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    // Check if account is locked
    if (user.isLocked()) {
      return next(new ApiError(403, `Account temporarily locked. Please try again after ${user.lockUntil.toLocaleTimeString()}.`));
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Track failed attempts
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 15 * 60 * 1000; // Lock for 15 minutes
        logger.warn(`User account locked due to excessive failed logins: ${email}`);
      }
      await user.save();
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    logger.info(`User logged in: ${email}`);
    await sendTokenResponse(user, 200, req, res);
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    let token = req.cookies.refreshToken || req.body.refreshToken;

    if (!token) {
      return next(new ApiError(400, 'Refresh token is required.'));
    }

    const hashedToken = hashToken(token);
    const storedToken = await RefreshToken.findOne({ token: hashedToken });

    if (!storedToken || !storedToken.isActive()) {
      // Replay attack prevention: if token was already revoked, clear all tokens for that user
      if (storedToken && storedToken.isRevoked) {
        await RefreshToken.deleteMany({ user: storedToken.user });
        logger.warn(`Potential Refresh Token Replay Attack detected for user: ${storedToken.user}. All tokens revoked.`);
      }
      return next(new ApiError(401, 'Invalid or expired refresh token.'));
    }

    // Get user
    const user = await User.findById(storedToken.user);
    if (!user || !user.isActive) {
      return next(new ApiError(401, 'User account is inactive or no longer exists.'));
    }

    // Rotate token: invalidate old, issue a new one
    storedToken.isRevoked = true;
    storedToken.replacedByToken = token;
    await storedToken.save();

    logger.info(`Rotated refresh token for user ID: ${user._id}`);
    await sendTokenResponse(user, 200, req, res);
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;

    if (token) {
      const hashedToken = hashToken(token);
      const storedToken = await RefreshToken.findOne({ token: hashedToken });
      if (storedToken) {
        storedToken.isRevoked = true;
        await storedToken.save();
      }
    }

    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name, phone, avatar } },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return next(new ApiError(400, 'Current password entered is incorrect.'));
    }

    user.password = newPassword;
    await user.save();

    // Revoke old refresh sessions after password change for security
    await RefreshToken.deleteMany({ user: user._id });

    logger.info(`User password updated: ${user.email}. Revoked other sessions.`);
    await sendTokenResponse(user, 200, req, res);
  } catch (error) {
    next(error);
  }
};

const addAddress = async (req, res, next) => {
  try {
    const { street, city, state, postalCode, country } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    user.addresses.push({ street, city, state, postalCode, country });
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Address added successfully.',
      addresses: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMe,
  updatePassword,
  addAddress,
};
