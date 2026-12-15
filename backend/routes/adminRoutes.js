const express = require('express');
const { ADMIN_USER, ADMIN_PASS, generateAdminToken } = require('../middleware/adminAuth');

const router = express.Router();

// POST /api/admin/login
router.post('/login', (req, res) => {
    const { username, password } = req.body || {};

    if (username === ADMIN_USER && password === ADMIN_PASS) {
        const token = generateAdminToken(username);
        return res.json({ message: 'Login successful', token });
    }

    return res.status(401).json({ message: 'Invalid username or password' });
});

module.exports = router;
