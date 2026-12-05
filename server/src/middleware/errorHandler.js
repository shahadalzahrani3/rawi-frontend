// The last middleware in app.js. Every error thrown in a route ends up here,
// and is turned into a clear JSON response with the right status code.
// (Express 5 also catches errors thrown inside async functions.)
export default function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let details = err.details;

  // Mongoose schema rules failed (required, min, enum, match...)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }

  // An id in the URL is not a valid MongoDB id
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // A unique field already exists (e.g. email already registered)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `${field} already exists`;
  }

  // Body sent with broken JSON
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body is not valid JSON";
  }

  // Show the full error in the terminal, but hide server details from users
  if (statusCode >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === "production") message = "Internal server error";
  }

  res.status(statusCode).json({
    status: "error",
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV !== "production" && statusCode >= 500 && { stack: err.stack })
  });
}