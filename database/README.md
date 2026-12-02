# Sibila Desk — Base de Datos Relacional (`MySQL 8.0+ InnoDB`)

> **Repositorio:** `sibila-desk-backend` · **Historia:** `US-02`  
> **Motor:** MySQL `8.0+` (`InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`) · **Esquema:** `sibila_desk`  
> **Arquitectura:** `6` Tablas Catálogo + `7` Tablas Core/IA + `2` Triggers + `3` Stored Procedures + Espejo 1:1 en Qdrant Cloud Web (`sibila_knowledge_articles`)

---

## 1. Diagrama Físico y Estructura de `database/`

![Modelo Físico Relacional MySQL 8 — Sibila Desk](./diagram/modelo-fisico-mysql.svg)

```text
database/
├── ddl/
│   ├── schema.sql      # Esquema sibila_desk, 6 catálogos, 7 tablas core/IA, FKs, CHECKs e índices
│   └── routines.sql    # 2 Triggers y 3 Stored Procedures para integridad y analítica
├── diagram/
│   └── modelo-fisico-mysql.svg # Diagrama Entidad-Relación físico oficial
├── dml/
│   └── seed.sql        # Carga semilla oficial (catálogos, 10 usuarios bcrypt, 25 artículos, 150 incidentes)
├── dql/
│   └── analytics.sql   # 7 consultas KPI SQL puras verificables y ejemplos CALL (US-06 · Dev 2)
└── README.md           # Esta guía técnica, diccionario de datos y credenciales demo
```

### Orden de Ejecución Obligatorio

1. `database/ddl/schema.sql` *(crea `sibila_desk`, las 13 tablas, restricciones e índices)*
2. `database/ddl/routines.sql` *(crea los 2 Triggers y 3 Stored Procedures)*
3. `database/dml/seed.sql` *(puebla catálogos, usuarios `bcrypt`, artículos y 150 incidentes)*
4. `database/dql/analytics.sql` *(solo lectura/auditoría de KPIs; propiedad de Dev 2 en `US-06`)*

### 1.1 Inicialización Automática con Docker Compose (Recomendado)

[docker-compose.yml](../docker-compose.yml) monta los scripts directamente en `/docker-entrypoint-initdb.d/` con orden numérico garantizado:
- `01-schema.sql` -> `./database/ddl/schema.sql`
- `02-routines.sql` -> `./database/ddl/routines.sql`
- `03-seed.sql` -> `./database/dml/seed.sql`

> **Nota de Docker:** `/docker-entrypoint-initdb.d/` solo se ejecuta cuando el volumen `sibila_mysql_data` se crea vacío. Para recargar todo desde cero tras editar `schema.sql`, `routines.sql` o `seed.sql`, ejecuta:

```bash
docker compose down -v
docker compose up -d
```

### 1.2 Ejecución Manual (MySQL en Contenedor o Local)

```bash
# Desde sibila-desk-backend contra el contenedor sibila-mysql
docker exec -i sibila-mysql mysql -u root -p < database/ddl/schema.sql
docker exec -i sibila-mysql mysql -u root -p < database/ddl/routines.sql
docker exec -i sibila-mysql mysql -u root -p < database/dml/seed.sql
```

```bash
# Contra una instancia MySQL 8 local
mysql -u root -p < database/ddl/schema.sql
mysql -u root -p < database/ddl/routines.sql
mysql -u root -p < database/dml/seed.sql
```

---

## 2. Diccionario de Datos (`13` Tablas · `snake_case` en Inglés)

Todas las tablas utilizan `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`.

### 2.1 Zona 1 · Tablas de Catálogos (`6`)

| Tabla | Columnas Clave | Semilla Exacta (`code` en `UPPER_SNAKE_CASE`) |
|---|---|---|
| `areas` | `id`, `code` (`UQ`), `name`, `description`, `is_active` | **5:** `IT_SUPPORT`, `INFRASTRUCTURE`, `APPLICATIONS`, `OPERATIONS`, `ADMINISTRATION` |
| `roles` | `id`, `code` (`UQ`), `name`, `description`, `is_active` | **4:** `ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH`, `REQUESTER` |
| `categories` | `id`, `code` (`UQ`), `name`, `description`, `is_active` | **5:** `SOFTWARE`, `HARDWARE`, `CONNECTIVITY`, `APPLICATIONS`, `IT_SERVICES` |
| `incident_statuses` | `id`, `code` (`UQ`), `name`, `description`, `is_final`, `sort_order` | **4:** `OPEN` (`is_final=0`, `sort_order=1`), `IN_PROGRESS` (`0`, `2`), `RESOLVED` (`1`, `3`), `CLOSED` (`1`, `4`) |
| `priority_levels` | `id`, `code` (`UQ`), `name`, `description`, `weight`, `sla_hours` | **4:** `LOW` (`1`, `48h`), `MEDIUM` (`2`, `24h`), `HIGH` (`3`, `8h`), `CRITICAL` (`4`, `4h`) |
| `ai_query_statuses` | `id`, `code` (`UQ`), `name`, `description` | **4:** `PENDING`, `ANSWERED`, `NO_RESULTS`, `ERROR` |

### 2.2 Zona 2 · Operaciones Core y Base de Conocimiento (`3`)

| Tabla | Columnas | Relaciones y Reglas |
|---|---|---|
| `users` | `id`, `full_name`, `email` (`UQ`), `password_hash`, `area_id`, `role_id`, `is_active`, `created_at` | `area_id -> areas.id`, `role_id -> roles.id`. `password_hash` almacena hashes `bcrypt` costo `10` (nunca texto plano). |
| `incidents` | `id`, `title`, `description`, `category_id`, `priority_id`, `status_id`, `user_id`, `created_at`, `updated_at`, `resolved_at` | `category_id -> categories.id`, `priority_id -> priority_levels.id`, `status_id -> incident_statuses.id`, `user_id -> users.id`. `CHECK (resolved_at IS NULL OR resolved_at >= created_at)`. |
| `knowledge_articles` | `id`, `title`, `problem`, `symptoms`, `cause`, `solution`, `category_id`, `is_active`, `is_verified`, `sync_pending`, `created_at`, `updated_at` | `category_id -> categories.id`. Fuente maestra 1:1 para la colección `sibila_knowledge_articles` en Qdrant Cloud Web (`point.id = knowledge_articles.id`, `3072` dims `Cosine`). |

### 2.3 Zona 3 · Asistencia RAG, Fuentes y Evaluaciones (`4`)

| Tabla | Columnas | Relaciones y Reglas |
|---|---|---|
| `ai_queries` | `id`, `incident_id`, `user_id`, `ai_status_id`, `question`, `created_at` | `incident_id -> incidents.id`, `user_id -> users.id`, `ai_status_id -> ai_query_statuses.id`. Registra cada consulta enviada al pipeline RAG. |
| `ai_responses` | `id`, `query_id` (`UQ`), `response_text`, `steps_json` (`JSON`), `applied_threshold`, `model_used`, `created_at` | `query_id -> ai_queries.id`. Relación 1:1 por consulta. |
| `response_sources` | `id`, `response_id`, `article_id`, `similarity_score` (`DECIMAL(5,4)`) | `response_id -> ai_responses.id` (`ON DELETE CASCADE`), `article_id -> knowledge_articles.id`. `UNIQUE (response_id, article_id)`. |
| `ratings` | `id`, `response_id` (`UQ`), `user_id`, `score` (`TINYINT`), `comment`, `created_at` | `response_id -> ai_responses.id`, `user_id -> users.id`. `CHECK (score BETWEEN 1 AND 5)`. Máximo una calificación por respuesta IA. |

---

## 3. Restricciones e Índices Estratégicos (`InnoDB`)

### 3.1 Restricciones `CHECK` y Claves Foráneas
- `chk_priority_weight`: `CHECK (weight BETWEEN 1 AND 4)` en `priority_levels`.
- `chk_incidents_resolved_at`: `CHECK (resolved_at IS NULL OR resolved_at >= created_at)` en `incidents`.
- `chk_ratings_score`: `CHECK (score BETWEEN 1 AND 5)` en `ratings`.
- Todas las claves foráneas aplican `ON UPDATE CASCADE ON DELETE RESTRICT` para impedir borrados huérfanos, excepto `fk_response_sources_response` (`ON DELETE CASCADE`).

### 3.2 Índices de Rendimiento (`7`)

| Índice | Tabla | Columnas | Propósito |
|---|---|---|---|
| `idx_users_area_role` | `users` | `(area_id, role_id, is_active)` | Validación rápida de usuarios activos por área/rol en JWT |
| `idx_incidents_date_cat` | `incidents` | `(created_at, category_id)` | Filtros por rango de fechas, categoría y KPI 1/2/3 |
| `idx_incidents_status_cat` | `incidents` | `(status_id, category_id, created_at, resolved_at)` | Tasa de resolución (KPI 4) y tiempo promedio por categoría (KPI 5) |
| `idx_incidents_priority` | `incidents` | `(priority_id, created_at)` | Distribución por prioridad (KPI 7) y filtros combinados |
| `idx_articles_active_verified` | `knowledge_articles` | `(is_active, is_verified, category_id)` | Doble verificación de fuentes activas/verificadas en RAG |
| `idx_articles_sync_pending` | `knowledge_articles` | `(sync_pending)` | Detección rápida de artículos pendientes de replicar a Qdrant Cloud |
| `idx_ai_queries_incident_date` | `ai_queries` | `(incident_id, created_at)` | Historial cronológico de asistencias IA por incidente |

---

## 4. Triggers y Stored Procedures (`database/ddl/routines.sql`)

### 4.1 Triggers (`2`)

1. **`trg_incidents_before_update_status`** (`BEFORE UPDATE ON incidents`):
   - Detecta cambio de `status_id` consultando `incident_statuses.is_final`.
   - Si pasa a estado final (`is_final = 1`: `RESOLVED` o `CLOSED`) y `NEW.resolved_at IS NULL`, asigna `SET NEW.resolved_at = NOW()`.
   - Si se reabre hacia un estado no final (`is_final = 0`: `OPEN` o `IN_PROGRESS`), limpia `SET NEW.resolved_at = NULL`.
2. **`trg_articles_before_update_sync`** (`BEFORE UPDATE ON knowledge_articles`):
   - Si cambia `title`, `problem`, `symptoms`, `cause`, `solution`, `category_id`, `is_active` o `is_verified` (comparación `NULL`-safe `<=>`), fija `NEW.sync_pending = 1` y `NEW.updated_at = NOW()`.

### 4.2 Stored Procedures (`3`)

1. **`sp_get_analytics_summary(p_start_date, p_end_date, p_category_id, p_priority_id, p_granularity)`**
   - Calcula en una sola llamada SQL: `total_incidents`, `resolved_incidents`, `open_incidents`, `resolution_rate`, `avg_resolution_hours`, `total_ai_queries`, `avg_ai_rating` y retorna `granularity`.
   - Ejemplo de llamada:
     ```sql
     CALL sp_get_analytics_summary(NULL, NULL, NULL, NULL, 'weekly');
     ```
2. **`sp_close_ai_query(p_query_id, p_status_code, p_response_text, p_steps_json, p_threshold, p_model)`**
   - Ejecuta una transacción atómica (`START TRANSACTION` / `COMMIT` / `ROLLBACK` ante `SQLEXCEPTION`): resuelve `ai_query_statuses.id` desde `p_status_code`, actualiza `ai_queries.ai_status_id` e inserta en `ai_responses` cuando `p_response_text IS NOT NULL`.
3. **`sp_mark_article_synced(p_article_id)`**
   - Fija `sync_pending = 0` en `knowledge_articles` tras confirmar que el `upsert` en Qdrant Cloud Web (`3072` dims `Cosine`) concluyó correctamente.

> **Frontera SQL vs Node.js:** La validación de JWT, comparación de hashes `bcrypt`, autorización por rol/área y llamadas HTTP hacia n8n, Google Gemini o Qdrant Cloud residen exclusivamente en Express (`src/`), nunca dentro de MySQL.

---

## 5. Dataset Semilla Oficial (`database/dml/seed.sql`)

- **Catálogos:** `5` áreas, `4` roles, `5` categorías, `4` estados de incidente, `4` prioridades y `4` estados IA.
- **Usuarios (`10`):** hashes `bcrypt` reales de costo `10`, cubriendo los `4` roles y las `5` áreas.
- **Artículos técnicos (`25`):** exactamente `5` artículos por categoría (`is_active = 1`, `is_verified = 1`, `sync_pending = 1` para indexación inicial en Qdrant Cloud vía Flow 1 de n8n).
- **Incidentes históricos (`150`):** ventana histórica de ~90 días (`2026-08-30` a `2026-11-27`) con coherencia estricta en `resolved_at`:
  - `OPEN` (`18`) e `IN_PROGRESS` (`24`): `is_final = 0` -> `resolved_at = NULL`.
  - `RESOLVED` (`52`) y `CLOSED` (`56`): `is_final = 1` -> `resolved_at` real entre `1.17` y `42.63` horas después de `created_at`, variando por prioridad (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) y categoría.
  - Distribución por categoría: `CONNECTIVITY` (`38`), `APPLICATIONS` (`34`), `SOFTWARE` (`30`), `HARDWARE` (`26`), `IT_SERVICES` (`22`).
  - Métrica global base (`sp_get_analytics_summary`): `150` totales, `108` resueltos/cerrados, `42` abiertos/en progreso, tasa de resolución `72.00%`, promedio de resolución `14.74` horas.

---

## 6. Cuentas Demo de Prueba (`users` · `bcrypt` Costo `10`)

> En `users.password_hash` solo se almacenan hashes `$2b$10$...`. Las siguientes credenciales corresponden a las contraseñas en texto claro para pruebas locales y Swagger (`/api/docs`):

| ID | Nombre | Email | Rol (`role_id`) | Área (`area_id`) | Contraseña Demo |
|---|---|---|---|---|---|
| `1` | Henrik Anderson Oloroso | `admin@sibiladesk.local` | `ADMIN` (`1`) | `IT_SUPPORT` (`1`) | `SibilaAdmin2026!` |
| `2` | Camila Mendoza Ruiz | `lead.support@sibiladesk.local` | `SUPPORT_LEAD` (`2`) | `IT_SUPPORT` (`1`) | `SibilaLead2026!` |
| `3` | Mateo Villalobos Cruz | `lead.infra@sibiladesk.local` | `SUPPORT_LEAD` (`2`) | `INFRASTRUCTURE` (`2`) | `SibilaLead2026!` |
| `4` | Valeria Paredes Soto | `tech.software@sibiladesk.local` | `SUPPORT_TECH` (`3`) | `IT_SUPPORT` (`1`) | `SibilaTech2026!` |
| `5` | Diego Navarro Leon | `tech.network@sibiladesk.local` | `SUPPORT_TECH` (`3`) | `INFRASTRUCTURE` (`2`) | `SibilaTech2026!` |
| `6` | Sofia Castillo Vega | `tech.apps@sibiladesk.local` | `SUPPORT_TECH` (`3`) | `APPLICATIONS` (`3`) | `SibilaTech2026!` |
| `7` | Lucas Herrera Diaz | `ops.requester1@sibiladesk.local` | `REQUESTER` (`4`) | `OPERATIONS` (`4`) | `SibilaReq2026!` |
| `8` | Elena Morales Reyes | `ops.requester2@sibiladesk.local` | `REQUESTER` (`4`) | `OPERATIONS` (`4`) | `SibilaReq2026!` |
| `9` | Andres Silva Fuentes | `admin.requester@sibiladesk.local` | `REQUESTER` (`4`) | `ADMINISTRATION` (`5`) | `SibilaReq2026!` |
| `10` | Paula Jimenez Ortiz | `apps.requester@sibiladesk.local` | `REQUESTER` (`4`) | `APPLICATIONS` (`3`) | `SibilaReq2026!` |

---

## 7. Cómo Entrar al Contenedor y Validar la Base de Datos

### 7.1 Entrar al Contenedor `sibila-mysql`

```bash
# Opción 1: Entrar directo al cliente interactivo de MySQL 8 (solicita contraseña de root o sibila_user)
docker exec -it sibila-mysql mysql -u root -p sibila_desk

# Opción 2: Entrar a la consola bash del contenedor y luego abrir MySQL
docker exec -it sibila-mysql bash
mysql -u root -p sibila_desk

# Opción 3: Ejecutar una consulta puntual en una sola línea desde el host
docker exec -it sibila-mysql mysql -u root -p sibila_desk -e "SELECT COUNT(*) AS incoherent_incidents FROM incidents i INNER JOIN incident_statuses s ON s.id = i.status_id WHERE (s.is_final = 0 AND i.resolved_at IS NOT NULL) OR (s.is_final = 1 AND i.resolved_at IS NULL);"
```

### 7.2 Consultas de Verificación Rápida Post-Carga

```sql
USE sibila_desk;

-- 1. Validación obligatoria de coherencia entre estados y resolved_at (debe devolver 0)
SELECT COUNT(*) AS incoherent_incidents
FROM incidents i
INNER JOIN incident_statuses s ON s.id = i.status_id
WHERE (s.is_final = 0 AND i.resolved_at IS NOT NULL)
   OR (s.is_final = 1 AND i.resolved_at IS NULL);

-- 2. Conteos oficiales de catálogos, usuarios, artículos e incidentes
SELECT 'areas' AS tbl, COUNT(*) AS total FROM areas
UNION ALL SELECT 'roles', COUNT(*) FROM roles
UNION ALL SELECT 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'incident_statuses', COUNT(*) FROM incident_statuses
UNION ALL SELECT 'priority_levels', COUNT(*) FROM priority_levels
UNION ALL SELECT 'ai_query_statuses', COUNT(*) FROM ai_query_statuses
UNION ALL SELECT 'users', COUNT(*) FROM users
UNION ALL SELECT 'knowledge_articles', COUNT(*) FROM knowledge_articles
UNION ALL SELECT 'incidents', COUNT(*) FROM incidents;

-- 3. Verifica 2 Triggers y 3 Stored Procedures
SHOW TRIGGERS FROM sibila_desk;
SHOW PROCEDURE STATUS WHERE Db = 'sibila_desk';

-- 4. Prueba directa del Stored Procedure analítico
CALL sp_get_analytics_summary(NULL, NULL, NULL, NULL, 'weekly');
```
