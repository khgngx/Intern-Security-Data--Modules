const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  authenticate,
  [
    body('productId').isMongoId().withMessage('productId không hợp lệ'),
    body('quantity').isInt({ min: 1 }).withMessage('quantity phải là số nguyên >= 1').toInt(),
  ],
  validate,
  controller.createOrder
);

module.exports = router;
