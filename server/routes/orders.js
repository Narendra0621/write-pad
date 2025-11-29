const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');
const Sale = require('../models/Sale');

const auth = require('../middleware/auth');

// Create Order
router.post('/create', auth, async (req, res) => {
    const { type, tableId, orderNumber } = req.body;
    try {
        const newOrder = new Order({
            type,
            tableId: type === 'dine-in' ? tableId : null,
            orderNumber: type === 'takeaway' ? orderNumber : undefined,
            status: 'open',
            userId: req.user.userId,
        });
        await newOrder.save();

        if (type === 'dine-in' && tableId) {
            const table = await Table.findOne({ _id: tableId, userId: req.user.userId });
            if (table) {
                table.currentOrderId = newOrder._id;
                table.status = 'occupied';
                await table.save();
                req.io.emit('table-update', table);
            }
        }

        res.status(201).json(newOrder);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Add Item to Order
router.put('/:id/add-item', auth, async (req, res) => {
    const { itemId, quantity } = req.body;
    try {
        const order = await Order.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!order) return res.status(404).json({ message: 'Order not found' });

        const menuItem = await MenuItem.findOne({ _id: itemId, userId: req.user.userId });
        if (!menuItem) return res.status(404).json({ message: 'Item not found' });

        const existingItemIndex = order.items.findIndex(item => item.itemId.toString() === itemId);

        if (existingItemIndex > -1) {
            order.items[existingItemIndex].quantity += quantity;
            order.items[existingItemIndex].total = order.items[existingItemIndex].quantity * menuItem.price;

            // Remove item if quantity <= 0
            if (order.items[existingItemIndex].quantity <= 0) {
                order.items.splice(existingItemIndex, 1);
            }
        } else if (quantity > 0) {
            order.items.push({
                itemId: menuItem._id,
                name: menuItem.name,
                price: menuItem.price,
                quantity,
                total: menuItem.price * quantity,
            });
        }

        // Recalculate totals
        order.subTotal = order.items.reduce((acc, item) => acc + item.total, 0);
        order.tax = order.subTotal * 0.05; // 5% tax example
        order.grandTotal = order.subTotal + order.tax;

        await order.save();
        res.json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Complete Order (Generate Bill)
router.put('/:id/complete', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (order.status === 'completed') {
            return res.status(400).json({ message: 'Order already completed' });
        }

        order.status = 'completed';
        await order.save();

        // Create Sale Record
        const now = new Date();
        const newSale = new Sale({
            orderId: order._id,
            date: now,
            day: now.getDate(),
            month: now.getMonth() + 1,
            year: now.getFullYear(),
            grandTotal: order.grandTotal,
            userId: req.user.userId,
        });
        await newSale.save();

        // Update Table if dine-in
        if (order.type === 'dine-in' && order.tableId) {
            const table = await Table.findOne({ _id: order.tableId, userId: req.user.userId });
            if (table) {
                table.status = 'empty';
                table.currentOrderId = null;
                await table.save();
                req.io.emit('table-update', table);
            }
        }

        res.json({ order, sale: newSale });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get Orders (with filtering)
router.get('/', auth, async (req, res) => {
    const { type, status } = req.query;
    const filter = { userId: req.user.userId };
    if (type) filter.type = type;
    if (status) filter.status = status;

    try {
        const orders = await Order.find(filter).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Order Details
router.get('/:id', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, userId: req.user.userId }).populate('items.itemId');
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
