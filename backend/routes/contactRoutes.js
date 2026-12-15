const express = require('express');
const ContactMessage = require('../models/ContactMessage');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// POST /api/contact - Save a contact form submission (public)
router.post('/', async (req, res) => {
    try {
        const { name, email, phone, message } = req.body || {};

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email, and message are required' });
        }

        const saved = await ContactMessage.create({ name, email, phone, message });
        res.status(201).json({ message: 'Message sent successfully', data: saved });
    } catch (error) {
        res.status(500).json({ message: 'Failed to save message', error: error.message });
    }
});

// GET /api/contact - List all contact messages (admin only)
router.get('/', requireAdmin, async (req, res) => {
    try {
        const messages = await ContactMessage.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch messages', error: error.message });
    }
});

module.exports = router;
