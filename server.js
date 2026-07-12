const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');

// 1. Route Bundle Import declarations
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const platformRoutes = require('./routes/platformRoutes');

const app = express();

// 2. Core Middleware injection
app.use(cors());
app.use(express.json());

// 3. Mount API Endpoint Routing Trees
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/platform', platformRoutes);

// 4. Base Health check verification line
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is running smoothly' });
});

// 5. Safe automated relational table schema synchronization
sequelize.sync({ alter: true })
  .then(() => console.log('Database tables safely synced!'))
  .catch((err) => console.error('Database sync failed:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server executing beautifully on port ${PORT}`);
});
