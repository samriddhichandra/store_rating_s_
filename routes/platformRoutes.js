const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStoresForUser,
  submitOrModifyRating,
  getOwnerDashboard
} = require('../controllers/platformController');

// Normal User accessible resource lanes
router.get('/stores', protect, authorize('Normal'), getStoresForUser);
router.post('/ratings', protect, authorize('Normal'), submitOrModifyRating);

// Store Owner accessible metric dashboard lane
router.get('/owner/dashboard', protect, authorize('Owner'), getOwnerDashboard);

module.exports = router;
