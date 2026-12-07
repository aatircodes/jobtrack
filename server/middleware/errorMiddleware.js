const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Server error";
  let errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.name === "CastError") {
    if (err.path === "_id") {
      statusCode = 404;
      message = "Resource not found";
    } else {
      statusCode = 400;
      message = `Invalid value for ${err.path}`;
    }
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0];
    message = field ? `${field} already exists` : "Duplicate value";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please log in again";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  const isProduction = process.env.NODE_ENV === "production";

  if (statusCode >= 500) {
    console.error(err);
    if (isProduction) {
      message = "Server error";
    }
  }

  const body = { message };
  if (errors) {
    body.errors = errors;
  }
  if (!isProduction) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

module.exports = { notFound, errorHandler };