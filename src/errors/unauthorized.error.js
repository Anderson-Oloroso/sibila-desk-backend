import { AppError } from './app.error.js';
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required or invalid credentials') {
    super(message, 401);
  }
}