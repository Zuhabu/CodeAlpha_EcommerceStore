
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// ======================================
// 4.8.1 - ADD PRODUCT API
// POST /api/admin/products
// ======================================

router.post('/', authMiddleware, adminMiddleware, (req, res) => {

    const { name, description, price, stock, category_id } = req.body;

    // Validate required fields
    if (!name || price === undefined || stock === undefined || !category_id) {
        return res.status(400).json({
            success: false,
            message: 'Please provide all required product details'
        });
    }

    // Validate product details
    if (
        typeof name !== 'string' ||
        !name.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0 ||
        !Number.isInteger(Number(category_id)) ||
        Number(category_id) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product details'
        });
    }

    const sql = `
        INSERT INTO products
        (name, description, price, stock, category_id)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        name.trim(),
        description || '',
        Number(price),
        Number(stock),
        Number(category_id)
    ], (err, result) => {

        if (err) {
            console.error('Add product error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not add product',
                error: err.message
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Product added successfully',
            productId: result.insertId
        });
    });
});


// ======================================
// 4.8.3 - VIEW ALL PRODUCTS (ADMIN API)
// GET /api/admin/products
// ======================================

router.get('/', authMiddleware, adminMiddleware, (req, res) => {

    const sql = `
        SELECT *
        FROM products
        ORDER BY id DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error('View products error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve products',
                error: err.message
            });
        }

        return res.status(200).json({
            success: true,
            count: results.length,
            products: results
        });
    });
});


// ======================================
// 4.8.2 - UPDATE PRODUCT API
// PUT /api/admin/products/:id
// ======================================

router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {

    const productId = Number(req.params.id);

    const {
        name,
        description,
        price,
        stock,
        category_id
    } = req.body;

    // Validate product ID
    if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    // Validate required fields
    if (
        typeof name !== 'string' ||
        !name.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0 ||
        !Number.isInteger(Number(category_id)) ||
        Number(category_id) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product details'
        });
    }

    const sql = `
        UPDATE products
        SET name = ?,
            description = ?,
            price = ?,
            stock = ?,
            category_id = ?
        WHERE id = ?
    `;

    db.query(sql, [
        name.trim(),
        description || '',
        Number(price),
        Number(stock),
        Number(category_id),
        productId
    ], (err, result) => {

        if (err) {
            console.error('Update product error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not update product'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            productId
        });
    });
});

// ======================================
// 4.8.4 - DELETE PRODUCT API
// DELETE /api/admin/products/:id
// ======================================

router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {

    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    const sql = 'DELETE FROM products WHERE id = ?';

    db.query(sql, [productId], (err, result) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Error deleting product'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
            productId: productId
        });

    });

});

// Export router
module.exports = router;
