import { AppError } from './app.error.js';
export class ExternalServiceError extends AppError {
  constructor(message = 'External service communication failed', statusCode = 502, details = null) {
    super(message, statusCode, details);
  }
}