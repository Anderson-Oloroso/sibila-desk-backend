import { BaseRouter } from '../core/base.router.js';
import { AiAssistantValidator } from '../modules/aiAssistant/aiAssistant.validator.js';

export class AiAssistantRouter extends BaseRouter {
  #aiAssistantController;
  #authMiddleware;
  #securityMiddleware;

  constructor(aiAssistantController, authMiddleware, securityMiddleware) {
    super();
    this.#aiAssistantController = aiAssistantController;
    this.#authMiddleware = authMiddleware;
    this.#securityMiddleware = securityMiddleware;
    this.initRoutes();
  }

  initRoutes() {
    const tiRoles = this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH');

    this.router.post(
      '/ai-assistant/chat',
      this.#authMiddleware.authenticate(),
      this.#securityMiddleware.ragRateLimiter(),
      AiAssistantValidator.chatRules(),
      this.#aiAssistantController.chatAssist
    );

    this.router.post(
      '/incidents/:id/assist',
      this.#authMiddleware.authenticate(),
      tiRoles,
      this.#securityMiddleware.ragRateLimiter(),
      AiAssistantValidator.assistRules(),
      this.#aiAssistantController.requestAssistance
    );

    this.router.get(
      '/incidents/:id/assists',
      this.#authMiddleware.authenticate(),
      tiRoles,
      AiAssistantValidator.historyRules(),
      this.#aiAssistantController.getIncidentHistory
    );

    this.router.post(
      '/ai-responses/:id/rating',
      this.#authMiddleware.authenticate(),
      tiRoles,
      AiAssistantValidator.ratingRules(),
      this.#aiAssistantController.rateResponse
    );
  }
}
