const express = require('express');
const { body, param, query } = require('express-validator');
const controller = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

const SORTABLE = ['createdAt', 'price', 'name', 'stock'];
const STATUSES = ['active', 'inactive', 'out_of_stock'];

const idParam = param('id').isMongoId().withMessage('ID không hợp lệ');

// `optional` is true for PATCH: every field becomes optional but is still validated when present.
const productFields = (optional) => {
  const field = (chain) => (optional ? chain.optional() : chain);
  return [
    field(body('name')).isString().trim().isLength({ min: 2, max: 200 }).withMessage('Tên phải từ 2-200 ký tự'),
    field(body('sku'))
      .isString()
      .trim()
      .toUpperCase()
      .matches(/^[A-Z0-9-]+$/)
      .withMessage('SKU chỉ gồm chữ in hoa, số và dấu gạch ngang'),
    field(body('category')).isMongoId().withMessage('Category không hợp lệ'),
    field(body('price')).isFloat({ min: 0 }).withMessage('Giá phải >= 0').toFloat(),
    body('stock').optional().isInt({ min: 0, max: 2147483647 }).withMessage('Tồn kho phải là số nguyên >= 0').toInt(),
    body('status').optional().isIn(STATUSES).withMessage(`Status phải thuộc: ${STATUSES.join(', ')}`),
  ];
};

const listQuery = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page phải là số nguyên từ 1-100000'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit phải trong khoảng 1-100'),
  query('category').optional().isMongoId().withMessage('category không hợp lệ'),
  query('status').optional().isIn(STATUSES).withMessage(`status phải thuộc: ${STATUSES.join(', ')}`),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice phải >= 0'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('maxPrice phải >= 0')
    .custom((value, { req }) => {
      if (req.query.minPrice !== undefined && Number(value) < Number(req.query.minPrice)) {
        throw new Error('maxPrice phải >= minPrice');
      }
      return true;
    }),
  query('q').optional().isString().trim().isLength({ min: 1, max: 100 }),
  query('sort')
    .optional()
    .isIn(SORTABLE.flatMap((f) => [f, `-${f}`]))
    .withMessage(`sort phải thuộc: ${SORTABLE.join(', ')} (thêm "-" để giảm dần)`),
];

// Static path must be registered before '/:id'.
router.get('/stats', controller.getProductStats);
router.get('/', listQuery, validate, controller.getProducts);
router.get('/:id', idParam, validate, controller.getProductById);
router.post('/', authenticate, productFields(false), validate, controller.createProduct);
router.patch('/:id', authenticate, idParam, productFields(true), validate, controller.updateProduct);
router.delete('/:id', authenticate, idParam, validate, controller.deleteProduct);

module.exports = router;
