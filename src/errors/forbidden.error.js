import { AppError } from './app.error.js';
export class ForbiddenError extends AppError {
  constructor(message = 'Acceso denegado al actual area o rol') {
    super(message, 403);
  }
}