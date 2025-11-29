const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['empty', 'occupied', 'bill_requested', 'completed'],
    default: 'empty',
  },
  currentOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  section: {
    type: String,
    default: 'Main',
  },
  name: {
    type: String, // e.g., "Table 1", "Hut 1"
  },
});

// Compound index to ensure tableNumber is unique per user
tableSchema.index({ tableNumber: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Table', tableSchema);
