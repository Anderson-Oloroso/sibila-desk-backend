import { AppError } from './app.error.js';
export class ValidationError extends AppError {
  constructor(message = 'La validación falló', details = null) {
    super(message, 400, details);
  }
}