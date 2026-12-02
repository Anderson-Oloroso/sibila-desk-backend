# Changelog

All notable changes to `sibila-desk-backend` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Conversational RAG endpoint `POST /api/v1/ai-assistant/chat` (`AiAssistantValidator.chatRules`, `AiAssistantController.chatAssist`, `AiAssistantService.chatAssist`) enabling authenticated users across all roles to query Qdrant Cloud + Gemini 2.5 Flash directly in natural language while keeping `POST /api/v1/incidents/:id/assist` restricted to IT roles.

### Changed
- Calibrated `RAG_SIMILARITY_THRESHOLD` default and `.env.example` from `0.72` to `0.65` so natural-language Spanish queries align with English knowledge articles (`0.69-0.77`) while rejecting off-domain prompts (`<= 0.52`).

### Added
- Analytics SQL module (`US-06`, `RF06`): 7 verifiable SQL KPI queries in `database/dql/analytics.sql`, abstract `AnalyticsStrategy` and 7 concrete KPI strategies (`src/strategies/*`), `AnalyticsFilterDto`, `AnalyticsSummaryDto`, `AnalyticsRepository`, `AnalyticsService`, `AnalyticsController`, `AnalyticsValidator`, and `AnalyticsRouter` exposing `GET /api/v1/analytics/summary` and `GET /api/v1/analytics/trend`.
- RAG AI Assistant and Qdrant Cloud parity module (`US-13`, `RF05`, `RF08`): `QdrantSyncAdapter` (`src/adapters/qdrantSync.adapter.js`), `src/dtos/aiAssistant/*`, `AiQueryRepository`, `AiResponseRepository`, `RatingRepository`, `AiAssistantService`, `AiAssistantController`, `AiAssistantValidator`, `AiAssistantRouter` (`POST /api/v1/incidents/:id/assist`, `GET /api/v1/incidents/:id/assists`, `POST /api/v1/ai-responses/:id/rating`), and `GET /api/v1/knowledge/qdrant-audit`.
- Completed OpenAPI 3.0.3 documentation in `src/config/swagger.json` adding `Analytics` and `AI Assistant` tags and the 6 integrated endpoints (`GET /knowledge/qdrant-audit`, `GET /analytics/summary`, `GET /analytics/trend`, `POST /incidents/{id}/assist`, `GET /incidents/{id}/assists`, `POST /ai-responses/{id}/rating`).

### Fixed
- Restored `AnalyticsRouter` wiring via `#buildAnalyticsRouter(pool)` in `src/container/dependency.container.js` after merge resolution.
- Aligned REST endpoint paths, role permissions, and demo credentials in `README.md` with the implemented codebase and `seed.sql`.

## [0.2.0] - 2026-11-30

### Added
- Interactive OpenAPI 3.0.3 documentation endpoint exposed at `/api/docs` via `SwaggerConfig` class (`src/config/swagger.config.js`) and `swagger-ui-express` (`US-05`).
- OpenAPI specification file (`src/config/swagger.json`) fully documenting authentication tags, bearer JWT security scheme, request/response bodies, status codes and routes for Auth, Catalogs, Incidents, and Knowledge Base modules (`US-05`).
- Strict SemVer 2.0.0 validation class (`VersionValidator`) in `src/core/version.validator.js` with regex assertion and configuration synchronization guard (`US-05`).
- Automated version validation script `npm run validate:version` in `package.json` (`US-05`).

### Fixed
- Bound controller method context in `IncidentController` constructor (`this.updateIncidentStatus.bind(this)`), eliminating runtime `TypeError: argument handler must be a function` during router initialization (`US-05`).
- Enhanced `SecurityMiddleware.cors()` with multi-origin list parsing and URL normalization (`new URL(origin).origin`), resolving CORS blocking when executing API requests directly from Swagger UI (`:3000`) or frontend clients (`:8080`) (`US-05`).

### Changed
- Bumped project version to `0.2.0` across `package.json`, `AppConfig`, `.env.example`, `docker-compose.yml`, `swagger.json`, and `/api/v1/health` endpoint (`US-05`).

## [0.1.3] - 2026-11-30

### Added
- Incident management module (`RF01`) in `src/modules/incidents/`: `IncidentRepository` (with composite index query optimization), `IncidentService` (area isolation guard for `REQUESTER`), `IncidentValidator`, `IncidentController`, and `IncidentRouter` exposing `/api/v1/incidents` (`US-04`).
- Incident DTOs in `src/dtos/incidents/`: `CreateIncidentDto`, `UpdateIncidentDto`, `UpdateIncidentStatusDto`, and `IncidentResponseDto` (`US-04`).
- Technical knowledge base module (`RF02`) in `src/modules/knowledge/`: `ArticleRepository` (search and sync status queries), `ArticleService`, `ArticleValidator`, `ArticleController`, and `ArticleRouter` exposing `/api/v1/knowledge` with verification guards (`US-04`).
- Knowledge base DTOs in `src/dtos/knowledge/`: `CreateArticleDto`, `UpdateArticleDto`, `ToggleArticleStateDto`, and `ArticleResponseDto` (`US-04`).
- Webhook adapter (`N8nWebhookAdapter`) in `src/adapters/n8nWebhook.adapter.js` for asynchronous article indexing towards n8n Flow 1 and Qdrant Cloud Web (`US-04`).
- Core 100% OOP base architecture (`BaseController`, `BaseService`, `BaseRepository`, `BaseDto`, `BaseRouter`, `AppLogger` with secret redaction) in `src/core/` (`US-03`).
- Polymorphic application domain errors hierarchy (`AppError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `ExternalServiceError`) and `ErrorFactory` mapping MySQL/JWT exceptions without stack trace leakage (`US-03`).
- Transversal middleware layers in `src/middlewares/`: `SecurityMiddleware` (Helmet, CORS whitelist, global/login/RAG rate limiters), `AuthMiddleware` (JWT verification, active user check, role and area guards), `ValidationMiddleware` (`express-validator` evaluation), and `ErrorMiddleware` (structured JSON logging and responses) (`US-03`).
- Authentication DTOs (`login.dto.js`, `registerUser.dto.js`, `authSession.dto.js`) in `src/dtos/auth/` (`US-03`).
- Domain authentication module in `src/modules/auth/`: `PasswordService` (`bcrypt` cost 10), `TokenService` (`jsonwebtoken` HS256 claims), `UserRepository` (SQL queries with joins on `roles` and `areas`), `AuthValidator`, `AuthService`, and `AuthController` (`US-03`).
- System catalogs module in `src/modules/catalogs/` (`catalog.repository.js`, `catalog.service.js`, `catalog.controller.js`) and router (`src/routers/catalog.router.js`) exposing `GET /api/v1/catalogs` (`US-03`).
- OOP routing architecture in `src/routers/`: `auth.router.js`, `catalog.router.js`, and `index.js` (`MainRouter`) with prepared private slots for upcoming modules (`US-03`).
- Dependency injection container composition root (`src/container/dependency.container.js`) wiring singletons, repositories, services, controllers, and routers (`US-03`).
- Express application server class (`src/app.server.js`) and entrypoint (`src/server.js`) with native healthcheck (`/api/v1/health`) (`US-03`).
- Docker Compose production override (`docker-compose.prod.yml`) and native NPM scripts for container and development lifecycle (`US-03`).
- MySQL 8 InnoDB physical schema (`database/ddl/schema.sql`) with 6 catalog tables, 7 core/AI tables, `CHECK` constraints, foreign keys, 7 strategic indexes, and `CREATE TABLE IF NOT EXISTS` idempotency (`US-02`).
- Database routines (`database/ddl/routines.sql`) with 2 triggers (`trg_incidents_before_update_status`, `trg_articles_before_update_sync`), 3 stored procedures (`sp_get_analytics_summary`, `sp_close_ai_query`, `sp_mark_article_synced`), and `DROP ... IF EXISTS` idempotency (`US-02`).
- Official seed dataset (`database/dml/seed.sql`) with 6 catalogs, 10 users with `bcrypt` cost-10 password hashes, 25 verified knowledge articles (`sync_pending = 1`), and 150 coherent historical incidents (`US-02`).
- Database documentation, data dictionary, demo credentials, and validation queries in `database/README.md` (`US-02`).
- Ordered read-only SQL mounts (`01-schema.sql`, `02-routines.sql`, `03-seed.sql`) into `/docker-entrypoint-initdb.d/` in `docker-compose.yml` (`US-02`).

### Changed
- Refactored development reload in `Dockerfile` and `package.json` to use native Node 20+ `--watch`, removing `nodemon` dependency (`US-03`).
- Enhanced `package.json` with metadata: author, repository URL, issues tracker, and homepage (`US-03`).
- Synchronized `APP_VERSION` fallback in `docker-compose.yml` to `0.1.2` and updated `AI_USAGE.md` traceability for `US-02` and `US-03`.

## [0.1.2] - 2026-11-28

### Added
- Docker configuration (`Dockerfile` multi-stage `dev`/`prod` on `node:20-slim`, `.dockerignore`, `docker-compose.yml` with `mysql:8.0` and `backend` on external network `sibila-net`).
- `nodemon` in `devDependencies` (`package.json`) with `--legacy-watch` polling, bind-mounts (`./src:/app/src`, `./database:/app/database:ro`), and `develop.watch` on `package.json` for automatic container reload on Windows/WSL2.
- Minimal Express 5 healthcheck entrypoint in `src/server.js` exposing `GET /api/v1/health`.
- Empty directory tree scaffold (`88` placeholder files across `database/` and `src/` matching `02-marco-backend-mysql.md`).
- Updated `AI_USAGE.md` traceability log for `US-01` and Docker live-reload verification.

## [0.1.0-alpha] - 2026-11-27

### Added
- Initial repository baseline under MIT License.
- `.gitignore`, `.env.example`, `package.json`, `AI_USAGE.md`, `.github/pull_request_template.md`, `CHANGELOG.md`, and `README.md`.
- GitFlow branch initialization (`main` and `develop`).
