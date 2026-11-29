import { validationResult } from 'express-validator';
import { ValidationError } from '../errors/validation.error.js';

export class ValidationMiddleware {
  static validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value
      }));
      return next(new ValidationError('La solicitud contiene datos invalidos o incompletos', formattedErrors));
    }
    next();
  }
}