# sibila-desk-backend

> **Versión SemVer:** `v1.0.0-rc.1`  
> **Sibila Desk** — *Soporte IT fundamentado en datos reales y conocimiento verificado.*  
> *Verified Knowledge. Grounded IT Support.*

---

## Acceso en Producción (Railway + Qdrant Cloud)

La plataforma completa se encuentra desplegada y operativa en producción (sin necesidad de levantar servidores locales):

| Servicio | URL Pública | Descripción |
|---|---|---|
| **Aplicación Web (Frontend)** | https://sibila-frontend-production-befe5b45.up.railway.app | Acceso principal para usuarios, incidentes, dashboard analítico, base de conocimiento y asistente IA |
| **API Backend (Health)** | https://sibila-backend-production.up.railway.app/api/v1/health | Verificación de estado y versión del servidor Express 5 |
| **Documentación Swagger** | https://sibila-backend-production.up.railway.app/api/docs | Especificación OpenAPI 3.0 interactiva de los endpoints |
| **Orquestador n8n** | https://sibila-n8n-production.up.railway.app | Flujos productivos de indexación vectorial (Flow 1) y asistencia RAG (Flow 2) |

---

## 1. Objetivo del Repositorio

`sibila-desk-backend` es el repositorio de la API REST central y capa de datos relacional de **Sibila Desk**, plataforma de gestión de incidentes TI, analítica SQL real e inteligencia artificial RAG fundamentada. Actúa como único punto de entrada entre el cliente web (`sibila-desk-frontend`), **MySQL 8 (InnoDB)**, **n8n Local** y **Qdrant Cloud Web**.

---

## 2. Ecosistema de 3 Repositorios Hermanos (`sibila-net`)

Todos los servicios operan sincronizados dentro de la red externa compartida `sibila-net`:

| Repositorio | Rol en el Ecosistema | Puerto | Enlace GitHub |
|---|---|---|---|
| **Backend + MySQL 8** (`sibila-desk-backend`) | API REST Express 5 POO, JWT, MySQL 8 InnoDB, Swagger `/api/docs`, Analítica SQL y puente seguro hacia n8n/Qdrant | `:3000` / `:3306` | https://github.com/Anderson-Oloroso/sibila-desk-backend |
| **Frontend Web MPA** (`sibila-desk-frontend`) | Interfaz web HTML/CSS/JS 100% POO bitema Ivory/Obsidian, incidentes, dashboard SVG y asistente RAG con accesos demo por rol | `:8080` | https://github.com/JakelinMishelQuinoMartinez/sibila-desk-frontend |
| **Orquestación RAG + Docs** (`sibila-desk-n8n-rag`) | Flujos n8n Flow 1 & Flow 2, Qdrant Cloud Web (`3072 Cosine`), Google Gemini, diagramas e informes de QA/KPIs | `:5678` | https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag |

### Secuencia de Conexión Completa

```bash
# 1. Red Docker compartida (una sola vez)
docker network create sibila-net

# 2. En sibila-desk-backend
cp .env.example .env
docker compose up -d --build

# 3. En sibila-desk-n8n-rag (completar claves Qdrant y Gemini en .env)
npm install && npm run setup:qdrant && docker compose up -d
# Importar y publicar flujos en http://localhost:5678, luego validar:
npm run verify:replica

# 4. En sibila-desk-frontend
docker compose up -d --build
```

---

## 3. Modelo de Base de Datos (`MySQL 8.0+ InnoDB`)

![Modelo Físico Relacional MySQL 8 — Sibila Desk](./database/diagram/modelo-fisico-mysql.svg)

Consulta el diccionario completo de las 13 tablas (`6` catálogos + `7` core/IA), 2 triggers, 3 procedimientos almacenados y 7 índices estratégicos en [database/README.md](./database/README.md).

---

## 4. Stack Tecnológico

- **Runtime:** Node.js 20+ LTS (`"type": "module"`, ESM nativo con `node --watch`)
- **Framework HTTP:** Express 5 (arquitectura 100% POO en capas: `routers -> controllers -> services -> repositories`)
- **Base de Datos Relacional:** MySQL 8.0+ (`InnoDB`, `utf8mb4_unicode_ci`, `mysql2/promise`)
- **Autenticación y Seguridad:** `jsonwebtoken` (`HS256`), `bcrypt` (costo 10), `helmet`, `cors` multi-origen, `express-rate-limit`, `express-validator`
- **Documentación API:** OpenAPI 3.0.3 ([src/config/swagger.json](./src/config/swagger.json)) y Swagger UI interactivo en `/api/docs`
- **Gobernanza de Versionamiento:** SemVer 2.0.0 estricto con `VersionValidator` y `semver` (`1.0.0-rc.1`)
- **Integraciones Externas:** Adaptador HTTP hacia n8n Webhook (`N8nWebhookAdapter`) y cliente `@qdrant/js-client-rest` (`QdrantSyncAdapter`)
- **Contenedores:** Docker + Docker Compose (`sibila-mysql` + `sibila-backend` en red `sibila-net`)

---

## 5. Cómo Ejecutar el Proyecto y Validar Versionamiento

1. Levantar servicios con Docker:
   ```bash
   npm run docker:dev
   ```
2. Validar sincronización estricta de SemVer 2.0.0 (`package.json`, `.env`, `swagger.json`):
   ```bash
   npm run validate:version
   ```
3. Consultar logs en tiempo real:
   ```bash
   npm run docker:logs
   ```
4. Abrir documentación y salud de la API:
   - **Swagger UI:** `http://localhost:3000/api/docs`
   - **Healthcheck:** `GET http://localhost:3000/api/v1/health`

---

## 6. Endpoints de la API REST (`v1.0.0-rc.1`)

La especificación OpenAPI 3.0.3 completa vive en [src/config/swagger.json](./src/config/swagger.json) y en `/api/docs`.

### Sistema y Documentación
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/docs` | Público | Documentación interactiva Swagger UI |
| `GET` | `/api/v1/health` | Público | Verificación de estado del servicio y versión SemVer |

### Autenticación (`Auth`) y Catálogos (`Catalogs`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Público | Iniciar sesión y obtener token JWT (`HS256`, 8h) |
| `POST` | `/api/v1/auth/register` | `ADMIN` | Registrar usuario con rol y área asignados |
| `GET` | `/api/v1/auth/me` | Autenticado | Consultar claims de rol y área del usuario activo |
| `GET` | `/api/v1/catalogs` | Público | Listar áreas, roles, categorías, estados y prioridades |

### Incidentes (`RF01`), Base de Conocimiento (`RF02`), Analítica (`RF06`) y RAG (`RF05/RF08`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/incidents` | Autenticado (Aislado por área para `REQUESTER`) | Listado paginado con filtros de categoría, prioridad, estado y fechas |
| `GET` | `/api/v1/incidents/:id` | Autenticado (Aislado por área para `REQUESTER`) | Detalle completo de incidente por ID |
| `POST` | `/api/v1/incidents` | Autenticado | Reportar nuevo incidente TI |
| `PUT` | `/api/v1/incidents/:id` | Autenticado | Modificar incidente existente |
| `PATCH` | `/api/v1/incidents/:id/status` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Actualizar estado con trigger automático de `resolved_at` |
| `GET` | `/api/v1/knowledge` | Autenticado | Listar artículos verificados (o todos para TI/Lead) |
| `GET` | `/api/v1/knowledge/:id` | Autenticado | Detalle de artículo técnico por ID |
| `POST` | `/api/v1/knowledge` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Crear artículo técnico y disparar indexación Flow 1 |
| `PUT` | `/api/v1/knowledge/:id` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Actualizar contenido de artículo técnico |
| `PATCH` | `/api/v1/knowledge/:id/status` | `ADMIN`, `SUPPORT_LEAD` | Alternar estado activo/verificado |
| `POST` | `/api/v1/knowledge/sync-qdrant` | `ADMIN`, `SUPPORT_LEAD` | Reconciliar artículos pendientes hacia Qdrant Cloud |
| `GET` | `/api/v1/knowledge/qdrant-audit` | `ADMIN`, `SUPPORT_LEAD` | Auditar salud y paridad 1:1 MySQL <-> Qdrant Cloud |
| `GET` | `/api/v1/analytics/summary` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Los 7 KPIs reales vía Strategy + Stored Procedure |
| `GET` | `/api/v1/analytics/trend` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Serie temporal diaria/semanal |
| `POST` | `/api/v1/incidents/:id/assist` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Asistencia técnica RAG vía Flow 2 + Qdrant + Gemini |
| `GET` | `/api/v1/incidents/:id/assists` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Historial cronológico de asistencias IA por incidente |
| `POST` | `/api/v1/ai-responses/:id/rating` | `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH` | Calificación 1–5 y comentario sobre respuesta IA |

---

## 7. Credenciales Demo por Rol (`seed.sql`)

| Rol | Correo Electrónico | Contraseña Demo | Área | Uso Principal |
|---|---|---|---|---|
| `ADMIN` | `admin@sibiladesk.local` | `SibilaAdmin2026!` | `IT_SUPPORT` | Administración total, usuarios, Qdrant y analítica |
| `SUPPORT_LEAD` | `lead.support@sibiladesk.local` | `SibilaLead2026!` | `IT_SUPPORT` | Gobernanza de conocimiento, verificación y sincronización Qdrant |
| `SUPPORT_TECH` | `tech.software@sibiladesk.local` | `SibilaTech2026!` | `IT_SUPPORT` | Resolución de incidentes, asistente RAG y calificaciones 1–5 |
| `REQUESTER` | `ops.requester1@sibiladesk.local` | `SibilaReq2026!` | `OPERATIONS` | Reporte de incidentes aislado por área y consulta de conocimiento |

---

## 8. Índice de Documentación Extra

### Documentación Interna del Repositorio
- [Guía Técnica y Diccionario de Base de Datos (`database/README.md`)](./database/README.md)
- [Diagrama Físico Relacional MySQL 8 (`SVG`)](./database/diagram/modelo-fisico-mysql.svg)
- [DDL Esquema Relacional (`database/ddl/schema.sql`)](./database/ddl/schema.sql)
- [DDL Triggers y Stored Procedures (`database/ddl/routines.sql`)](./database/ddl/routines.sql)
- [DML Dataset Semilla Oficial `150/25/10` (`database/dml/seed.sql`)](./database/dml/seed.sql)
- [DQL Consultas de los 7 KPIs SQL (`database/dql/analytics.sql`)](./database/dql/analytics.sql)
- [Especificación OpenAPI 3.0.3 (`src/config/swagger.json`)](./src/config/swagger.json)
- [Registro de Uso de IA (`AI_USAGE.md`)](./AI_USAGE.md)
- [Historial de Versiones (`CHANGELOG.md`)](./CHANGELOG.md)
- [Plantilla Oficial de Pull Request](./.github/pull_request_template.md)
- [Plantilla de Variables de Entorno (`.env.example`)](./.env.example)

### Informes y Diagramas en Repositorios Hermanos
- [Informe de Análisis de Datos — 7 KPIs SQL vs Dashboard SVG (`sibila-desk-n8n-rag`)](https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/data-analysis-report.md)
- [Documento de las 10 Pruebas Funcionales Obligatorias (`sibila-desk-n8n-rag`)](https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/functional-tests-report.md)
- [System Prompt Oficial RAG (`sibila-desk-n8n-rag`)](https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/prompts/system-prompt-sibila-rag.md)
- [Guion de Presentación Final y Diagramas SVG (`sibila-desk-n8n-rag`)](https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/final-presentation.md)
- [Guía e Interfaz Web Frontend (`sibila-desk-frontend`)](https://github.com/JakelinMishelQuinoMartinez/sibila-desk-frontend/blob/main/README.md)

---

## 9. Autoría y Licencia

- **Tech Lead / Dev 1:** Henrik Anderson Oloroso Garcia (`Anderson-Oloroso`)
- **Equipo:** Dev 1 · Dev 2 (`JakelinMishelQuinoMartinez`) · Dev 3 (`ixenbrandonestiben-lang`)
- **Licencia:** [MIT](./LICENSE)

---

## Enlaces de Acceso Rápido en Producción (Railway)

- **Aplicación Web (Frontend):** https://sibila-frontend-production-befe5b45.up.railway.app
- **API Backend (Health):** https://sibila-backend-production.up.railway.app/api/v1/health
- **Documentación Swagger:** https://sibila-backend-production.up.railway.app/api/docs
- **Orquestador n8n:** https://sibila-n8n-production.up.railway.app
