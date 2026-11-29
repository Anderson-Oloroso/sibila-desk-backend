import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

export class SecurityMiddleware {
  #corsOrigin;

  constructor(corsOrigin = 'http://localhost:8080') {
    this.#corsOrigin = corsOrigin;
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
        // Permitir solicitudes sin origen (como curl o Postman/Bruno) o que coincidan con la whitelist
        if (!origin || origin === this.#corsOrigin) {
          return callback(null, true);
        }
        callback(new Error('Bloqueado por politica de CORS: Origen no autorizado'));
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