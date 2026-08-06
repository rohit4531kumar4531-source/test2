/**
 * Custom error class so controllers can throw errors with a specific
 * HTTP status code, e.g. `throw new AppError("Event not found", 404)`.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * 404 handler for routes that don't match anything.
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

/**
 * Centralized error handler. Any `next(err)` call, or a synchronous
 * throw inside an async route wrapped with `asyncHandler`, ends up
 * here so error responses stay consistent across the API.
 */
function errorHandler(err, req, res, next) {
  console.error(err);

  // Prisma validation errors (e.g. malformed data sent to the DB)
  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data sent to the database.",
    });
  }

  // Prisma "record not found" style errors
  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found.",
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : "Internal server error.";

  res.status(statusCode).json({
    success: false,
    message,
  });
}

/**
 * Wraps an async route handler so any rejected promise is forwarded
 * to the error-handling middleware instead of crashing the process.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { AppError, notFoundHandler, errorHandler, asyncHandler };
