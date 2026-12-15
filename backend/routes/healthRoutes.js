const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// GET /api/health - Verify server and MongoDB connection status
router.get('/', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };

    res.json({
        status: 'ok',
        message: 'TeaLeaf API is running',
        database: states[dbState] || 'unknown'
    });
});

module.exports = router;
