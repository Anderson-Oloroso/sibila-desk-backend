import { AppError } from './app.error.js';
import { ConflictError } from './conflict.error.js';
import { UnauthorizedError } from './unauthorized.error.js';
import { ValidationError } from './validation.error.js';
import { ExternalServiceError } from './externalService.error.js';

export class ErrorFactory {
  static createFrom(error) {
    if (error instanceof AppError) {
      return error;
    }

    // MySQL Duplicate Entry (ER_DUP_ENTRY / 1062)
    if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
      return new ConflictError('A record with the same unique identifier already exists');
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
      return new UnauthorizedError('Invalid authorization token');
    }
    if (error.name === 'TokenExpiredError') {
      return new UnauthorizedError('Authorization token has expired');
    }

    // Fallback: Generic Server Error (sin filtrar stack traces al cliente)
    return new AppError('An unexpected internal server error occurred', 500);
  }
}