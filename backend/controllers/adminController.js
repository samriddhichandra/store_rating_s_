const { User, Store, Rating, sequelize } = require('../models');
const { Op } = require('sequelize');

// Custom Password Validator mapping your strict criteria
const validatePasswordStructure = (password) => {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 16) return false;
  return /[A-Z]/.test(password) && /[!@#$%^&*(),.?":{}|<>]/.test(password);
};

const userSortFields = new Set(['name', 'email', 'address', 'role', 'createdAt']);
const storeSortFields = new Set(['name', 'email', 'address', 'createdAt', 'rating']);
const normalizedOrder = (value) => String(value).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

// @desc    Get Admin Dashboard Stats Metrics
// @route   GET /api/admin/dashboard-stats
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    return res.status(200).json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    return res.status(500).json({ message: "Error compiling dashboard statistics." });
  }
};

// @desc    Admin create any User Role (Admin, Normal, Owner)
// @route   POST /api/admin/users
const adminCreateUser = async (req, res) => {
  try {
    const { name, password, address, role } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!['Admin', 'Normal', 'Owner'].includes(role)) {
      return res.status(400).json({ message: 'Role must be Admin, Normal, or Owner.' });
    }

    if (!validatePasswordStructure(password)) {
      return res.status(400).json({ 
        message: "Password must be 8-16 characters with an uppercase letter and a special character." 
      });
    }

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: "This email address is already registered." });
    }

    const newUser = await User.create({ name: name?.trim(), email, password, address, role });
    return res.status(201).json({ message: "User provisioned successfully!", userId: newUser.id });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// @desc    Admin create new Store
// @route   POST /api/admin/stores
const adminCreateStore = async (req, res) => {
  try {
    const { name, address, ownerId } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    // Check if the assigned ownerId actually exists and has an 'Owner' role
    const owner = await User.findByPk(ownerId);
    if (!owner || owner.role !== 'Owner') {
      return res.status(400).json({ message: "Assigned ownerId must belong to a registered Store Owner user." });
    }

    const newStore = await Store.create({ name: name?.trim(), email, address, ownerId });
    return res.status(201).json({ message: "Store registered successfully!", storeId: newStore.id });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// @desc    Get and Filter User Listings (Admin and Normal Users lists)
// @route   GET /api/admin/users
const getFilteredUsers = async (req, res) => {
  try {
    const { search, role, sortBy = 'name', order = 'ASC' } = req.query;
    const safeSortBy = userSortFields.has(sortBy) ? sortBy : 'name';
    
    // Construct dynamic where filter clauses for query optimization
    let whereClause = {};
    if (role) {
      whereClause.role = role;
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'address', 'role'],
      order: [[safeSortBy, normalizedOrder(order)]]
    });

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get and Filter Stores List with calculated Average Ratings
// @route   GET /api/admin/stores
const getFilteredStores = async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'ASC' } = req.query;
    const safeSortBy = storeSortFields.has(sortBy) ? sortBy : 'name';

    let whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Dynamic sorting validation to keep raw queries safe
    let orderClause = [[safeSortBy, normalizedOrder(order)]];
    if (safeSortBy === 'rating') {
      orderClause = [[sequelize.fn('AVG', sequelize.col('ratings.rating_value')), normalizedOrder(order)]];
    }

    const stores = await Store.findAll({
      where: whereClause,
      attributes: [
        'id', 'name', 'email', 'address',
        [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('ratings.rating_value')), 1), 'overallRating']
      ],
      include: [{ model: Rating, as: 'ratings', attributes: [] }],
      group: ['Store.id'],
      order: orderClause
    });

    return res.status(200).json(stores);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get specific user profile layout data + Owner metrics if applicable
// @route   GET /api/admin/users/:id
const getUserDetailById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address', 'role']
    });

    if (!user) return res.status(404).json({ message: "Target user not found." });

    if (user.role === 'Owner') {
      // Find all stores owned by this user and aggregate their collective rating values
      const performanceMetric = await Store.findAll({
        where: { ownerId: user.id },
        attributes: [
          [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('ratings.rating_value')), 1), 'collectiveRating']
        ],
        include: [{ model: Rating, as: 'ratings', attributes: [] }],
        group: ['Store.id']
      });

      const avgRating = performanceMetric.length > 0 ? performanceMetric[0].getDataValue('collectiveRating') : "No ratings yet";
      return res.status(200).json({ user, overallStoreRating: avgRating });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  adminCreateUser,
  adminCreateStore,
  getFilteredUsers,
  getFilteredStores,
  getUserDetailById
};
