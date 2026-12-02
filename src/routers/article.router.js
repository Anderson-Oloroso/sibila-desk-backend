import { BaseRouter } from '../core/base.router.js';
import { ArticleValidator } from '../modules/knowledge/article.validator.js';

export class ArticleRouter extends BaseRouter {
  #articleController;
  #authMiddleware;

  constructor(articleController, authMiddleware) {
    super();
    this.#articleController = articleController;
    this.#authMiddleware = authMiddleware;
    this.initRoutes();
  }

  initRoutes() {
    this.router.use(this.#authMiddleware.authenticate());

    this.router.get('/', ArticleValidator.queryRules(), this.#articleController.getArticles);
    this.router.get('/qdrant-audit', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD'), this.#articleController.auditQdrant);
    this.router.get('/:id', this.#articleController.getArticleById);
    this.router.post( '/', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH'), ArticleValidator.createRules(), this.#articleController.createArticle );
    this.router.put( '/:id', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH'), this.#articleController.updateArticle );
    this.router.patch( '/:id/status', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD'), ArticleValidator.toggleStateRules(), this.#articleController.toggleState );
    this.router.post( '/sync-qdrant', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD'), this.#articleController.syncQdrant);
  }
}