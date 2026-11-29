import { AppError } from './app.error.js';
export class ConflictError extends AppError {
  constructor(message = 'Resource already exists or state conflict') {
    super(message, 409);
  }
}