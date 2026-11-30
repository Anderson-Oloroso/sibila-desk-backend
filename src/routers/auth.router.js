import { BaseRouter } from '../core/base.router.js';
import { AuthValidator } from '../modules/auth/auth.validator.js';

export class AuthRouter extends BaseRouter {
  #authController;
  #authMiddleware;
  #securityMiddleware;

  constructor(authController, authMiddleware, securityMiddleware) {
    super();
    this.#authController = authController;
    this.#authMiddleware = authMiddleware;
    this.#securityMiddleware = securityMiddleware;
    this.initiRoutes();
  }

  initiRoutes() {
    this.router.post( '/login', this.#securityMiddleware.loginRateLimiter(), AuthValidator.loginRules(), this.#authController.login );
    this.router.post( '/register', this.#authMiddleware.authenticate(), this.#authMiddleware.authorizeRoles('ADMIN'), AuthValidator.registerRules(), this.#authController.register );
    this.router.get( '/me', this.#authMiddleware.authenticate(), this.#authController.me );
  }
}