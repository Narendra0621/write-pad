const express = require('express');
const router = express.Router();
const Table = require('../models/Table');

const auth = require('../middleware/auth');

// Get all tables
router.get('/', auth, async (req, res) => {
    try {
        let tables = await Table.find({ userId: req.user.userId }).sort({ tableNumber: 1 }).populate('currentOrderId');

        // Auto-initialize if no tables found
        if (tables.length === 0) {
            const newTables = [];
            for (let i = 1; i <= 10; i++) {
                newTables.push({
                    tableNumber: i,
                    userId: req.user.userId,
                    status: 'empty'
                });
            }
            tables = await Table.insertMany(newTables);
        }

        res.json(tables);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a table
router.post('/', auth, async (req, res) => {
    const { tableNumber } = req.body;
    try {
        const newTable = new Table({
            tableNumber,
            userId: req.user.userId
        });
        await newTable.save();
        res.status(201).json(newTable);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update table status
router.put('/:id/status', auth, async (req, res) => {
    const { status } = req.body;
    try {
        const table = await Table.findOne({ _id: req.params.id, userId: req.user.userId });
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

// Create/Update Section
router.post('/section', auth, async (req, res) => {
    const { section, subName, count } = req.body;

    if (!section || !subName || !count) {
        return res.status(400).json({ message: 'Please provide section, subName, and count' });
    }

    try {
        // 1. Check for active orders in this section
        const activeTables = await Table.find({
            userId: req.user.userId,
            section: section,
            status: { $ne: 'empty' }
        });

        if (activeTables.length > 0) {
            return res.status(400).json({ message: 'Cannot modify section with active orders. Please clear tables first.' });
        }

        // 2. Delete existing tables in this section (to allow resizing/renaming)
        await Table.deleteMany({ userId: req.user.userId, section: section });

        // 3. Find the highest tableNumber to continue incrementing
        const lastTable = await Table.findOne({ userId: req.user.userId }).sort({ tableNumber: -1 });
        let nextTableNumber = lastTable ? lastTable.tableNumber + 1 : 1;

        // 4. Create new tables
        const newTables = [];
        for (let i = 1; i <= count; i++) {
            newTables.push({
                tableNumber: nextTableNumber++,
                userId: req.user.userId,
                section: section,
                name: `${subName} ${i}`,
                status: 'empty'
            });
        }

        await Table.insertMany(newTables);

        // Return all tables to refresh UI
        const allTables = await Table.find({ userId: req.user.userId }).sort({ tableNumber: 1 }).populate('currentOrderId');
        res.json(allTables);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete a section
router.delete('/section', auth, async (req, res) => {
    const { section } = req.body;
    if (!section) return res.status(400).json({ message: 'Section name required' });

    try {
        // Check for active orders
        const activeTables = await Table.find({
            userId: req.user.userId,
            section: section,
            status: { $ne: 'empty' }
        });

        if (activeTables.length > 0) {
            return res.status(400).json({ message: 'Cannot delete section with active orders' });
        }

        await Table.deleteMany({ userId: req.user.userId, section: section });

        // Return updated list
        const allTables = await Table.find({ userId: req.user.userId }).sort({ tableNumber: 1 }).populate('currentOrderId');
        res.json(allTables);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete a single table
router.delete('/:id', auth, async (req, res) => {
    try {
        const table = await Table.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!table) return res.status(404).json({ message: 'Table not found' });

        if (table.status !== 'empty') {
            return res.status(400).json({ message: 'Cannot delete occupied table' });
        }

        await Table.deleteOne({ _id: req.params.id });
        res.json({ message: 'Table deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
