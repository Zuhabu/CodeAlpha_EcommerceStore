
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Authentication Middleware
const authMiddleware = require('../middleware/authMiddleware');


// ======================================
// 4.3 USER REGISTRATION API
// POST /api/users/register
// ======================================

router.post('/register', async (req, res) => {

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields'
            });
        }

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input format'
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanEmail) {
            return res.status(400).json({
                success: false,
                message: 'Name and email cannot be empty'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [cleanName, cleanEmail, hashedPassword],
            (err, result) => {

                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(409).json({
                            success: false,
                            message: 'Email already registered'
                        });
                    }

                    console.error('Registration error:', err.message);

                    return res.status(500).json({
                        success: false,
                        message: 'Registration failed'
                    });
                }

                return res.status(201).json({
                    success: true,
                    message: 'User registered successfully',
                    userId: result.insertId
                });
            }
        );

    } catch (error) {
        console.error('Registration error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
});


// ======================================
// 4.4 USER LOGIN API
// POST /api/users/login
// ======================================

router.post('/login', async (req, res) => {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please enter email and password'
            });
        }

        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input format'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const sql = 'SELECT * FROM users WHERE email = ?';

        db.query(sql, [cleanEmail], async (err, results) => {

            if (err) {
                console.error('Login database error:', err.message);

                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            const user = results[0];

            try {
                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!passwordMatch) {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid email or password'
                    });
                }

                if (!process.env.JWT_SECRET) {
                    console.error('JWT_SECRET is missing');

                    return res.status(500).json({
                        success: false,
                        message: 'Server authentication configuration error'
                    });
                }

                // Generate JWT token WITH USER ROLE
                const token = jwt.sign(
                    {
                        id: user.id,
                        email: user.email,
                        role: user.role
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: '1h'
                    }
                );

                return res.status(200).json({
                    success: true,
                    message: 'Login successful',
                    token: token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });

            } catch (error) {
                console.error('Login error:', error.message);

                return res.status(500).json({
                    success: false,
                    message: 'Login failed'
                });
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});


// ======================================
// 4.5 PROTECTED PROFILE API
// GET /api/users/profile
// ======================================

router.get('/profile', authMiddleware, (req, res) => {

    return res.status(200).json({
        success: true,
        message: 'You accessed the protected profile successfully!',
        user: req.user
    });

});


// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
