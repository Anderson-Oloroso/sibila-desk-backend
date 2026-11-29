import { AppError } from './app.error.js';
export class UnauthorizedError extends AppError {
  constructor(message = 'Autentificación requerida o credenciales inválidos') {
    super(message, 401);
  }
}