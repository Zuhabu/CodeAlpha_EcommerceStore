
require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./config/db');

const app = express();

app.use(express.json());

// Serve frontend files correctly
app.use(express.static(path.join(__dirname, 'frontend')));

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Product routes
app.use('/api/products', require('./routes/productRoutes'));

// Category routes
app.use('/api/categories', require('./routes/categoryRoutes'));

// User routes
app.use('/api/users', require('./routes/userRoutes'));

// Cart routes
app.use('/api/cart', require('./routes/cartRoutes'));

// Order routes
app.use('/api/orders', require('./routes/orderRoutes'));

// Admin routes
app.use('/api/admin/products', require('./routes/adminProductRoutes'));
app.use('/api/admin/orders', require('./routes/adminOrderRoutes'));
app.use('/api/admin/dashboard', require('./routes/adminDashboardRoutes'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
