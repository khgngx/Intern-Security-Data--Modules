const mongoose = require('mongoose');

exports.notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Không tìm thấy route ${req.method} ${req.path}` });
};

// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by arity
exports.errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'giá trị';
    return res.status(409).json({ success: false, message: `${field.toUpperCase()} đã tồn tại` });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ path: e.path, msg: e.message }));
    return res.status(400).json({ success: false, errors });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, message: `Giá trị không hợp lệ cho ${err.path}` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'JSON không hợp lệ' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Payload vượt quá giới hạn cho phép' });
  }
  if (err.isOperational) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  console.error(err); // unexpected: log server-side, never leak internals to the client
  res.status(500).json({ success: false, message: 'Lỗi hệ thống' });
};
