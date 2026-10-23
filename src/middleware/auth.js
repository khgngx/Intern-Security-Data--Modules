const crypto = require('crypto');
const config = require('../config');
const AppError = require('../utils/AppError');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();

// Hashing first gives equal-length buffers, so timingSafeEqual never throws and length doesn't leak.
exports.authenticate = (req, res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Thiếu hoặc sai định dạng Authorization header (Bearer <token>)'));
  }
  if (!crypto.timingSafeEqual(sha256(token), sha256(config.apiKey()))) {
    return next(new AppError(401, 'Token không hợp lệ'));
  }
  next();
};
