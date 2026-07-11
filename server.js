const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Server is running smoothly' });
});

const PORT = process.env.PORT || 5000;
const { sequelize } = require('./models');

// Sync Database Tables (Alter updates schemas safely without dropping tables)
sequelize.sync({ alter: true })
  .then(() => console.log('Database tables safely synced!'))
  .catch((err) => console.error('Database sync failed:', err));


app.listen(PORT, () => {
    console.log(`Server executing beautifully on port ${PORT}`);
});
