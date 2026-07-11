const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create Sequelize instance using connection string from environment variables
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false, // Prevents SQL logs from cluttering your terminal
  pool: {
    max: 5,       // Maximum number of connections in pool
    min: 0,       // Minimum number of connections in pool
    acquire: 30000, // Maximum time (ms) to try to connect before erroring
    idle: 10000    // Time (ms) a connection can be idle before release
  }
});

module.exports = sequelize;
