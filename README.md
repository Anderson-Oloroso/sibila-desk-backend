# sibila-desk-backend

> **Sibila Desk** — *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> *Verified Knowledge. Grounded IT Support.*

---

## 1. Objetivo del Repositorio

`sibila-desk-backend` es el repositorio de la API REST central y capa de datos relacional de **Sibila Desk**, plataforma de gestión de incidentes TI, analítica SQL real e inteligencia artificial RAG fundamentada. Actúa como único punto de entrada entre el cliente web (`sibila-desk-frontend`), **MySQL 8 (InnoDB)**, **n8n Local** y **Qdrant Cloud Web**.

---

## 2. Stack Tecnológico Planificado

- **Runtime:** Node.js 20+ LTS (`"type": "module"`, ESM)
- **Framework HTTP:** Express 5 (arquitectura 100% POO por capas)
- **Base de Datos Relacional:** MySQL 8.0+ (motor `InnoDB`, driver `mysql2/promise`)
- **Autenticación y Seguridad:** `jsonwebtoken`, `bcrypt`, `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **Documentación API:** `swagger-ui-express` + `swagger-jsdoc`
- **Cliente Vectorial:** `@qdrant/js-client-rest` (hacia Qdrant Cloud Web)
- **Contenedores:** Docker + Docker Compose (`mysql` + `backend` en red `sibila-net`)
- **Versionamiento:** SemVer 2.0.0 (`0.1.0-alpha`)

---

## 3. Árbol de Directorios Base (`US-01`)

El esqueleto inicial deja preparado el árbol completo de carpetas y archivos de la arquitectura objetivo (`nombre.tipo.js`, `src/dtos/` hermana de `src/modules/`, `src/strategies/`, `src/routers/index.js` y `database/`) listos para implementar a partir de `US-02`:

```text
sibila-desk-backend/
├── .github/
│   └── pull_request_template.md
├── database/
│   ├── ddl/
│   │   ├── schema.sql
│   │   └── routines.sql
│   ├── dml/
│   │   └── seed.sql
│   ├── dql/
│   │   └── analytics.sql
│   └── README.md
├── src/
│   ├── adapters/
│   ├── config/
│   ├── container/
│   ├── core/
│   ├── dtos/
│   ├── errors/
│   ├── middlewares/
│   ├── modules/
│   ├── routers/
│   ├── strategies/
│   ├── app.server.js
│   └── server.js
├── .dockerignore
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── CHANGELOG.md
├── docker-compose.yml
├── Dockerfile
├── LICENSE
├── package.json
└── README.md
```

---

## 4. Convenciones y Flujo GitFlow

- **Código y árbol:** 100% en inglés, 100% POO, archivos `nombre.tipo.js`, clases `PascalCase`, variables/JSON `camelCase`, SQL `snake_case`, variables de entorno `UPPER_SNAKE_CASE` y 0 emojis.
- **Ramas GitFlow:**
  - `main`: entregas estables etiquetadas con SemVer (`v0.1.0-alpha`, `v0.1.0`, `v0.2.0`, `v1.0.0`).
  - `develop`: rama de integración continua vía Pull Requests revisados.
  - `feature/us-XX-slug` / `fix/scope-slug`: ramas de trabajo derivadas de `develop`.
  - `release/vX.Y.Z` y `hotfix/vX.Y.Z-slug`.
- **Commits:** Conventional Commits (`feat(scope): ...`, `fix(scope): ...`, `build(docker): ...`, `chore(scope): ...`).

---

## 5. Cómo Ejecutar el Esqueleto Docker (`US-01`)

1. Crear la red Docker compartida entre los repositorios hermanos (una sola vez):
   ```bash
   docker network create sibila-net
   ```
2. Copiar variables de entorno y completar las claves locales en `.env` (nunca versionar `.env`):
   ```bash
   cp .env.example .env
   ```
3. Levantar `mysql` (`mysql:8.0`) y `backend` (`:3000`):
   ```bash
   docker compose up -d --build
   ```
4. Verificar salud del esqueleto inicial:
   - `GET http://localhost:3000/api/v1/health`
5. Flujo de actualización en desarrollo:
   - Cambios en `src/`: el contenedor `backend` (etapa `dev` con `nodemon --legacy-watch`) recarga automáticamente en segundos sin reiniciar Docker.
   - Cambios en `package.json` o `Dockerfile`: reconstruir con `docker compose up -d --build` (o ejecutar `docker compose watch`).

---

## 6. Endpoints Activos en el Esqueleto Inicial

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/health` | Público | Verificación básica de arranque del contenedor `backend` |

---

## 7. Autoría y Licencia

- **Tech Lead / Dev 1:** Henrik Anderson Oloroso Garcia (`Anderson-Oloroso`)
- **Equipo:** Dev 1 · Dev 2 · Dev 3 — Sibila Desk
- **Licencia:** [MIT](./LICENSE)
