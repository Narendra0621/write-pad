const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');

// Get Daily Sales
router.get('/daily', async (req, res) => {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    try {
        const sales = await Sale.find({
            date: { $gte: startOfDay, $lte: endOfDay }
        });
        const total = sales.reduce((acc, curr) => acc + curr.grandTotal, 0);
        res.json({ total, count: sales.length, sales });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Monthly Sales
router.get('/monthly', async (req, res) => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    try {
        const sales = await Sale.find({
            month: currentMonth,
            year: currentYear
        });
        const total = sales.reduce((acc, curr) => acc + curr.grandTotal, 0);
        res.json({ total, count: sales.length, sales });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get All Sales (for charts)
router.get('/', async (req, res) => {
    try {
        const sales = await Sale.find().sort({ date: -1 }).limit(100);
        res.json(sales);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
