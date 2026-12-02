export class BaseService {
  constructor() {
    if (new.target === BaseService) {
      throw new TypeError('No se pueden crear instancias de la clase padre BaseService');
    }
  }
}