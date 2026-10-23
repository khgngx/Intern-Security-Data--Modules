const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
    // Price snapshot at purchase time: later price changes must not rewrite history.
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

orderSchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
