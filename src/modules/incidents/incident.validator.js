import { body, query, param } from 'express-validator';
import { ValidationMiddleware } from '../../middlewares/validation.middleware.js';

export class IncidentValidator {
  static createRules() {
    return [
      body('title')
        .trim()
        .notEmpty().withMessage('El titulo del incidente es obligatorio')
        .isLength({ min: 5, max: 180 }).withMessage('El titulo debe contener entre 5 y 180 caracteres'),
      body('description')
        .trim()
        .notEmpty().withMessage('La descripcion detallada del incidente es obligatoria')
        .isLength({ min: 10 }).withMessage('La descripcion debe tener al menos 10 caracteres'),
      body('categoryId')
        .notEmpty().withMessage('La categoria es obligatoria')
        .isInt({ min: 1 }).withMessage('El identificador de categoria no es valido'),
      body('priorityId')
        .notEmpty().withMessage('La prioridad es obligatoria')
        .isInt({ min: 1 }).withMessage('El identificador de prioridad no es valido'),
      ValidationMiddleware.validate
    ];
  }

  static updateStatusRules() {
    return [
      param('id').isInt({ min: 1 }).withMessage('El identificador de incidente no es valido'),
      body('statusId')
        .notEmpty().withMessage('El nuevo estado es obligatorio')
        .isInt({ min: 1, max: 4 }).withMessage('El estado debe ser 1 (OPEN), 2 (IN_PROGRESS), 3 (RESOLVED) o 4 (CLOSED)'),
      ValidationMiddleware.validate
    ];
  }

  static queryFilterRules() {
    return [
      query('page').optional().isInt({ min: 1 }).withMessage('La pagina debe ser un entero positivo'),
      query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('El limite debe estar entre 1 y 100'),
      query('categoryId').optional().isInt({ min: 1 }),
      query('priorityId').optional().isInt({ min: 1 }),
      query('statusId').optional().isInt({ min: 1 }),
      query('startDate').optional().isISO8601().withMessage('La fecha de inicio debe tener formato ISO8601 valido'),
      query('endDate').optional().isISO8601().withMessage('La fecha final debe tener formato ISO8601 valido'),
      ValidationMiddleware.validate
    ];
  }
}