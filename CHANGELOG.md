# Changelog

All notable changes to `sibila-desk-backend` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- MySQL 8 InnoDB physical schema (`database/ddl/schema.sql`) with 6 catalog tables, 7 core/AI tables, `CHECK` constraints, foreign keys, 7 strategic indexes, and `CREATE TABLE IF NOT EXISTS` idempotency (`US-02`).
- Database routines (`database/ddl/routines.sql`) with 2 triggers (`trg_incidents_before_update_status`, `trg_articles_before_update_sync`), 3 stored procedures (`sp_get_analytics_summary`, `sp_close_ai_query`, `sp_mark_article_synced`), and `DROP ... IF EXISTS` idempotency (`US-02`).
- Official seed dataset (`database/dml/seed.sql`) with 6 catalogs, 10 users with `bcrypt` cost-10 password hashes, 25 verified knowledge articles (`sync_pending = 1`), and 150 coherent historical incidents (`US-02`).
- Database documentation, data dictionary, demo credentials, and validation queries in `database/README.md` (`US-02`).
- Ordered read-only SQL mounts (`01-schema.sql`, `02-routines.sql`, `03-seed.sql`) into `/docker-entrypoint-initdb.d/` in `docker-compose.yml` (`US-02`).

### Changed
- Synchronized `APP_VERSION` fallback in `docker-compose.yml` to `0.1.2` and updated `AI_USAGE.md` traceability for `US-02`.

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
