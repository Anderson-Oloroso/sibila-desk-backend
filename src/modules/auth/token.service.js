import jwt from 'jsonwebtoken';
export class TokenService {
  #secret;
  #expiresIn;

  constructor(secret, expiresIn = '8h') {
    if (!secret) {
      throw new Error('JWT_SECRET es requerido para inicializar TokenService');
    }
    this.#secret = secret;
    this.#expiresIn = expiresIn;
  }

  sign(payload) {
    return jwt.sign(payload, this.#secret, {
      expiresIn: this.#expiresIn,
      algorithm: 'HS256'
    });
  }

  verify(token) {
    return jwt.verify(token, this.#secret, {
      algorithms: ['HS256']
    });
  }
}