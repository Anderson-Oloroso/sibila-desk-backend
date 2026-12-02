import { body } from 'express-validator';
import { ValidationMiddleware } from '../../middlewares/validation.middleware.js';

export class AuthValidator {
  static loginRules() {
    return [
      body('email')
        .notEmpty().withMessage('El correo electronico es requerido')
        .isEmail().withMessage('El formato del correo electronico no es valido')
        .normalizeEmail(),
      body('password')
        .notEmpty().withMessage('La contrasena es requerida'),
      ValidationMiddleware.validate
    ];
  }

  static registerRules() {
    return [
      body('fullName')
        .trim()
        .notEmpty().withMessage('El nombre completo es requerido')
        .isLength({ min: 3, max: 120 }).withMessage('El nombre debe tener entre 3 y 120 caracteres'),
      body('email')
        .notEmpty().withMessage('El correo electronico es requerido')
        .isEmail().withMessage('El formato del correo electronico no es valido')
        .normalizeEmail(),
      body('password')
        .notEmpty().withMessage('La contrasena es requerida')
        .isLength({ min: 8 }).withMessage('La contrasena debe contener al menos 8 caracteres'),
      body('areaId')
        .notEmpty().withMessage('El area es requerida')
        .isInt({ min: 1 }).withMessage('El identificador de area no es valido'),
      body('roleId')
        .notEmpty().withMessage('El rol es requerido')
        .isInt({ min: 1 }).withMessage('El identificador de rol no es valido'),
      ValidationMiddleware.validate
    ];
  }
}