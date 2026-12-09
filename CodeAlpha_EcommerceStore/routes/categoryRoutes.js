
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. Get all categories
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM categories';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json({
            success: true,
            categories: results
        });
    });
});

// 2. Get one category
router.get('/:id', (req, res) => {
    const sql = 'SELECT * FROM categories WHERE id = ?';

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
                message: 'Category not found'
            });
        }

        res.json({
            success: true,
            category: results[0]
        });
    });
});

module.exports = router;
