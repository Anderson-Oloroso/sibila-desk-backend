import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

export class SecurityMiddleware {
  #allowedOrigins;

  constructor(corsOrigin = 'http://localhost:8080') {
    const rawOrigins = typeof corsOrigin === 'string'
      ? corsOrigin.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

    const normalizedOrigins = rawOrigins.map((originStr) => {
      try {
        return new URL(originStr).origin;
      } catch {
        return originStr.replace(/\/+$/, '');
      }
    });

    this.#allowedOrigins = Array.from(new Set([
      ...normalizedOrigins,
      'http://localhost:3000',
      'http://localhost:8080',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:8080'
    ]));
  }

  helmet() {
    return helmet({
      contentSecurityPolicy: false, // Permitido para facilitar Swagger UI en /api/docs
      crossOriginEmbedderPolicy: false
    });
  }

  cors() {
    return cors({
      origin: (origin, callback) => {
        // Permitir solicitudes sin origen (curl, Postman, Bruno, o navegacion directa en navegador)
        if (!origin) {
          return callback(null, true);
        }

        let requestOrigin = origin;
        try {
          requestOrigin = new URL(origin).origin;
        } catch {
          requestOrigin = origin.replace(/\/+$/, '');
        }

        if (this.#allowedOrigins.includes(requestOrigin)) {
          return callback(null, true);
        }

        return callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-sibila-internal-key']
    });
  }

  globalRateLimiter() {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        statusCode: 429,
        error: 'TooManyRequests',
        message: 'Demasiadas solicitudes desde esta IP, por favor intenta nuevamente en 15 minutos'
      }
    });
  }

  loginRateLimiter() {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 10,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        statusCode: 429,
        error: 'TooManyRequests',
        message: 'Demasiados intentos fallidos de inicio de sesion. Cuenta o IP temporalmente bloqueada por 15 minutos'
      }
    });
  }

  ragRateLimiter() {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        statusCode: 429,
        error: 'TooManyRequests',
        message: 'Limite de consultas al Asistente de IA alcanzado, por favor espera antes de enviar otra consulta'
      }
    });
  }
}