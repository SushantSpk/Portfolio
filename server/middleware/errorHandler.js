function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const isMulterFileSizeError = error.code === "LIMIT_FILE_SIZE";
  const statusCode = isMulterFileSizeError ? 400 : error.statusCode || error.status || 500;
  const isProduction = process.env.NODE_ENV === "production";

  const payload = {
    error: isMulterFileSizeError
      ? "File is too large. Maximum upload size is 5MB."
      : statusCode >= 500
        ? "Something went wrong."
        : error.message,
  };

  if (!isProduction && statusCode >= 500 && error.stack) {
    payload.stack = error.stack;
  }

  return res.status(statusCode).json(payload);
}

module.exports = errorHandler;
