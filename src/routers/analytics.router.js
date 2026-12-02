import { BaseRouter } from '../core/base.router.js';
import { AnalyticsValidator } from '../modules/analytics/analytics.validator.js';

export class AnalyticsRouter extends BaseRouter {
  #analyticsController;
  #authMiddleware;

  constructor(analyticsController, authMiddleware) {
    super();
    this.#analyticsController = analyticsController;
    this.#authMiddleware = authMiddleware;
    this.initRoutes();
  }

  initRoutes() {
    this.router.use(this.#authMiddleware.authenticate());
    this.router.use(this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH'));

    this.router.get('/summary', AnalyticsValidator.filterRules(), this.#analyticsController.getSummary);
    this.router.get('/trend', AnalyticsValidator.filterRules(), this.#analyticsController.getTrend);
  }
}
