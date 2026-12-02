import { BaseController } from '../../core/base.controller.js';

export class CatalogController extends BaseController {
  #catalogService;

  constructor(catalogService) {
    super();
    this.#catalogService = catalogService;
    this.getCatalogs = this.getCatalogs.bind(this);
  }

  async getCatalogs (req, res, next) {
    try {
      const catalogs = await this.#catalogService.getCatalogs();
      return this.ok(res, catalogs, 'Catalogos del sistema recuperados exitosamente');
    } catch (error) {
      next(error);
    }
  };
}