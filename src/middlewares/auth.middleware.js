import { UnauthorizedError } from '../errors/unauthorized.error.js';
import { ForbiddenError } from '../errors/forbidden.error.js';

export class AuthMiddleware {
  #tokenService;
  #userRepository;

  constructor(tokenService, userRepository) {
    this.#tokenService = tokenService;
    this.#userRepository = userRepository;
  }

  authenticate() {
    return async (req, res, next) => {
      try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          throw new UnauthorizedError('Se requiere un token de autorizacion valido en la cabecera');
        }

        const token = authHeader.split(' ')[1];
        const payload = this.#tokenService.verify(token);

        const user = await this.#userRepository.findById(payload.sub);
        if (!user || !user.is_active) {
          throw new UnauthorizedError('La cuenta de usuario no existe o se encuentra inactiva');
        }

        req.user = {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          roleCode: user.role_code,
          roleId: user.role_id,
          areaId: user.area_id,
          areaCode: user.area_code
        };

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user || !allowedRoles.includes(req.user.roleCode)) {
        return next(
          new ForbiddenError('No tienes los permisos necesarios para realizar esta accion con tu rol actual')
        );
      }
      next();
    };
  }

  authorizeAreas() {
    return (req, res, next) => {
      if (!req.user) {
        return next(new UnauthorizedError('Usuario no autenticado'));
      }

      if (['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH'].includes(req.user.roleCode)) {
        return next();
      }

      req.areaFilter = req.user.areaId;
      next();
    };
  }
}