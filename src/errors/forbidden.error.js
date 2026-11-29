import { AppError } from './app.error.js';
export class ForbiddenError extends AppError {
  constructor(message = 'Access forbidden for current role or area') {
    super(message, 403);
  }
}