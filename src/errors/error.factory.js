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
      return new ConflictError('Un registro con el mismo unico identificador ya existe');
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
      return new UnauthorizedError('Token de autorizacion inválido');
    }
    if (error.name === 'TokenExpiredError') {
      return new UnauthorizedError('El token de autorizacion ya expiró');
    }
    
    // Fallback: Generic Server Error (sin filtrar stack traces al cliente)
    return new AppError('Error interno del servidor', 500);
  }
}