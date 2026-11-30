import express from 'express';
import { SwaggerConfig } from './config/swagger.config.js';

export class AppServer {
  #app;
  #container;
  #swaggerConfig;

  constructor(container) {
    this.#app = express();
    this.#container = container;
    this.#swaggerConfig = new SwaggerConfig(this.#container.config.get('APP_VERSION'));
    this.#setupMiddlewares();
    this.#setupRoutes();
    this.#setupErrorHandling();
  }

  #setupMiddlewares() {
    const security = this.#container.securityMiddleware;

    this.#app.use(security.helmet());
    this.#app.use(security.cors());
    this.#app.use(security.globalRateLimiter());
    this.#app.use(express.json({ limit: '10mb' }));
    this.#app.use(express.urlencoded({ extended: true }));
  }

  #setupRoutes() {
    this.#app.use('/api/docs', this.#swaggerConfig.serve(), this.#swaggerConfig.setup());

    this.#app.get('/api/v1/health', (req, res) => {
      res.status(200).json({
        status: 'ok',
        service: 'sibila-desk-backend',
        version: this.#container.config.get('APP_VERSION') || '0.2.0',
        timestamp: new Date().toISOString()
      });
    });

    this.#app.use('/api/v1', this.#container.mainRouter.router);
  }

  #setupErrorHandling() {
    this.#app.use(this.#container.errorMiddleware.handle());
  }

  start(port) {
    return this.#app.listen(port, () => {
      this.#container.logger.info(`Servidor Sibila Desk ejecutándose en http://localhost:${port}`);
      this.#container.logger.info(`Documentación interactiva disponible en http://localhost:${port}/api/docs`);
    });
  }

  get app() {
    return this.#app;
  }
}