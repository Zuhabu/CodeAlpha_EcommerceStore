
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// ======================================
// 4.9.4 - ADMIN DASHBOARD STATISTICS
// GET /api/admin/dashboard
// ======================================

router.get('/', authMiddleware, adminMiddleware, (req, res) => {

    const sql = `
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COUNT(*) FROM products) AS total_products,
            (SELECT COUNT(*) FROM orders) AS total_orders,
            (SELECT COALESCE(SUM(total_amount), 0)
             FROM orders
             WHERE status != 'Cancelled') AS total_revenue,
            (SELECT COUNT(*) FROM orders
             WHERE status = 'Pending') AS pending_orders
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error('Dashboard error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve dashboard statistics'
            });
        }

        return res.status(200).json({
            success: true,
            statistics: results[0]
        });
    });
});

module.exports = router;
