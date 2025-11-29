const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');

const auth = require('../middleware/auth');

// Get all menu items
router.get('/', auth, async (req, res) => {
    try {
        const items = await MenuItem.find({ userId: req.user.userId });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add menu item
router.post('/', auth, async (req, res) => {
    const { name, category, price } = req.body;
    try {
        const newItem = new MenuItem({
            name,
            category,
            price,
            userId: req.user.userId
        });
        await newItem.save();
        res.status(201).json(newItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update menu item
router.put('/:id', auth, async (req, res) => {
    try {
        const updatedItem = await MenuItem.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            req.body,
            { new: true }
        );
        if (!updatedItem) return res.status(404).json({ message: 'Item not found' });
        res.json(updatedItem);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete menu item
router.delete('/:id', auth, async (req, res) => {
    try {
        const deletedItem = await MenuItem.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!deletedItem) return res.status(404).json({ message: 'Item not found' });
        res.json({ message: 'Item deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
