const { User, Store, Rating, sequelize } = require('../models');
const { Op } = require('sequelize');
const storeSortFields = new Set(['name', 'email', 'address', 'createdAt', 'overallRating']);
const normalizedOrder = (value) => String(value).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

// ==========================================
// NORMAL USER FUNCTIONALITIES
// ==========================================

// @desc    Get all stores with average rating and user's specific submitted rating
// @route   GET /api/platform/stores
const getStoresForUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { search, sortBy = 'name', order = 'ASC' } = req.query;
    const safeSortBy = storeSortFields.has(sortBy) ? sortBy : 'name';

    // Filter by name or address if search parameter is present
    let whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Determine how sorting is handled
    let orderClause = [[safeSortBy, normalizedOrder(order)]];
    if (safeSortBy === 'overallRating') {
      orderClause = [[sequelize.fn('AVG', sequelize.col('ratings.rating_value')), normalizedOrder(order)]];
    }

    const stores = await Store.findAll({
      where: whereClause,
      attributes: [
        'id', 'name', 'email', 'address',
        [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('ratings.rating_value')), 1), 'overallRating']
      ],
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [] // Aggregating value directly, no need to inject raw array rows
        }
      ],
      group: ['Store.id'],
      order: orderClause
    });

    // Subquery optimization step: Pull current user's submitted ratings to merge them gracefully
    const userRatings = await Rating.findAll({ where: { userId } });
    const ratingsMap = {};
    userRatings.forEach(r => { ratingsMap[r.storeId] = r.rating_value; });

    // Inject personal user ratings manually to maintain high API density
    const responseData = stores.map(store => {
      const storeJson = store.toJSON();
      storeJson.overallRating = storeJson.overallRating || 0;
      storeJson.userSubmittedRating = ratingsMap[store.id] || null;
      return storeJson;
    });

    return res.status(200).json(responseData);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Submit or Modify a Rating (Upsert mechanism)
// @route   POST /api/platform/ratings
const submitOrModifyRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const { storeId, ratingValue } = req.body;

    // Strict validation check matching criteria
    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ message: "Rating value must be an integer between 1 and 5." });
    }

    const storeExists = await Store.findByPk(storeId);
    if (!storeExists) {
      return res.status(404).json({ message: "Target store does not exist." });
    }

    // Use our Composite Unique Index schema properties to safely perform an Upsert
    const [rating, created] = await Rating.findOrCreate({
      where: { userId, storeId },
      defaults: { rating_value: ratingValue }
    });

    if (!created) {
      // If record already exists, it represents a 'Modify Rating' request!
      rating.rating_value = ratingValue;
      await rating.save();
      return res.status(200).json({ message: "Rating modified successfully!", rating });
    }

    return res.status(201).json({ message: "Rating submitted successfully!", rating });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ==========================================
// STORE OWNER FUNCTIONALITIES
// ==========================================

// @desc    Get Owner's Store average rating and dashboard user logs
// @route   GET /api/platform/owner/dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // 1. Locate store owned by this specific logged-in user context
    const store = await Store.findOne({ where: { ownerId } });
    if (!store) {
      return res.status(404).json({ message: "No registered store found for this store owner." });
    }

    // 2. Fetch all ratings linked to this specific store layout along with reviewer details
    const ratingsData = await Rating.findAll({
      where: { storeId: store.id },
      attributes: ['id', 'rating_value', 'createdAt'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // 3. Compute structural average metric value
    const aggregateData = await Rating.findAll({
      where: { storeId: store.id },
      attributes: [
        [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('rating_value')), 1), 'avgRating']
      ],
      raw: true
    });

    const averageRating = aggregateData[0]?.avgRating || 0;

    return res.status(200).json({
      storeName: store.name,
      averageRating: parseFloat(averageRating),
      reviews: ratingsData
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStoresForUser,
  submitOrModifyRating,
  getOwnerDashboard
};
