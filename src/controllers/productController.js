const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');

// Allow-list: clients must never set isDeleted, _id or timestamps (mass assignment).
const WRITABLE_FIELDS = ['name', 'sku', 'category', 'price', 'stock', 'status'];
const pickWritable = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
  return Object.fromEntries(WRITABLE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
};

const assertCategoryExists = async (categoryId) => {
  if (!(await Category.exists({ _id: categoryId }))) throw new AppError(400, 'Danh mục không tồn tại');
};

exports.createProduct = async (req, res) => {
  const data = pickWritable(req.body);
  await assertCategoryExists(data.category);
  const product = await Product.create(data); // duplicate SKU -> 409 via errorHandler
  res.status(201).json({ success: true, data: product });
};

exports.getProducts = async (req, res) => {
  const { page = 1, limit = 10, category, status, minPrice, maxPrice, q, sort = '-createdAt' } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);

  const filter = { isDeleted: false };
  if (category) filter.category = new mongoose.Types.ObjectId(category);
  if (status) filter.status = status;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }
  if (q) filter.$text = { $search: q };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { total, page: pageNum, totalPages: Math.ceil(total / limitNum), limit: limitNum },
  });
};

exports.getProductById = async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
    .populate('category', 'name')
    .lean();
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  res.json({ success: true, data: product });
};

exports.updateProduct = async (req, res) => {
  const data = pickWritable(req.body);
  if (Object.keys(data).length === 0) throw new AppError(400, 'Không có trường hợp lệ để cập nhật');
  if (data.category) await assertCategoryExists(data.category);

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: data },
    { returnDocument: 'after', runValidators: true }
  );
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  res.json({ success: true, data: product });
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: { isDeleted: true, status: 'inactive' } },
    { returnDocument: 'after' }
  );
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  res.json({ success: true, message: 'Đã xóa sản phẩm' });
};

exports.getProductStats = async (req, res) => {
  const stats = await Product.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$category',
        totalProducts: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        totalStock: { $sum: '$stock' },
      },
    },
    { $sort: { totalProducts: -1 } },
  ]);
  res.json({ success: true, data: stats });
};
