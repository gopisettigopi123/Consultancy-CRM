const express = require('express');
const router = express.Router();
const { registerUser, authUser, getUserProfile, logoutUser, forgotPassword, resetPassword, updateUserProfile } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { validateBody } = require('../middlewares/validationMiddleware');

router.post('/register', validateBody({
    allowed: ['name', 'email', 'password'],
    required: ['name', 'email', 'password'],
}), registerUser);
router.post('/login', validateBody({
    allowed: ['email', 'password'],
    required: ['email', 'password'],
}), authUser);
router.get('/logout', logoutUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, validateBody({
    allowed: ['name', 'phone'],
}), updateUserProfile);
router.post('/forgot-password', validateBody({
    allowed: ['email'],
    required: ['email'],
}), forgotPassword);
router.post('/reset-password', validateBody({
    allowed: ['email', 'otp', 'newPassword'],
    required: ['email', 'otp', 'newPassword'],
}), resetPassword);

module.exports = router;
