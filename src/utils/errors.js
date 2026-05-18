class APIError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
  }
}

class ValidationError extends APIError {
  constructor(message) {
    super(message, 400);
  }
}

class UnauthorizedError extends APIError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

class ConflictError extends APIError {
  constructor(message) {
    super(message, 409);
  }
}

class NotFoundError extends APIError {
  constructor(message) {
    super(message, 404);
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  APIError,
  ValidationError,
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  asyncHandler
};
