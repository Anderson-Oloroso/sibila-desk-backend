import { BaseRouter } from '../core/base.router.js';

export class MainRouter extends BaseRouter {
  #authRouter;
  #catalogRouter;
  #incidentRouter;
  #articleRouter;
  #aiAssistantRouter;
  #analyticsRouter;

  constructor({ authRouter, catalogRouter, incidentRouter = null, articleRouter = null, aiAssistantRouter = null, analyticsRouter = null }) {
    super();
    this.#authRouter = authRouter;
    this.#catalogRouter = catalogRouter;
    this.#incidentRouter = incidentRouter;
    this.#articleRouter = articleRouter;
    this.#aiAssistantRouter = aiAssistantRouter;
    this.#analyticsRouter = analyticsRouter;
    this.initiRoutes();
  }

  initiRoutes() {
    this.router.use('/auth', this.#authRouter.router);
    this.router.use('/catalogs', this.#catalogRouter.router);
    if (this.#incidentRouter) {
      this.router.use('/incidents', this.#incidentRouter.router);
    }
    if (this.#articleRouter) {
      this.router.use('/knowledge', this.#articleRouter.router);
    }
    if (this.#aiAssistantRouter) {
      this.router.use('/ai-assistant', this.#aiAssistantRouter.router);
    }
    if (this.#analyticsRouter) {
      this.router.use('/analytics', this.#analyticsRouter.router);
    }
  }
}