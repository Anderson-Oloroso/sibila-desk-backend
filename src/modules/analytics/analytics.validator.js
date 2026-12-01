import { query } from 'express-validator';
import { ValidationMiddleware } from '../../middlewares/validation.middleware.js';

export class AnalyticsValidator {
  static filterRules() {
    return [
      query('startDate')
        .optional()
        .isISO8601().withMessage('startDate debe tener formato de fecha ISO 8601 valido (YYYY-MM-DD)'),
      query('endDate')
        .optional()
        .isISO8601().withMessage('endDate debe tener formato de fecha ISO 8601 valido (YYYY-MM-DD)')
        .custom((endDate, { req }) => {
          if (req.query.startDate && new Date(endDate) < new Date(req.query.startDate)) {
            throw new Error('endDate no puede ser anterior a startDate');
          }
          return true;
        }),
      query('categoryId')
        .optional()
        .isInt({ min: 1 }).withMessage('categoryId debe ser un entero positivo'),
      query('priorityId')
        .optional()
        .isInt({ min: 1 }).withMessage('priorityId debe ser un entero positivo'),
      query('granularity')
        .optional()
        .trim()
        .toLowerCase()
        .isIn(['daily', 'weekly']).withMessage('granularity debe ser daily o weekly'),
      ValidationMiddleware.validate
    ];
  }
}
