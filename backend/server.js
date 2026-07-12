const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');

// 1. Clean Route Bundle declarations
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const platformRoutes = require('./routes/platformRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// 2. Mount API Endpoint Routing Trees
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/platform', platformRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is running smoothly' });
});

// 3. Automated Relational Table Schema Synchronization
sequelize.sync({ alter: true })
  .then(() => console.log('Database tables safely synced!'))
  .catch((err) => console.error('Database sync failed:', err));

// 4. Debug Route Listing Module placed correctly AFTER app initialization
const listEndpoints = require('express-list-endpoints');
console.log("=== ACTIVE REGISTERED BACKEND ENDPOINTS ===");
console.log(listEndpoints(app));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server executing beautifully on port ${PORT}`);
});
