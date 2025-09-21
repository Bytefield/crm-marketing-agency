export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  
  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    
    // Ensure the error stack is captured
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(message, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not Found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}

export class ValidationError extends AppError {
  errors: Record<string, string[]>;
  
  constructor(errors: Record<string, string[]>, message = 'Validation Error') {
    super(message, 400);
    this.errors = errors;
  }
}

export const errorHandler = (err: any, req: any, res: any, next: any) => {
  // Default to 500 if status code is not set
  const statusCode = err.statusCode || 500;
  
  // Log the error for debugging
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}`, {
    statusCode,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    ...(err.errors && { errors: err.errors }),
  });
  
  // Don't leak error details in production for non-operational errors
  if (!err.isOperational && process.env.NODE_ENV === 'production') {
    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong!',
    });
  }
  
  // Return the error response
  res.status(statusCode).json({
    status: statusCode >= 500 ? 'error' : 'fail',
    message: err.message,
    ...(process.env.NODE_ENV !== 'production' && {
      stack: err.stack,
      ...(err.errors && { errors: err.errors }),
    }),
  });
};

export const notFoundHandler = (req: any, res: any, next: any) => {
  next(new NotFoundError(`Can't find ${req.originalUrl} on this server!`));
};
