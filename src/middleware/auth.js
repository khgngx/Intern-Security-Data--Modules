const crypto = require('crypto');
const config = require('../config');
const AppError = require('../utils/AppError');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();

// Hashing first gives equal-length buffers, so timingSafeEqual never throws and length doesn't leak.
exports.authenticate = (req, res, next) => {
  const header = (req.get('authorization') || '').trim();
  const parts = header.split(/\s+/);
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return next(new AppError(401, 'Thiếu hoặc sai định dạng Authorization header (Bearer <token>)'));
  }
  if (!crypto.timingSafeEqual(sha256(parts[1]), sha256(config.apiKey()))) {
    return next(new AppError(401, 'Token không hợp lệ'));
  }
  next();
};
