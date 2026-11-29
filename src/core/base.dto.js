export class BaseDto {
  constructor() {
    if (new.target === BaseDto) {
      throw new TypeError('No se pueden crear instancias de la base padre BaseDto');
    }
  }

  toJSON() {
    throw new Error('El metodo toJSON() tiene que ser implementada en todas las clases derivadas');
  }
}