
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// ======================================
// 4.6.4 - ADD TO CART API
// POST /api/cart/add
// ======================================

router.post('/add', authMiddleware, (req, res) => {

    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    // Validate input
    if (
        !Number.isInteger(Number(product_id)) ||
        Number(product_id) <= 0 ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Valid product_id and quantity are required'
        });
    }

    const productId = Number(product_id);
    const requestedQuantity = Number(quantity);

    // Check product
    db.query(
        'SELECT id, name, price, stock FROM products WHERE id = ?',
        [productId],
        (err, products) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (products.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }

            const product = products[0];

            // Find user's cart
            db.query(
                'SELECT id FROM carts WHERE user_id = ?',
                [userId],
                (err, carts) => {

                    if (err) {
                        console.error(err);

                        return res.status(500).json({
                            success: false,
                            message: 'Could not retrieve cart'
                        });
                    }

                    const continueAdding = (cartId) => {

                        // Check whether product already exists
                        db.query(
                            `SELECT id, quantity
                             FROM cart_items
                             WHERE cart_id = ? AND product_id = ?`,
                            [cartId, productId],
                            (err, items) => {

                                if (err) {
                                    console.error(err);

                                    return res.status(500).json({
                                        success: false,
                                        message: 'Could not check cart item'
                                    });
                                }

                                const existingQuantity =
                                    items.length > 0
                                        ? Number(items[0].quantity)
                                        : 0;

                                const newQuantity =
                                    existingQuantity + requestedQuantity;

                                // Check available stock
                                if (newQuantity > Number(product.stock)) {
                                    return res.status(400).json({
                                        success: false,
                                        message: 'Not enough stock available'
                                    });
                                }

                                if (items.length > 0) {

                                    // Update existing cart item
                                    db.query(
                                        `UPDATE cart_items
                                         SET quantity = ?
                                         WHERE id = ?`,
                                        [newQuantity, items[0].id],
                                        (err) => {

                                            if (err) {
                                                console.error(err);

                                                return res.status(500).json({
                                                    success: false,
                                                    message: 'Could not update cart'
                                                });
                                            }

                                            return res.status(200).json({
                                                success: true,
                                                message: 'Cart quantity updated successfully'
                                            });
                                        }
                                    );

                                } else {

                                    // Insert new cart item
                                    db.query(
                                        `INSERT INTO cart_items
                                         (cart_id, product_id, quantity)
                                         VALUES (?, ?, ?)`,
                                        [cartId, productId, requestedQuantity],
                                        (err) => {

                                            if (err) {
                                                console.error(err);

                                                return res.status(500).json({
                                                    success: false,
                                                    message: 'Could not add product to cart'
                                                });
                                            }

                                            return res.status(201).json({
                                                success: true,
                                                message: 'Product added to cart successfully'
                                            });
                                        }
                                    );
                                }
                            }
                        );
                    };

                    if (carts.length > 0) {

                        continueAdding(carts[0].id);

                    } else {

                        // Create a new cart
                        db.query(
                            'INSERT INTO carts (user_id) VALUES (?)',
                            [userId],
                            (err, result) => {

                                if (err) {
                                    console.error(err);

                                    return res.status(500).json({
                                        success: false,
                                        message: 'Could not create cart'
                                    });
                                }

                                continueAdding(result.insertId);
                            }
                        );
                    }
                }
            );
        }
    );
});


// ======================================
// 4.6.5 - VIEW CART API
// GET /api/cart
// ======================================

router.get('/', authMiddleware, (req, res) => {

    const userId = req.user.id;

    const sql = `
        SELECT
            ci.id AS cart_item_id,
            p.id AS product_id,
            p.name,
            p.description,
            p.price,
            p.image,
            ci.quantity,
            (p.price * ci.quantity) AS subtotal
        FROM carts c
        INNER JOIN cart_items ci
            ON c.id = ci.cart_id
        INNER JOIN products p
            ON ci.product_id = p.id
        WHERE c.user_id = ?
    `;

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.error('View cart error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not retrieve cart'
            });
        }

        const cartTotal = results.reduce(
            (total, item) => total + Number(item.subtotal),
            0
        );

        return res.status(200).json({
            success: true,
            message: 'Cart retrieved successfully',
            cart: results,
            cartTotal: cartTotal.toFixed(2)
        });
    });
});


// ======================================
// 4.6.6 - UPDATE CART QUANTITY API
// PUT /api/cart/update/:id
// ======================================

router.put('/update/:id', authMiddleware, (req, res) => {

    const userId = req.user.id;
    const cartItemId = Number(req.params.id);
    const quantity = Number(req.body.quantity);

    // Validate input
    if (
        !Number.isInteger(cartItemId) ||
        cartItemId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Valid cart item ID and quantity are required'
        });
    }

    // Check that this cart item belongs to the logged-in user
    const sql = `
        SELECT ci.id, p.stock
        FROM cart_items ci
        INNER JOIN carts c ON ci.cart_id = c.id
        INNER JOIN products p ON ci.product_id = p.id
        WHERE ci.id = ? AND c.user_id = ?
    `;

    db.query(sql, [cartItemId, userId], (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        // Check stock
        if (quantity > Number(results[0].stock)) {
            return res.status(400).json({
                success: false,
                message: 'Not enough stock available'
            });
        }

        // Update quantity
        db.query(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [quantity, cartItemId],
            (err) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        success: false,
                        message: 'Could not update quantity'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Cart quantity updated successfully'
                });
            }
        );
    });
});


// ======================================
// 4.6.7 - REMOVE CART ITEM API
// DELETE /api/cart/remove/:id
// ======================================

router.delete('/remove/:id', authMiddleware, (req, res) => {

    const userId = req.user.id;
    const cartItemId = Number(req.params.id);

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid cart item ID'
        });
    }

    const sql = `
        DELETE ci
        FROM cart_items ci
        INNER JOIN carts c ON ci.cart_id = c.id
        WHERE ci.id = ? AND c.user_id = ?
    `;

    db.query(sql, [cartItemId, userId], (err, result) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Could not remove cart item'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Cart item removed successfully'
        });
    });
});


// ======================================
// 4.6.8 - CLEAR CART API
// DELETE /api/cart/clear
// ======================================

router.delete('/clear', authMiddleware, (req, res) => {

    const userId = req.user.id;

    const sql = `
        DELETE ci
        FROM cart_items ci
        INNER JOIN carts c ON ci.cart_id = c.id
        WHERE c.user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                success: false,
                message: 'Could not clear cart'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully',
            deletedItems: result.affectedRows
        });
    });
});


// ======================================
// EXPORT ROUTER
// ======================================


// ======================================
// 4.6.6 - UPDATE CART QUANTITY API
// PUT /api/cart/update/:id
// ======================================

router.put('/update/:id', authMiddleware, (req, res) => {

    const cartItemId = Number(req.params.id);
    const { quantity } = req.body;
    const userId = req.user.id;

    // Validate cart item ID
    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid cart item ID'
        });
    }

    // Validate quantity
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Quantity must be a positive integer'
        });
    }

    const newQuantity = Number(quantity);

    // Check cart item belongs to logged-in user
    const checkSql = `
        SELECT ci.id, p.stock
        FROM cart_items ci
        JOIN carts c ON ci.cart_id = c.id
        JOIN products p ON ci.product_id = p.id
        WHERE ci.id = ? AND c.user_id = ?
    `;

    db.query(checkSql, [cartItemId, userId], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        if (newQuantity > Number(results[0].stock)) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient product stock'
            });
        }

        const updateSql = `
            UPDATE cart_items
            SET quantity = ?
            WHERE id = ?
        `;

        db.query(updateSql, [newQuantity, cartItemId], (err) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: 'Could not update cart quantity'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Cart quantity updated successfully',
                quantity: newQuantity
            });
        });
    });
});

// ======================================
// 4.6.7 - REMOVE ITEM FROM CART API
// DELETE /api/cart/remove/:id
// ======================================

router.delete('/remove/:id', authMiddleware, (req, res) => {

    const userId = req.user.id;
    const cartItemId = req.params.id;

    const sql = `
        DELETE ci
        FROM cart_items ci
        INNER JOIN carts c ON ci.cart_id = c.id
        WHERE ci.id = ? AND c.user_id = ?
    `;

    db.query(sql, [cartItemId, userId], (err, result) => {

        if (err) {
            console.error('Remove cart error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not remove cart item'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Item removed from cart successfully'
        });
    });
});


 // ======================================
 // 4.6.8 - CLEAR ENTIRE CART API
 // DELETE /api/cart/clear
 // ======================================

router.delete('/clear', authMiddleware, (req, res) => {

    const userId = req.user.id;

    const sql = `
        DELETE ci
        FROM cart_items ci
        INNER JOIN carts c ON ci.cart_id = c.id
        WHERE c.user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {

        if (err) {
            console.error('Clear cart error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Could not clear cart'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully',
            removedItems: result.affectedRows
        });
    });
});

module.exports = router;
