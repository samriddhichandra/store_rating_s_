const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  adminCreateUser,
  adminCreateStore,
  getFilteredUsers,
  getFilteredStores,
  getUserDetailById
} = require('../controllers/adminController');

// All administrative actions route entries require full validation and active Admin status checks
router.use(protect, authorize('Admin'));

router.get('/dashboard-stats', getDashboardStats);
router.post('/users', adminCreateUser);
router.get('/users', getFilteredUsers);
router.get('/users/:id', getUserDetailById);
router.post('/stores', adminCreateStore);
router.get('/stores', getFilteredStores);

module.exports = router;
