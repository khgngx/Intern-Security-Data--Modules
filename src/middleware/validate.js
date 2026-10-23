const { validationResult } = require('express-validator');

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({
    success: false,
    errors: errors.array().map(({ path, msg, location }) => ({ path, msg, location })),
  });
};
