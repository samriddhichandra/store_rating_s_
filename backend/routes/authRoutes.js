const express = require('express');
const router = express.Router();

// Destructure controllers safely from source file path
const { registerUser, loginUser, changePassword } = require('../controllers/authController');

// Destructure authorization middleware check
const { protect } = require('../middleware/auth');

// Endpoint subpaths relative to their main server mounting point (/api/auth)
router.post('/signup', registerUser); // Generates complete path: /api/auth/signup
router.post('/login', loginUser);   // Generates complete path: /api/auth/login
router.put('/change-password', protect, changePassword);

module.exports = router;
