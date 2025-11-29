const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    day: Number,
    month: Number,
    year: Number,
    grandTotal: Number,
    paymentMethod: {
        type: String,
        default: 'cash',
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
});

module.exports = mongoose.model('Sale', saleSchema);
