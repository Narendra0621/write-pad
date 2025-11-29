const express = require('express');
const router = express.Router();
const Table = require('../models/Table');

// Get all tables
router.get('/', async (req, res) => {
    try {
        const tables = await Table.find().sort({ tableNumber: 1 }).populate('currentOrderId');
        res.json(tables);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a table
router.post('/', async (req, res) => {
    const { tableNumber } = req.body;
    try {
        const newTable = new Table({ tableNumber });
        await newTable.save();
        res.status(201).json(newTable);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update table status
router.put('/:id/status', async (req, res) => {
    const { status } = req.body;
    try {
        const table = await Table.findById(req.params.id);
        if (!table) return res.status(404).json({ message: 'Table not found' });

        table.status = status;
        if (status === 'empty') {
            table.currentOrderId = null;
        }
        await table.save();

        // Emit update
        req.io.emit('table-update', table);

        res.json(table);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
