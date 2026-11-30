import { Router } from 'express';

export class BaseRouter {
  #router;

  constructor() {
    if (new.target === BaseRouter) {
      throw new TypeError('No se puede crear instancias de la clase padre BaseRouter');
    }
    this.#router = Router();
  }

  initRoutes() {
    throw new Error('Metodo initRoutes() tiene que ser implementado en todas las clases derivadas');
  }

  get router() {
    return this.#router;
  }
}