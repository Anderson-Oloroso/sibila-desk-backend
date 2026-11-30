import { ErrorFactory } from '../errors/error.factory.js';

export class ErrorMiddleware {
  #logger;

  constructor(logger) {
    this.#logger = logger;
  }

  handle() {
    return (err, req, res, next) => {
      const appError = ErrorFactory.createFrom(err);

      if (appError.statusCode >= 500) {
        this.#logger.error(`[Error del Servidor] ${req.method} ${req.originalUrl}: ${err.message}`, {
          stack: err.stack,
          body: req.body,
          params: req.params,
          query: req.query
        });
      } else {
        this.#logger.warn(`[Advertencia Operacional] ${req.method} ${req.originalUrl}: ${appError.message}`, {
          statusCode: appError.statusCode,
          details: appError.details
        });
      }

      // Respuesta limpia al cliente
      res.status(appError.statusCode).json(appError.toJSON());
    };
  }
}