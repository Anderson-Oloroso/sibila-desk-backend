# Changelog

All notable changes to `sibila-desk-backend` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
