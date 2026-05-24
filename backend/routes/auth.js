const express = require('express');
const {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMe,
  updatePassword,
  addAddress,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../utils/validators');

const router = express.Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Protected routes
router.use(protect);
router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/me/password', updatePassword);
router.put('/me/address', addAddress);

module.exports = router;
