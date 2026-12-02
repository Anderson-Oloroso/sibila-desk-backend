# AI_USAGE — Registro de Tutoría Técnica y Trazabilidad de Uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-backend`  
> **Versión SemVer:** `v1.0.0-rc.1` *(candidato a release final tras auditoría intensiva)*  
> **Equipo:** `Henrik Anderson Oloroso Garcia (Anderson-Oloroso - Dev 1 Líder)` · `Jakelin Mishel Quino Martinez (JakelinMishelQuinoMartinez - Dev 2)` · `Brandon Estiben (ixenbrandonestiben-lang - Dev 3)`  
> **Última actualización:** `2026-12-01`

---

## 1. Declaración de Enfoque (Tutoría Técnica y Autoría del Equipo)

En este repositorio, las herramientas de inteligencia artificial se utilizaron estrictamente bajo un enfoque de **tutoría técnica, consulta conceptual, revisión de configuración inicial y auditoría de estructura**.

El diseño definitivo del sistema, la toma de decisiones de ingeniería, la implementación 100% Orientada a Objetos, la configuración de MySQL 8 InnoDB, las pruebas funcionales y la trazabilidad progresiva en Git (ramas `feature/*`, Pull Requests y merges a `develop` y `main`) serán ejecutados, integrados y verificados directamente por los **3 desarrolladores del equipo**.

---

## 2. Herramientas y Modelos de IA Utilizados

| Herramienta / Modelo | Rol Permitido (Tutoría) | Etapas donde participó | Qué NO se delegó a la IA |
|---|---|---|---|
| `Antigravity / Gemini` | Inicialización del repositorio `US-01`: árbol de directorios vacío (88 archivos), `Dockerfile`, `docker-compose.yml`, `src/server.js` mínimo de healthcheck y flujo GitFlow | `Sprint 1 (Inicialización US-01)` | Implementación de `database/*.sql` (`US-02`), capas POO/Auth/Swagger (`US-03`), CRUDs (`US-04`), analítica (`US-06`) ni RAG (`US-13`) |
| `Antigravity / Gemini` | Auditoría técnica y tutoría de `US-02`: revisión de `schema.sql`, `routines.sql`, `seed.sql`, `database/README.md` y montaje ordenado en `docker-compose.yml` | `Sprint 1 (Auditoría US-02)` | Ejecución directa de la BD, escritura autónoma sin validación, commits de implementación ni decisiones de negocio |
| `Antigravity / Gemini` | Tutoría arquitectónica y revisión de código en `US-03`: clases base POO (`src/core/`), jerarquía de errores (`src/errors/`), middlewares (`src/middlewares/`), DTOs y módulo Auth JWT (`src/modules/auth/`), catálogos (`src/modules/catalogs/`), routers y contenedor IoC (`src/container/`) | `Sprint 1 (Implementación US-03)` | Definición de lógica de negocio, pruebas funcionales de contraseñas, secretos reales, commits ni decisiones de diseño |
| `Antigravity / Gemini` | Tutoría arquitectónica y revisión en `US-04`: diseño de módulos `incidents` (RF01) y `knowledge` (RF02), aislamiento por área de `REQUESTER`, adaptador `N8nWebhookAdapter` y DTOs de dominio | `Sprint 1 (Implementación US-04)` | Validación funcional de permisos, lógica de triggers, escritura de tests ni secretos |
| `Antigravity / Gemini` | Asistencia en OpenAPI 3.0.3, UI interactiva `/api/docs`, clase `SwaggerConfig`, validador de SemVer 2.0.0 y hardening de CORS multi-origen | `Sprint 2 (Implementación US-05)` | Pruebas interactivas de todas las rutas en Swagger UI, resolución de binding en controlador y verificación de preflights |

---

## 3. Participación por Etapa / Mini-Sprint

| Mini-Sprint | Hito SemVer | Uso de IA como Apoyo / Tutoría | Verificación Realizada por el Equipo |
|---|---|---|---|
| **Día 1 · Mini-Sprint 1** | `v0.1.0-alpha -> v0.1.3` | Línea base (`US-01`), auditoría técnica de base de datos (`US-02`), y diseño y revisión del núcleo POO, seguridad JWT, catálogos e inyección de dependencias (`US-03`). | Validación GitFlow (`main`/`develop`/`feature/us-03-core-auth-jwt`), contratos DTO, JWT con claims de rol/área, hashes `bcrypt` verificados, scripts nativos Node 20+, 0 emojis y 0 secretos. |
| **Día 2 · Mini-Sprint 2** | `v0.1.3 -> v0.2.0` | Documentación interactiva OpenAPI 3.0.3 (`US-05`), hardening de seguridad/CORS, validación estricta de SemVer 2.0.0 y preparación de contratos para analítica SQL y RAG. | Verificación interactiva de Swagger UI en `/api/docs`, preflights CORS `:3000`/`:8080`, validación de `VersionValidator`, 0 emojis y 0 secretos. |
| **Día 3 · Mini-Sprint 3** | `v1.0.0` | Integración E2E Backend ↔ n8n Flow 1 & Flow 2 (`US-13`), endurecimiento de `QdrantSyncAdapter` y `N8nWebhookAdapter`, módulo `analytics` (`US-06`) y actualización de Swagger `/api/docs`. | Pruebas en vivo de sincronización 25/25 (`verify:replica IN_SYNC`), Pruebas `#1`, `#2`, `#3`, `#6`, `#7`, `#9` y `#10` contra Docker (`sibila-net`), validación de 7 estrategias KPI y 0 archivos vacíos. |

---

## 4. Componentes Asistidos por Desarrollador *(Secciones Independientes)*

> Cada integrante completa únicamente su propia subsección antes del merge a `release/v1.0.0` para evitar conflictos de Git.

### 4.1 Dev 1 (Líder · Core Backend, MySQL 8, Auth JWT, Swagger & Release)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `LICENSE`, `.gitignore`, `.env.example`, `package.json`, `.github/pull_request_template.md`, `README.md` | Inicialización de línea base y plantillas bajo licencia MIT y SemVer `v0.1.0-alpha` | Revisión de ausencia de secretos, 0 emojis y cumplimiento de convenciones | `a9c3655` (`main` / `v0.1.0-alpha`) |
| `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `src/server.js` | Configuración inicial de contenedores (`mysql:8.0` + `backend`) y entrypoint mínimo `/api/v1/health` | Validación de sintaxis `node --check src/server.js` y levantamiento con `docker compose up -d --build` | `247a79b` (`feature/us-01-backend-scaffold`) |
| `database/*` (5 archivos vacíos) y `src/*` (83 archivos vacíos) | Creación del árbol de directorios completo 1:1 con `02-marco-backend-mysql.md` sin adelantar lógica de `US-02..US-13` | Conteo verificado (`100` archivos trackeados, `88` placeholders vacíos en 0 bytes) | `4416168` (`feature/us-01-backend-scaffold`) |
| `package.json`, `Dockerfile`, `docker-compose.yml` | Configuración multi-stage (`dev`/`prod`) con `nodemon --legacy-watch` y bind-mount `./src:/app/src` para recarga automática en Windows/WSL2 | Prueba en vivo sobre `/api/v1/health` verificando recarga automática tras edición y reversión de `src/server.js` | `fix/docker-auto-reload` |
| `database/ddl/schema.sql`, `database/ddl/routines.sql`, `docker-compose.yml` | Auditoría técnica de 6 índices compuestos, corrección de `trg_incidents_before_update_status`, `sp_get_analytics_summary`, `sp_close_ai_query` y montaje ordenado en `/docker-entrypoint-initdb.d/` | Idempotencia (`IF NOT EXISTS` / `DROP IF EXISTS`), carga limpia y validación de rutinas en `sibila-mysql` | `6b3541e`, `c8a6e7f`, `5e6e693` (`feature/us-02-mysql-schema`) |
| `database/dml/seed.sql`, `database/README.md` | Validación de integridad del seed (`150` incidentes coherentes, `25` artículos `sync_pending = 1`, `10` usuarios `bcrypt` costo 10), diccionario/cuentas demo y plantilla oficial de PR | Verificación de conteos (`150 / 25 / 5 / 10 / 4 / 4`), `0` filas incoherentes, `0` emojis y `0` secretos | `a1629e3`, `d46c10d` (`feature/us-02-mysql-schema`) |
| `src/core/*`, `src/errors/*`, `src/middlewares/*` | Auditoría de clases abstractas POO, jerarquía de excepciones con `ErrorFactory` (sin filtración de stack trace) y middlewares de seguridad, CORS, autenticación JWT y validación | Comprobación de mensajes al usuario en español, 0 emojis, código 100% en inglés y campos privados `#` | Commits progresivos en `feature/us-03-core-auth-jwt` |
| `src/dtos/auth/*`, `src/modules/auth/*`, `src/modules/catalogs/*` | Asistencia en contratos DTO, encapsulamiento de `bcrypt` y `jsonwebtoken`, repositorios con `prepared statements` y consultas `JOIN` de roles y áreas | Pruebas de tokens HS256, exclusión de `password_hash` en DTOs y validación de endpoints de login y catálogos | Commits progresivos en `feature/us-03-core-auth-jwt` |
| `src/routers/*`, `src/container/dependency.container.js`, `src/app.server.js`, `package.json`, `docker-compose.prod.yml` | Composición del grafo de objetos (IoC / Dependency Injection), enrutador centralizado con slots anti-conflictos, scripts nativos NPM (`docker:dev`, `docker:prod`) y prescindencia de nodemon con Node 20 `--watch` | Validación de arranque modular, convención `nombre.tipo.js`, ausencia de colisiones entre ramas de Dev 2 y Dev 3 | Commits progresivos en `feature/us-03-core-auth-jwt` |
| `src/modules/incidents/*`, `src/dtos/incidents/*`, `src/routers/incident.router.js` | Asistencia en queries con JOIN y filtro de aislamiento por área para rol `REQUESTER`, DTOs y validadores | Comprobación de que usuarios REQUESTER no puedan consultar ni modificar incidentes de otras áreas | Commits en `feature/us-04-incidents-knowledge` |
| `src/modules/knowledge/*`, `src/dtos/knowledge/*`, `src/routers/article.router.js`, `src/adapters/n8nWebhook.adapter.js` | Revisón del diseño del módulo de base de conocimiento, adaptadores HTTP con `AbortSignal.timeout(15000)` para n8n Flow 1 y cableado en `DependencyContainer` | Verificación de que usuarios sin privilegios no vean artículos no verificados y manejo de errores 503 | Commits en `feature/us-04-incidents-knowledge` |
| `src/config/swagger.json`, `src/config/swagger.config.js`, `src/core/version.validator.js`, `src/middlewares/security.middleware.js` | Asistencia en especificación OpenAPI 3.0.3 con tags/bearerAuth, clase `SwaggerConfig`, validador de SemVer 2.0.0 y hardening multi-origen de CORS | Pruebas funcionales de endpoints en Swagger UI (`/api/docs`), preflight 204 y validación de versión `v0.2.0` | Commits en `feature/us-05-swagger-hardening` |
| `src/container/dependency.container.js`, `src/config/swagger.json`, `README.md` | Restauración del cableado de `AnalyticsRouter` tras merge, cobertura OpenAPI de los 6 endpoints de `US-06`/`US-13` y alineación de credenciales/rutas en `README.md` | Validación E2E en vivo de los 17 endpoints en `sibila-backend`, `sibila-n8n` y Qdrant Cloud (`isInSync: true`, 0 errores) | `fix/backend-integration-swagger` |

### 4.2 Dev 2 (Analítica SQL, Core Frontend POO & Gráficos SVG)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `database/dql/analytics.sql`, `src/strategies/*`, `src/dtos/analytics/*`, `src/modules/analytics/*`, `src/routers/analytics.router.js` | Revisión de los 7 KPIs SQL con Patrón Strategy, `AnalyticsFilterDto`/`AnalyticsSummaryDto` y llamada a `sp_get_analytics_summary` | Verificación en vivo de `GET /api/v1/analytics/summary` y `/trend` cuadrando 100% con MySQL 8 | PR #8 (`feature/us-06-analytics-module`, `f37187c`) |

### 4.3 Dev 3 (n8n Local, Qdrant Cloud Web, Gemini RAG, Analítica & QA)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `src/modules/knowledge/article.repository.js`, `src/modules/knowledge/article.service.js`, `src/modules/incidents/incident.controller.js` | Alineación del contrato Flow 1 (`upsert` / `sync_state`, `category_id`, `category_name`, `is_active`, `is_verified`) y corrección `.bind(this)` en `IncidentController` | Sincronización real 25/25 (`POST /api/v1/knowledge/sync-qdrant`), Prueba #6 en vivo y `npm run verify:replica` en `IN_SYNC` | PR #5 (`a66f428`, `feature/us-13-n8n-rag-integration`) |
| `src/dtos/aiAssistant/*`, `src/modules/aiAssistant/*`, `src/routers/aiAssistant.router.js`, `src/adapters/qdrantSync.adapter.js` | Implementación completa 100% POO del módulo RAG Flow 2 (`/incidents/:id/assist`, `/assists`, `/ai-responses/:id/rating`) y endurecimiento de `QdrantSyncAdapter` (`/knowledge/qdrant-audit`) | Pruebas E2E en vivo `#1`, `#2`, `#3`, `#7`, `#9`, `#10`, RBAC `403` y verificación de colección `sibila_knowledge_articles` (`green`, `3072 Cosine`) | PR #7 (`23aa9ce`, `feature/us-13-rag-assistant-flow2`) |
| `database/dql/analytics.sql`, `src/dtos/analytics/*`, `src/strategies/*`, `src/modules/analytics/*`, `src/routers/analytics.router.js` | Implementación de las 7 consultas KPI SQL puras, patrón Strategy polimórfico (8 clases), repositorio parametrizado y rutas `/api/v1/analytics/*` | Validación `node --check` (16 archivos), batería automatizada de las 7 estrategias KPI y verificación contra SQL parametrizado | PR #8 (`3ebe9d5`, `feature/us-06-analytics-module`) |
| `src/container/dependency.container.js`, `src/adapters/n8nWebhook.adapter.js`, `src/config/swagger.json` | Reconexión de `AnalyticsRouter` tras merge, propagación HTTP `503` y timeout Flow 2 (`30s`) en `N8nWebhookAdapter`, y documentación de 6 rutas nuevas en Swagger `/api/docs` | Validación sintaxis JS/JSON, verificación de cableado completo en `MainRouter` y comprobación de 0 archivos vacíos | `fix/integration-hardening-docs` (PR #9) |

---

## 5. Decisiones Técnicas Validadas y Criterio Propio del Equipo

| Decisión Técnica | Alternativa Descartada | Por qué el Equipo Tomó Esta Decisión |
|---|---|---|
| **MySQL 8 InnoDB con 6 tablas de catálogos + 2 Triggers + 3 SPs** | PostgreSQL, Spring Boot, JPA o `ENUM` sueltos | Garantiza integridad referencial estricta, cálculo automático de `resolved_at` y `sync_pending`, y reduce 7 consultas KPI a 1 llamada compilada (`sp_get_analytics_summary`). |
| **100% POO en inglés (`nombre.tipo.js`, `dtos/`, `strategies/`, `routers/index.js`)** | Código procedimental o mezclado español/inglés | Mantiene encapsulamiento (`#`), herencia, polimorfismo y cero dependencias circulares entre módulos. |
| **Compose propio limpio (`mysql:8.0` + `backend`) en red `sibila-net`** | Megacompose monolítico de 5 servicios o contenedor local Qdrant | Aísla la capa de datos y API en `sibila-desk-backend` mientras `n8n` y `frontend` operan en sus repositorios hermanos y Qdrant corre en Cloud Web. |

---

## 6. Checklist de Verificación Humana Previa a Release (`v1.0.0`)

- [ ] Todas las consultas de Swagger (`/api/docs` con `Bearer JWT`) fueron probadas manualmente por el equipo.
- [ ] Los 7 KPIs del Dashboard SVG coinciden al 100% con las consultas reales de `database/dql/analytics.sql`.
- [x] La réplica `knowledge_articles` <-> `sibila_knowledge_articles` (`3072` dims `Cosine`) fue auditada 1:1 con `npm run verify:replica`.
- [ ] Las 10 pruebas funcionales obligatorias fueron ejecutadas y documentadas en `docs/functional-tests-report.md`.
- [x] `.env` quedó fuera de Git; `.env.example` está libre de claves, tokens y contraseñas.
- [x] El historial de commits y PRs en `develop` y `main` refleja trabajo progresivo e individual de los 3 desarrolladores.
