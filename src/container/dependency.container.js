import { AppConfig } from '../config/app.config.js';
import { DatabaseConnection } from '../config/database.connection.js';
import { AppLogger } from '../core/app.logger.js';

import { SecurityMiddleware } from '../middlewares/security.middleware.js';
import { AuthMiddleware } from '../middlewares/auth.middleware.js';
import { ErrorMiddleware } from '../middlewares/error.middleware.js';

import { PasswordService } from '../modules/auth/password.service.js';
import { TokenService } from '../modules/auth/token.service.js';
import { UserRepository } from '../modules/auth/user.repository.js';
import { AuthService } from '../modules/auth/auth.service.js';
import { AuthController } from '../modules/auth/auth.controller.js';
import { AuthRouter } from '../routers/auth.router.js';

import { CatalogRepository } from '../modules/catalogs/catalog.repository.js';
import { CatalogService } from '../modules/catalogs/catalog.service.js';
import { CatalogController } from '../modules/catalogs/catalog.controller.js';
import { CatalogRouter } from '../routers/catalog.router.js';

import { MainRouter } from '../routers/index.js';

export class DependencyContainer {
  static #instance = null;

  #config;
  #database;
  #logger;
  #securityMiddleware;
  #authMiddleware;
  #errorMiddleware;
  #mainRouter;

  constructor() {
    if (DependencyContainer.#instance) {
      return DependencyContainer.#instance;
    }

    this.#initialize();
    DependencyContainer.#instance = this;
  }

  static getInstance() {
    if (!DependencyContainer.#instance) {
      DependencyContainer.#instance = new DependencyContainer();
    }
    return DependencyContainer.#instance;
  }

  #initialize() {
    this.#config = AppConfig.getInstance();
    this.#database = DatabaseConnection.getInstance();
    this.#logger = new AppLogger();

    this.#securityMiddleware = new SecurityMiddleware(this.#config.get('CORS_ORIGIN'));
    this.#errorMiddleware = new ErrorMiddleware(this.#logger);

    const pool = this.#database.pool;
    const userRepository = new UserRepository(pool);
    const passwordService = new PasswordService(10);
    const tokenService = new TokenService(
      this.#config.get('JWT_SECRET'),
      this.#config.get('JWT_EXPIRES_IN')
    );

    this.#authMiddleware = new AuthMiddleware(tokenService, userRepository);

    const authService = new AuthService(userRepository, passwordService, tokenService);
    const authController = new AuthController(authService);
    const authRouter = new AuthRouter(authController, this.#authMiddleware, this.#securityMiddleware);

    const catalogRepository = new CatalogRepository(pool);
    const catalogService = new CatalogService(catalogRepository);
    const catalogController = new CatalogController(catalogService);
    const catalogRouter = new CatalogRouter(catalogController);

    this.#mainRouter = new MainRouter({
      authRouter,
      catalogRouter
    });
  }

  get config() { return this.#config; }
  get database() { return this.#database; }
  get logger() { return this.#logger; }
  get securityMiddleware() { return this.#securityMiddleware; }
  get authMiddleware() { return this.#authMiddleware; }
  get errorMiddleware() { return this.#errorMiddleware; }
  get mainRouter() { return this.#mainRouter; }
}