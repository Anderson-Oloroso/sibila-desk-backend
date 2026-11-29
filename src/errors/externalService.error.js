import { AppError } from './app.error.js';
export class ExternalServiceError extends AppError {
  constructor(message = 'Servicio externo de comunicación falló', statusCode = 502, details = null) {
    super(message, statusCode, details);
  }
}