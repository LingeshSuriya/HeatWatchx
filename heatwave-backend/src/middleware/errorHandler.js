function errorHandler(err, req, res, next) {
  console.error('[Error]', err.message)
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  })
}

function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route ${req.path} not found` })
}

module.exports = { errorHandler, notFound }