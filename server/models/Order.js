const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String, // e.g., TAKE-001
    },
    type: {
        type: String,
        enum: ['dine-in', 'takeaway'],
        required: true,
    },
    tableId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Table',
        default: null,
    },
    items: [
        {
            itemId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'MenuItem',
            },
            name: String,
            price: Number,
            quantity: Number,
            total: Number,
        },
    ],
    subTotal: {
        type: Number,
        default: 0,
    },
    tax: {
        type: Number,
        default: 0,
    },
    grandTotal: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['open', 'completed', 'cancelled'],
        default: 'open',
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
