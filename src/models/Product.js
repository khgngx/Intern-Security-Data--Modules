const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên sản phẩm là bắt buộc'],
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Giá không được âm'],
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Tồn kho phải là số nguyên',
      },
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'out_of_stock'],
      default: 'active',
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false, // hidden from default queries
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text' }); // full-text search
productSchema.index({ category: 1, status: 1 }); // compound index for list filters
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
