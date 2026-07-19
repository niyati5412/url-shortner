const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const cors = require('cors');

const urlRoutes = require('./routes/urlRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully ✅'))
  .catch((err) => console.log('MongoDB connection error ❌', err));

app.get('/', (req, res) => {
  res.send('URL Shortener server is running 🚀');
});

// Use the routes
app.use('/', urlRoutes);
app.use('/', userRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});