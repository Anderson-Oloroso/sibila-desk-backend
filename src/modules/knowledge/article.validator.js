import { body, query, param } from 'express-validator';
import { ValidationMiddleware } from '../../middlewares/validation.middleware.js';

export class ArticleValidator {
  static createRules() {
    return [
      body('title')
        .trim()
        .notEmpty().withMessage('El titulo del articulo es obligatorio')
        .isLength({ min: 5, max: 180 }).withMessage('El titulo debe tener entre 5 y 180 caracteres'),
      body('problem')
        .trim()
        .notEmpty().withMessage('La descripcion del problema es obligatoria'),
      body('symptoms')
        .trim()
        .notEmpty().withMessage('Los sintomas del problema son obligatorios'),
      body('cause')
        .trim()
        .notEmpty().withMessage('La causa raiz identificada es obligatoria'),
      body('solution')
        .trim()
        .notEmpty().withMessage('El procedimiento de solucion es obligatorio'),
      body('categoryId')
        .notEmpty().withMessage('La categoria es obligatoria')
        .isInt({ min: 1 }).withMessage('El identificador de categoria no es valido'),
      ValidationMiddleware.validate
    ];
  }

  static toggleStateRules() {
    return [
      param('id').isInt({ min: 1 }).withMessage('El identificador de articulo no es valido'),
      body('isActive').optional().isBoolean().withMessage('isActive debe ser un booleano'),
      body('isVerified').optional().isBoolean().withMessage('isVerified debe ser un booleano'),
      ValidationMiddleware.validate
    ];
  }

  static queryRules() {
    return [
      query('page').optional().isInt({ min: 1 }),
      query('limit').optional().isInt({ min: 1, max: 100 }),
      query('categoryId').optional().isInt({ min: 1 }),
      query('search').optional().trim(),
      ValidationMiddleware.validate
    ];
  }
}