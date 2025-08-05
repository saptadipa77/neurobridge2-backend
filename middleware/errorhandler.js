// middleware/errorHandler.js
// middleware/errorhandler.js
module.exports = function (err, req, res, next) {
  console.error('🔥 Error:', err.message);
  res.status(500).json({ success: false, error: err.message });
};
