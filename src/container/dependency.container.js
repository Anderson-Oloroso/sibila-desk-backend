import { AppConfig } from '../config/app.config.js';
import { DatabaseConnection } from '../config/database.connection.js';
import { AppLogger } from '../core/app.logger.js';

import { SecurityMiddleware } from '../middlewares/security.middleware.js';
import { AuthMiddleware } from '../middlewares/auth.middleware.js';
import { ErrorMiddleware } from '../middlewares/error.middleware.js';

import { PasswordService } from '../modules/auth/password.service.js';
import { TokenService } from '../modules/auth/token.service.js';
import { UserRepository } from '../modules/auth/user.repository.js';
import { AuthService } from '../modules/auth/auth.service.js';
import { AuthController } from '../modules/auth/auth.controller.js';
import { AuthRouter } from '../routers/auth.router.js';

import { CatalogRepository } from '../modules/catalogs/catalog.repository.js';
import { CatalogService } from '../modules/catalogs/catalog.service.js';
import { CatalogController } from '../modules/catalogs/catalog.controller.js';
import { CatalogRouter } from '../routers/catalog.router.js';

import { N8nWebhookAdapter } from '../adapters/n8nWebhook.adapter.js';
import { QdrantSyncAdapter } from '../adapters/qdrantSync.adapter.js';
import { IncidentRepository } from '../modules/incidents/incident.repository.js';
import { IncidentService } from '../modules/incidents/incident.service.js';
import { IncidentController } from '../modules/incidents/incident.controller.js';
import { IncidentRouter } from '../routers/incident.router.js';

import { ArticleRepository } from '../modules/knowledge/article.repository.js';
import { ArticleService } from '../modules/knowledge/article.service.js';
import { ArticleController } from '../modules/knowledge/article.controller.js';
import { ArticleRouter } from '../routers/article.router.js';

import { AiQueryRepository } from '../modules/aiAssistant/aiQuery.repository.js';
import { AiResponseRepository } from '../modules/aiAssistant/aiResponse.repository.js';
import { RatingRepository } from '../modules/aiAssistant/rating.repository.js';
import { AiAssistantService } from '../modules/aiAssistant/aiAssistant.service.js';
import { AiAssistantController } from '../modules/aiAssistant/aiAssistant.controller.js';
import { AiAssistantRouter } from '../routers/aiAssistant.router.js';

import { PeriodTotalStrategy } from '../strategies/periodTotal.strategy.js';
import { CategoryStatsStrategy } from '../strategies/categoryStats.strategy.js';
import { TemporalTrendStrategy } from '../strategies/temporalTrend.strategy.js';
import { ResolutionRateStrategy } from '../strategies/resolutionRate.strategy.js';
import { AvgResolutionTimeStrategy } from '../strategies/avgResolutionTime.strategy.js';
import { TopCategoryStrategy } from '../strategies/topCategory.strategy.js';
import { PriorityStatsStrategy } from '../strategies/priorityStats.strategy.js';
import { AnalyticsRepository } from '../modules/analytics/analytics.repository.js';
import { AnalyticsService } from '../modules/analytics/analytics.service.js';
import { AnalyticsController } from '../modules/analytics/analytics.controller.js';
import { AnalyticsRouter } from '../routers/analytics.router.js';

import { MainRouter } from '../routers/index.js';

export class DependencyContainer {
  static #instance = null;

  #config;
  #database;
  #logger;
  #securityMiddleware;
  #authMiddleware;
  #errorMiddleware;
  #qdrantSyncAdapter;
  #mainRouter;

  constructor() {
    if (DependencyContainer.#instance) {
      return DependencyContainer.#instance;
    }

    this.#initialize();
    DependencyContainer.#instance = this;
  }

  static getInstance() {
    if (!DependencyContainer.#instance) {
      DependencyContainer.#instance = new DependencyContainer();
    }
    return DependencyContainer.#instance;
  }

  #initialize() {
    this.#config = AppConfig.getInstance();
    this.#database = DatabaseConnection.getInstance();
    this.#logger = new AppLogger();

    this.#securityMiddleware = new SecurityMiddleware(this.#config.get('CORS_ORIGIN'));
    this.#errorMiddleware = new ErrorMiddleware(this.#logger);

    const pool = this.#database.pool;
    const userRepository = new UserRepository(pool);
    const passwordService = new PasswordService(10);
    const tokenService = new TokenService(
      this.#config.get('JWT_SECRET'),
      this.#config.get('JWT_EXPIRES_IN')
    );

    this.#authMiddleware = new AuthMiddleware(tokenService, userRepository);

    const authService = new AuthService(userRepository, passwordService, tokenService);
    const authController = new AuthController(authService);
    const authRouter = new AuthRouter(authController, this.#authMiddleware, this.#securityMiddleware);

    const catalogRepository = new CatalogRepository(pool);
    const catalogService = new CatalogService(catalogRepository);
    const catalogController = new CatalogController(catalogService);
    const catalogRouter = new CatalogRouter(catalogController);

    const n8nAdapter = new N8nWebhookAdapter({
      baseUrl: this.#config.get('N8N_BASE_URL'),
      indexWebhookPath: this.#config.get('N8N_INDEX_WEBHOOK_PATH'),
      ragWebhookPath: this.#config.get('N8N_RAG_WEBHOOK_PATH'),
      internalKey: this.#config.get('SIBILA_INTERNAL_KEY')
    });

    this.#qdrantSyncAdapter = new QdrantSyncAdapter({
      url: this.#config.get('QDRANT_URL'),
      apiKey: this.#config.get('QDRANT_API_KEY'),
      collectionName: this.#config.get('QDRANT_COLLECTION')
    });

    const incidentRepository = new IncidentRepository(pool);
    const incidentService = new IncidentService(incidentRepository);
    const incidentController = new IncidentController(incidentService);
    const incidentRouter = new IncidentRouter(incidentController, this.#authMiddleware);

    const articleRepository = new ArticleRepository(pool);
    const articleService = new ArticleService(articleRepository, n8nAdapter, this.#qdrantSyncAdapter);
    const articleController = new ArticleController(articleService);
    const articleRouter = new ArticleRouter(articleController, this.#authMiddleware);

    const aiQueryRepository = new AiQueryRepository(pool);
    const aiResponseRepository = new AiResponseRepository(pool);
    const ratingRepository = new RatingRepository(pool);
    const aiAssistantService = new AiAssistantService({
      incidentRepository,
      aiQueryRepository,
      aiResponseRepository,
      ratingRepository,
      n8nAdapter,
      defaultThreshold: Number(this.#config.get('RAG_SIMILARITY_THRESHOLD') || 0.65)
    });
    const aiAssistantController = new AiAssistantController(aiAssistantService);
    const aiAssistantRouter = new AiAssistantRouter(
      aiAssistantController,
      this.#authMiddleware,
      this.#securityMiddleware
    );

    const analyticsRouter = this.#buildAnalyticsRouter(pool);

    this.#mainRouter = new MainRouter({
      authRouter,
      catalogRouter,
      incidentRouter,
      articleRouter,
      aiAssistantRouter,
      analyticsRouter
    });
  }

  #buildAnalyticsRouter(pool) {
    const analyticsRepository = new AnalyticsRepository(pool);
    const temporalTrendStrategy = new TemporalTrendStrategy(analyticsRepository);
    const analyticsStrategies = [
      new PeriodTotalStrategy(analyticsRepository),
      new CategoryStatsStrategy(analyticsRepository),
      temporalTrendStrategy,
      new ResolutionRateStrategy(analyticsRepository),
      new AvgResolutionTimeStrategy(analyticsRepository),
      new TopCategoryStrategy(analyticsRepository),
      new PriorityStatsStrategy(analyticsRepository)
    ];
    const analyticsService = new AnalyticsService({
      analyticsRepository,
      strategies: analyticsStrategies,
      trendStrategy: temporalTrendStrategy
    });
    const analyticsController = new AnalyticsController(analyticsService);
    return new AnalyticsRouter(analyticsController, this.#authMiddleware);
  }

  get config() { return this.#config; }
  get database() { return this.#database; }
  get logger() { return this.#logger; }
  get securityMiddleware() { return this.#securityMiddleware; }
  get authMiddleware() { return this.#authMiddleware; }
  get errorMiddleware() { return this.#errorMiddleware; }
  get qdrantSyncAdapter() { return this.#qdrantSyncAdapter; }
  get mainRouter() { return this.#mainRouter; }
}