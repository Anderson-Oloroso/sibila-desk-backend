# sibila-desk-backend

> **Sibila Desk** — *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> *Verified Knowledge. Grounded IT Support.*

---

## 1. Objetivo del Repositorio

`sibila-desk-backend` es el repositorio de la API REST central y capa de datos relacional de **Sibila Desk**, plataforma de gestión de incidentes TI, analítica SQL real e inteligencia artificial RAG fundamentada. Actúa como único punto de entrada entre el cliente web (`sibila-desk-frontend`), **MySQL 8 (InnoDB)**, **n8n Local** y **Qdrant Cloud Web**.

---

## 2. Stack Tecnológico

- **Runtime:** Node.js 20+ LTS (`"type": "module"`, ESM nativo con `node --watch`)
- **Framework HTTP:** Express 5 (arquitectura 100% POO en capas)
- **Base de Datos Relacional:** MySQL 8.0+ (motor `InnoDB`, driver `mysql2/promise`)
- **Autenticación y Seguridad:** `jsonwebtoken` (HS256 stateless), `bcrypt`, `helmet`, `cors` multi-origen, `express-rate-limit`, `express-validator`
- **Documentación API:** OpenAPI 3.0.3 (`src/config/swagger.json`) y Swagger UI interactivo (`swagger-ui-express`) en `/api/docs`
- **Gobernanza de Versionamiento:** SemVer 2.0.0 estricto con `VersionValidator` y `semver` (`0.2.0`)
- **Integraciones Externas:** Adaptador HTTP hacia n8n Webhook (`N8nWebhookAdapter`) y cliente `@qdrant/js-client-rest`
- **Contenedores:** Docker + Docker Compose (`sibila-mysql` + `sibila-backend` en red `sibila-net`)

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

## 5. Cómo Ejecutar el Proyecto con Docker

1. Crear la red Docker compartida entre repositorios hermanos (una sola vez):
   ```bash
   docker network create sibila-net
   ```
2. Copiar variables de entorno desde la plantilla canónica (nunca versionar `.env`):
   ```bash
   cp .env.example .env
   ```
3. Levantar los servicios de base de datos MySQL 8 y backend:
   ```bash
   npm run docker:dev
   # O directamente: docker compose up -d --build
   ```
4. Validar la sincronización estricta de SemVer 2.0.0 (`package.json`, `.env`, `swagger.json`):
   ```bash
   npm run validate:version
   ```
5. Consultar los logs en tiempo real:
   ```bash
   npm run docker:logs
   ```
6. Abrir la documentación interactiva OpenAPI en el navegador:
   - **Swagger UI:** `http://localhost:3000/api/docs`
   - **Healthcheck:** `GET http://localhost:3000/api/v1/health`

---

## 6. Endpoints de la API REST (`v0.2.0`)

La especificación completa de contratos OpenAPI 3.0.3 se encuentra centralizada en `src/config/swagger.json` e interactiva en `/api/docs`.

### Sistema y Documentación
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/docs` | Público | Documentación interactiva Swagger UI |
| `GET` | `/api/v1/health` | Público | Verificación de estado del servicio y versión SemVer |

### Módulo de Autenticación (`Auth`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Público | Iniciar sesión y obtener token JWT (`HS256`, vigencia 8h) |
| `GET` | `/api/v1/auth/profile` | Autenticado (`Bearer JWT`) | Consultar información y claims de rol/área del usuario activo |

### Módulo de Catálogos (`Catalogs`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/catalogs` | Autenticado (`Bearer JWT`) | Listar catálogos del sistema (roles, áreas, categorías, prioridades, estados) |

### Módulo de Incidentes TI (`RF01` · `Incidents`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/incidents` | Autenticado (Aislamiento por área para `REQUESTER`) | Listado paginado con filtros de categoría, prioridad, estado y fechas |
| `GET` | `/api/v1/incidents/:id` | Autenticado (Aislamiento por área para `REQUESTER`) | Detalle completo de incidente por ID |
| `POST` | `/api/v1/incidents` | Autenticado | Reportar nuevo incidente TI |
| `PUT` | `/api/v1/incidents/:id` | Autenticado | Modificar incidente existente |
| `PATCH` | `/api/v1/incidents/:id/status` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Actualizar estado del incidente con trigger de timestamp de resolución |

### Módulo de Base de Conocimiento (`RF02` · `Knowledge`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/knowledge` | Autenticado | Listar artículos verificados (o todos para técnicos/leads) |
| `GET` | `/api/v1/knowledge/:id` | Autenticado | Detalle de artículo técnico por ID |
| `POST` | `/api/v1/knowledge` | `ADMIN`, `SUPPORT_LEAD` | Crear artículo técnico y encolar webhook hacia n8n/Qdrant |
| `PUT` | `/api/v1/knowledge/:id` | `ADMIN`, `SUPPORT_LEAD` | Actualizar contenido de artículo técnico |
| `PATCH` | `/api/v1/knowledge/:id/state` | `ADMIN`, `SUPPORT_LEAD` | Alternar estado de verificación y marcar sincronización pendiente |

---

## 7. Credenciales Demo del Dataset Oficial (`seed.sql`)

Todas las cuentas demo utilizan la contraseña: `Password123!`

| Rol | Correo Electrónico | Área | Propósito de Prueba |
|---|---|---|---|
| `ADMIN` | `admin@sibiladesk.local` | Soporte TI | Gestión total del sistema y seguridad |
| `SUPPORT_LEAD` | `lead.soporte@sibiladesk.local` | Soporte TI | Aprobación de artículos y cambio de estados |
| `SUPPORT_TECH` | `tech1.soporte@sibiladesk.local` | Soporte TI | Resolución técnica de incidentes |
| `REQUESTER` | `finanzas.user1@sibiladesk.local` | Finanzas | Prueba de aislamiento de área (RF01) |
| `REQUESTER` | `rh.user1@sibiladesk.local` | Recursos Humanos | Prueba de aislamiento de área (RF01) |

---

## 8. Autoría y Licencia

- **Tech Lead / Dev 1:** Henrik Anderson Oloroso Garcia (`Anderson-Oloroso`)
- **Equipo:** Dev 1 · Dev 2 · Dev 3 — Sibila Desk
- **Licencia:** [MIT](./LICENSE)
