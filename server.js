const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');

// Import Route Bundles
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Mount API Endpoint Trees
app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is running smoothly' });
});

// Sync Database Tables
sequelize.sync({ alter: true })
  .then(() => console.log('Database tables safely synced!'))
  .catch((err) => console.error('Database sync failed:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server executing beautifully on port ${PORT}`);
});
