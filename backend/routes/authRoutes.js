const express = require('express');
const router = express.Router();

// Destructure controllers safely
const { registerUser, loginUser, changePassword } = require('../controllers/authController');

// Destructure auth middleware safely
const { protect } = require('../middleware/auth');

// Standard Health-Check Endpoint for routes verification
router.get('/test', (req, res) => res.json({ message: "Auth routes file loaded perfectly!" }));

// Core Challenge Routing Setup
router.post('/signup', registerUser);
router.post('/login', loginUser);
router.put('/change-password', protect, changePassword);

module.exports = router;
