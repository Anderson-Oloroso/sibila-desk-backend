export class AnalyticsStrategy {
  #repository;
  #key;

  constructor(repository, key) {
    if (new.target === AnalyticsStrategy) {
      throw new TypeError('No se puede instanciar directamente la clase abstracta AnalyticsStrategy');
    }
    if (!repository) {
      throw new Error('AnalyticsStrategy requiere una instancia de AnalyticsRepository');
    }
    this.#repository = repository;
    this.#key = key;
  }

  get repository() {
    return this.#repository;
  }

  get key() {
    return this.#key;
  }

  async execute(_filters) {
    throw new Error('El metodo execute(filters) debe ser implementado por cada estrategia KPI');
  }
}
