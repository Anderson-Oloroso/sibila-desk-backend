import { BaseRouter } from '../core/base.router.js';

export class CatalogRouter extends BaseRouter {
  #catalogController;

  constructor(catalogController) {
    super();
    this.#catalogController = catalogController;
    this.initiRoutes();
  }

  initiRoutes() {
    this.router.get('/', this.#catalogController.getCatalogs);
  }
}