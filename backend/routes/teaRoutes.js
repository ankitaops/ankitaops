const express = require('express');
const Tea = require('../models/Tea');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/teas - Fetch all teas (with optional category & search filters)
router.get('/', async (req, res) => {
    try {
        const { category, search } = req.query;
        const filter = {};

        if (category && category !== 'All Teas') {
            filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
        }

        if (search && search.trim()) {
            const searchRegex = new RegExp(search.trim(), 'i');
            filter.$or = [
                { name: searchRegex },
                { description: searchRegex },
                { category: searchRegex }
            ];
        }

        const teas = await Tea.find(filter).sort({ createdAt: 1 });
        res.json(teas);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch teas', error: error.message });
    }
});

// POST /api/teas - Add a new tea (admin only)
router.post('/', requireAdmin, async (req, res) => {
    try {
        const { name, price, image, description, category, tag } = req.body || {};
        if (!name || price === undefined || !image || !description || !category) {
            return res.status(400).json({ message: 'All tea fields are required' });
        }

        const tea = await Tea.create({
            name,
            price: Number(price),
            image,
            description,
            category,
            tag: tag || 'FRESH'
        });

        res.status(201).json(tea);
    } catch (error) {
        res.status(500).json({ message: 'Failed to add tea', error: error.message });
    }
});

// PUT /api/teas/:id - Update a tea (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const { name, price, image, description, category, tag } = req.body || {};
        const updated = await Tea.findByIdAndUpdate(
            req.params.id,
            { name, price: Number(price), image, description, category, tag },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: 'Tea not found' });
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update tea', error: error.message });
    }
});

// DELETE /api/teas/:id - Delete a tea (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const deleted = await Tea.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Tea not found' });
        }

        res.json({ message: 'Tea deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete tea', error: error.message });
    }
});

module.exports = router;
