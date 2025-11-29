const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');

const auth = require('../middleware/auth');

// Get Daily Sales
router.get('/daily', auth, async (req, res) => {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    try {
        const sales = await Sale.find({
            date: { $gte: startOfDay, $lte: endOfDay },
            userId: req.user.userId
        });
        const total = sales.reduce((acc, curr) => acc + curr.grandTotal, 0);
        res.json({ total, count: sales.length, sales });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Monthly Sales
router.get('/monthly', auth, async (req, res) => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    try {
        const sales = await Sale.find({
            month: currentMonth,
            year: currentYear,
            userId: req.user.userId
        });
        const total = sales.reduce((acc, curr) => acc + curr.grandTotal, 0);
        res.json({ total, count: sales.length, sales });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get All Sales (for charts)
router.get('/', auth, async (req, res) => {
    try {
        const sales = await Sale.find({ userId: req.user.userId }).sort({ date: -1 }).limit(100);
        res.json(sales);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
