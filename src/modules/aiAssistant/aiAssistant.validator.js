import { body, param } from 'express-validator';
import { ValidationMiddleware } from '../../middlewares/validation.middleware.js';

export class AiAssistantValidator {
  static chatRules() {
    return [
      body('title')
        .optional()
        .isString().withMessage('El titulo debe ser una cadena de texto')
        .trim()
        .isLength({ max: 180 }).withMessage('El titulo no puede exceder 180 caracteres'),
      body('description')
        .custom((value, { req }) => {
          const text = value !== undefined ? value : req.body?.question;
          if (typeof text !== 'string' || text.trim().length === 0) {
            throw new Error('La descripcion del problema es obligatoria y no puede estar vacia');
          }
          return true;
        }),
      body('categoryCode')
        .optional()
        .isString().withMessage('categoryCode debe ser una cadena de texto')
        .trim(),
      body('topK')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('topK debe ser un entero entre 1 y 5'),
      ValidationMiddleware.validate
    ];
  }

  static assistRules() {
    return [
      param('id')
        .isInt({ min: 1 }).withMessage('El identificador del incidente no es valido'),
      body('title')
        .optional()
        .isString().withMessage('El titulo debe ser una cadena de texto')
        .trim()
        .isLength({ max: 180 }).withMessage('El titulo no puede exceder 180 caracteres'),
      body('description')
        .custom((value, { req }) => {
          const text = value !== undefined ? value : req.body?.question;
          if (typeof text !== 'string' || text.trim().length === 0) {
            throw new Error('La descripcion del incidente es obligatoria y no puede estar vacia');
          }
          return true;
        }),
      body('categoryCode')
        .optional()
        .isString().withMessage('categoryCode debe ser una cadena de texto')
        .trim(),
      body('topK')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('topK debe ser un entero entre 1 y 5'),
      ValidationMiddleware.validate
    ];
  }

  static historyRules() {
    return [
      param('id')
        .isInt({ min: 1 }).withMessage('El identificador del incidente no es valido'),
      ValidationMiddleware.validate
    ];
  }

  static ratingRules() {
    return [
      param('id')
        .isInt({ min: 1 }).withMessage('El identificador de la respuesta IA no es valido'),
      body('score')
        .notEmpty().withMessage('La calificacion es obligatoria')
        .isInt({ min: 1, max: 5 }).withMessage('La calificacion debe ser un entero entre 1 y 5'),
      body('comment')
        .optional({ nullable: true })
        .isString().withMessage('El comentario debe ser una cadena de texto')
        .trim()
        .isLength({ max: 1000 }).withMessage('El comentario no puede exceder 1000 caracteres'),
      ValidationMiddleware.validate
    ];
  }
}
