
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');


// ======================================
// 4.7.1 - PLACE ORDER API
// POST /api/orders/place
// ======================================

router.post('/place', authMiddleware, (req, res) => {

    const userId = req.user.id;
    const { shipping_address } = req.body;

    if (
        typeof shipping_address !== 'string' ||
        !shipping_address.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: 'Shipping address is required'
        });
    }

    db.beginTransaction((err) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Could not start order transaction'
            });
        }

        const rollback = (status, message) => {
            return db.rollback(() => {
                res.status(status).json({
                    success: false,
                    message
                });
            });
        };

        const cartSql = `
            SELECT
                ci.id AS cart_item_id,
                ci.product_id,
                ci.quantity,
                p.name,
                p.price,
                p.stock
            FROM carts c
            JOIN cart_items ci ON c.id = ci.cart_id
            JOIN products p ON ci.product_id = p.id
            WHERE c.user_id = ?
            FOR UPDATE
        `;

        db.query(cartSql, [userId], (err, items) => {

            if (err) {
                console.error(err);
                return rollback(500, 'Could not retrieve cart');
            }

            if (items.length === 0) {
                return rollback(400, 'Your cart is empty');
            }

            let totalAmount = 0;

            for (const item of items) {

                const quantity = Number(item.quantity);
                const stock = Number(item.stock);
                const price = Number(item.price);

                if (
                    !Number.isInteger(quantity) ||
                    quantity <= 0 ||
                    !Number.isFinite(price) ||
                    price < 0 ||
                    quantity > stock
                ) {
                    return rollback(
                        400,
                        'Invalid quantity or insufficient stock'
                    );
                }

                totalAmount += price * quantity;
            }

            const orderSql = `
                INSERT INTO orders
                (user_id, total_amount, status, shipping_address)
                VALUES (?, ?, 'Pending', ?)
            `;

            db.query(
                orderSql,
                [userId, totalAmount.toFixed(2), shipping_address.trim()],
                (err, orderResult) => {

                    if (err) {
                        console.error(err);
                        return rollback(500, 'Could not create order');
                    }

                    const orderId = orderResult.insertId;

                    const orderItems = items.map(item => [
                        orderId,
                        item.product_id,
                        item.name,
                        item.price,
                        item.quantity
                    ]);

                    const itemSql = `
                        INSERT INTO order_items
                        (order_id, product_id, product_name, price, quantity)
                        VALUES ?
                    `;

                    db.query(itemSql, [orderItems], (err) => {

                        if (err) {
                            console.error(err);
                            return rollback(500, 'Could not save order items');
                        }

                        const stockSql = `
                            UPDATE products
                            SET stock = stock - ?
                            WHERE id = ? AND stock >= ?
                        `;

                        let index = 0;

                        const updateStock = () => {

                            if (index >= items.length) {

                                const clearSql = `
                                    DELETE ci
                                    FROM cart_items ci
                                    JOIN carts c ON ci.cart_id = c.id
                                    WHERE c.user_id = ?
                                `;

                                return db.query(
                                    clearSql,
                                    [userId],
                                    (err) => {

                                        if (err) {
                                            console.error(err);
                                            return rollback(
                                                500,
                                                'Could not clear cart'
                                            );
                                        }

                                        db.commit((err) => {

                                            if (err) {
                                                console.error(err);
                                                return rollback(
                                                    500,
                                                    'Could not complete order'
                                                );
                                            }

                                            return res.status(201).json({
                                                success: true,
                                                message: 'Order placed successfully',
                                                orderId,
                                                totalAmount: totalAmount.toFixed(2),
                                                status: 'Pending'
                                            });
                                        });
                                    }
                                );
                            }

                            const item = items[index++];

                            db.query(
                                stockSql,
                                [
                                    Number(item.quantity),
                                    item.product_id,
                                    Number(item.quantity)
                                ],
                                (err, result) => {

                                    if (err) {
                                        console.error(err);
                                        return rollback(
                                            500,
                                            'Could not update product stock'
                                        );
                                    }

                                    if (result.affectedRows !== 1) {
                                        return rollback(
                                            400,
                                            'Insufficient product stock'
                                        );
                                    }

                                    updateStock();
                                }
                            );
                        };

                        updateStock();
                    });
                }
            );
        });
    });
});


// ======================================
// 4.7.2 - VIEW MY ORDERS API
// GET /api/orders/my-orders
// ======================================

router.get('/my-orders', authMiddleware, (req, res) => {

    const userId = req.user.id;

    const sql = `
        SELECT id, total_amount, status,
               shipping_address, created_at
        FROM orders
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve orders'
            });
        }

        return res.status(200).json({
            success: true,
            orders: results
        });
    });
});


// ======================================
// 4.7.3 - VIEW ORDER DETAILS API
// GET /api/orders/:id
// ======================================

router.get('/:id', authMiddleware, (req, res) => {

    const orderId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order ID'
        });
    }

    const sql = `
        SELECT
            o.id AS order_id,
            o.total_amount,
            o.status,
            o.shipping_address,
            o.created_at,
            oi.product_id,
            oi.product_name,
            oi.price,
            oi.quantity
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = ? AND o.user_id = ?
    `;

    db.query(sql, [orderId, userId], (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve order details'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            order: {
                id: results[0].order_id,
                total_amount: results[0].total_amount,
                status: results[0].status,
                shipping_address: results[0].shipping_address,
                created_at: results[0].created_at,
                items: results.map(row => ({
                    product_id: row.product_id,
                    product_name: row.product_name,
                    price: row.price,
                    quantity: row.quantity
                }))
            }
        });
    });
});


// ======================================
// 4.7.4 - UPDATE ORDER STATUS API
// PUT /api/orders/update-status/:id
// ADMIN ONLY
// ======================================

router.put(
    '/update-status/:id',
    authMiddleware,
    adminMiddleware,
    (req, res) => {

        const orderId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            'Pending',
            'Processing',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID'
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        const sql = `
            UPDATE orders
            SET status = ?
            WHERE id = ?
        `;

        db.query(sql, [status, orderId], (err, result) => {

            if (err) {
                console.error('Update order status error:', err.message);

                return res.status(500).json({
                    success: false,
                    message: 'Could not update order status'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Order not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Order status updated successfully',
                orderId,
                status
            });
        });
    }
);


// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
