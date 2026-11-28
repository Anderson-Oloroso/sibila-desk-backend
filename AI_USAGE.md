# AI_USAGE — Registro de Tutoría Técnica y Trazabilidad de Uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-backend`  
> **Versión SemVer:** `v0.1.0-alpha` *(actualizar según hito: `v0.1.0` / `v0.2.0` / `v1.0.0`)*  
> **Equipo:** `Henrik Anderson Oloroso Garcia (Anderson-Oloroso - Dev 1 Líder)` · `[Nombre Dev 2]` · `[Nombre Dev 3]`  
> **Última actualización:** `2026-11-27`

---

## 1. Declaración de Enfoque (Tutoría Técnica y Autoría del Equipo)

En este repositorio, las herramientas de inteligencia artificial se utilizaron estrictamente bajo un enfoque de **tutoría técnica, consulta conceptual, revisión de configuración inicial y auditoría de estructura**.

El diseño definitivo del sistema, la toma de decisiones de ingeniería, la implementación 100% Orientada a Objetos, la configuración de MySQL 8 InnoDB, las pruebas funcionales y la trazabilidad progresiva en Git (ramas `feature/*`, Pull Requests y merges a `develop` y `main`) serán ejecutados, integrados y verificados directamente por los **3 desarrolladores del equipo**.

---

## 2. Herramientas y Modelos de IA Utilizados

| Herramienta / Modelo | Rol Permitido (Tutoría) | Etapas donde participó | Qué NO se delegó a la IA |
|---|---|---|---|
| `Antigravity / Gemini` | Inicialización del repositorio `US-01`: árbol de directorios vacío (88 archivos), `Dockerfile`, `docker-compose.yml`, `src/server.js` mínimo de healthcheck y flujo GitFlow | `Sprint 1 (Inicialización US-01)` | Implementación de `database/*.sql` (`US-02`), capas POO/Auth/Swagger (`US-03`), CRUDs (`US-04`), analítica (`US-06`) ni RAG (`US-13`) |

---

## 3. Participación por Etapa / Mini-Sprint

| Mini-Sprint | Hito SemVer | Uso de IA como Apoyo / Tutoría | Verificación Realizada por el Equipo |
|---|---|---|---|
| **Día 1 · Mini-Sprint 1** | `v0.1.0-alpha` | Generación de línea base (`LICENSE`, `.gitignore`, `.env.example`, `package.json`), configuración Docker (`mysql:8.0` + `backend`), `src/server.js` mínimo (`/api/v1/health`) y 88 archivos vacíos del árbol oficial. | Validación de ramas GitFlow (`main` y `develop`), `git ls-files` (100 archivos, 0 secretos, 0 emojis), arranque de `docker compose up -d --build` y respuesta `200 OK` en `/api/v1/health`. |
| **Día 2 · Mini-Sprint 2** | `v0.2.0` | Pendiente de registro durante Sprint 2. | Pendiente de registro durante Sprint 2. |
| **Día 3 · Mini-Sprint 3** | `v1.0.0` | Pendiente de registro durante Sprint 3. | Pendiente de registro durante Sprint 3. |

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

### 4.2 Dev 2 (Analítica SQL, Core Frontend POO & Gráficos SVG)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `[Pendiente US-06]` | `[...]` | `[...]` | `[...]` |

### 4.3 Dev 3 (n8n Local, Qdrant Cloud Web, Gemini RAG & QA)
| Archivo / Módulo | Tipo de Apoyo Recibido | Validación Humana Ejecutada | PR / Commit de Referencia |
|---|---|---|---|
| `[Pendiente US-13]` | `[...]` | `[...]` | `[...]` |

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
- [ ] La réplica `knowledge_articles` <-> `sibila_knowledge_articles` (`3072` dims `Cosine`) fue auditada 1:1 con `npm run verify:replica`.
- [ ] Las 10 pruebas funcionales obligatorias fueron ejecutadas y documentadas en `docs/functional-tests-report.md`.
- [ ] `.env` quedó fuera de Git; `.env.example` está libre de claves, tokens y contraseñas.
- [ ] El historial de commits y PRs en `develop` y `main` refleja trabajo progresivo e individual de los 3 desarrolladores.
