
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// ======================================
// 4.9.1 - VIEW ALL CUSTOMER ORDERS
// GET /api/admin/orders
// ======================================

router.get('/', authMiddleware, adminMiddleware, (req, res) => {

    const sql = `
        SELECT
            o.id AS order_id,
            o.user_id,
            u.name AS customer_name,
            u.email AS customer_email,
            o.total_amount,
            o.status,
            o.shipping_address,
            o.created_at
        FROM orders o
        INNER JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error('Admin orders error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve orders'
            });
        }

        return res.status(200).json({
            success: true,
            count: results.length,
            orders: results
        });
    });
});

// ======================================
// 4.9.2 - ADMIN VIEW ORDER DETAILS
// GET /api/admin/orders/:id
// ======================================

router.get('/:id', authMiddleware, adminMiddleware, (req, res) => {
    const orderId = req.params.id;

    if (!/^\d+$/.test(orderId)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order ID'
        });
    }

    const orderSql = `
        SELECT
            o.id AS order_id,
            o.user_id,
            u.name AS customer_name,
            u.email AS customer_email,
            o.total_amount,
            o.status,
            o.shipping_address,
            o.created_at
        FROM orders o
        INNER JOIN users u ON o.user_id = u.id
        WHERE o.id = ?
    `;

    db.query(orderSql, [orderId], (err, orders) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Could not retrieve order'
            });
        }

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const itemsSql = `
            SELECT product_id, product_name, price, quantity
            FROM order_items
            WHERE order_id = ?
        `;

        db.query(itemsSql, [orderId], (err, items) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Could not retrieve order items'
                });
            }

            return res.status(200).json({
                success: true,
                order: orders[0],
                items: items
            });
        });
    });
});

module.exports = router;
