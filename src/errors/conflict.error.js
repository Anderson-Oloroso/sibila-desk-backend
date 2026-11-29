import { AppError } from './app.error.js';
export class ConflictError extends AppError {
  constructor(message = 'El recurso ya existe o tiene un estado conflictivo') {
    super(message, 409);
  }
}