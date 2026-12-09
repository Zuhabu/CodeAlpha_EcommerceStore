
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. GET - Retrieve all products
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM products';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// 2. GET - Retrieve one product
router.get('/:id', (req, res) => {
    const sql = 'SELECT * FROM products WHERE id = ?';

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            product: results[0]
        });
    });
});

// 3. POST - Add a new product
router.post('/', (req, res) => {
    const { category_id, name, description, price, stock, image } = req.body;

    if (!category_id || !name || price == null || stock == null) {
        return res.status(400).json({
            success: false,
            message: 'Please provide category, name, price and stock'
        });
    }

    const sql = `
        INSERT INTO products
        (category_id, name, description, price, stock, image)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [category_id, name, description || null, price, stock, image || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: 'Product added successfully',
                productId: result.insertId
            });
        }
    );
});

// 4. PUT - Update a product
router.put('/:id', (req, res) => {
    const { category_id, name, description, price, stock, image } = req.body;

    const sql = `
        UPDATE products
        SET category_id = ?, name = ?, description = ?,
            price = ?, stock = ?, image = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [category_id, name, description, price, stock, image, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }

            res.json({
                success: true,
                message: 'Product updated successfully'
            });
        }
    );
});

// 5. DELETE - Delete a product
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM products WHERE id = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    });
});

module.exports = router;
