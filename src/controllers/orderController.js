const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');

exports.createOrder = async (req, res) => {
  const { productId, quantity } = req.body || {};
  const session = await mongoose.startSession();

  try {
    // withTransaction retries on transient errors (e.g. write conflicts between concurrent orders).
    // The callback therefore may run more than once and must not have side effects outside the session.
    const order = await session.withTransaction(async () => {
      // Atomic conditional decrement: the stock check and the write are one operation, so two
      // concurrent orders can never both pass the check and push stock below zero.
      const product = await Product.findOneAndUpdate(
        { _id: productId, isDeleted: false, status: 'active', stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { returnDocument: 'after', session }
      );
      if (!product) throw new AppError(409, 'Sản phẩm không tồn tại, ngừng bán hoặc không đủ hàng tồn kho');

      if (product.stock === 0) {
        await Product.updateOne({ _id: product._id }, { status: 'out_of_stock' }, { session });
      }

      const [created] = await Order.create([{ product: product._id, quantity, unitPrice: product.price }], {
        session,
      });
      return created;
    });

    res.status(201).json({ success: true, data: order });
  } finally {
    await session.endSession();
  }
};
