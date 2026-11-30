import { BaseService } from '../../core/base.service.js';

export class CatalogService extends BaseService {
  #catalogRepository;

  constructor(catalogRepository) {
    super();
    this.#catalogRepository = catalogRepository;
  }

  async getCatalogs() {
    return await this.#catalogRepository.getAllActiveCatalogs();
  }
}