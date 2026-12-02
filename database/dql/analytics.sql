-- ============================================================================
-- Sibila Desk - Consultas DQL Oficiales de Analitica SQL Real (RF06 / US-06)
-- Motor: MySQL 8.0+ (InnoDB) | Esquema: sibila_desk
-- Uso: Contraste numerico exacto contra /api/v1/analytics/* y Dashboard SVG
-- ============================================================================

USE sibila_desk;

-- KPI 1: Total de incidentes por periodo (global, resueltos y abiertos)
SELECT
  COUNT(*) AS total_incidents,
  COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents,
  COALESCE(SUM(CASE WHEN s.is_final = 0 THEN 1 ELSE 0 END), 0) AS open_incidents
FROM incidents i
INNER JOIN incident_statuses s ON s.id = i.status_id;

-- KPI 2: Frecuencia y porcentaje de incidentes por categoria
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS total_incidents,
  ROUND(
    COUNT(i.id) * 100.0 / NULLIF((SELECT COUNT(*) FROM incidents), 0),
    2
  ) AS percentage
FROM categories c
LEFT JOIN incidents i ON i.category_id = c.id
GROUP BY c.id, c.code, c.name
ORDER BY total_incidents DESC, c.id ASC;

-- KPI 3a: Tendencia temporal diaria
SELECT
  DATE_FORMAT(i.created_at, '%Y-%m-%d') AS period_label,
  COUNT(*) AS total_incidents,
  COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents
FROM incidents i
INNER JOIN incident_statuses s ON s.id = i.status_id
GROUP BY period_label
ORDER BY period_label ASC;

-- KPI 3b: Tendencia temporal semanal (ISO Year-Week)
SELECT
  DATE_FORMAT(i.created_at, '%x-W%v') AS period_label,
  COUNT(*) AS total_incidents,
  COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents
FROM incidents i
INNER JOIN incident_statuses s ON s.id = i.status_id
GROUP BY period_label
ORDER BY period_label ASC;

-- KPI 4: Tasa de resolucion global (%)
SELECT
  COUNT(*) AS total_incidents,
  COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents,
  COALESCE(
    ROUND(
      SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0),
      2
    ),
    0.00
  ) AS resolution_rate
FROM incidents i
INNER JOIN incident_statuses s ON s.id = i.status_id;

-- KPI 5: Tiempo promedio de resolucion en horas por categoria
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS resolved_count,
  COALESCE(
    ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.created_at, i.resolved_at) / 60.0), 2),
    0.00
  ) AS avg_resolution_hours
FROM categories c
LEFT JOIN incidents i
  ON i.category_id = c.id
  AND i.resolved_at IS NOT NULL
GROUP BY c.id, c.code, c.name
ORDER BY avg_resolution_hours DESC, c.id ASC;

-- KPI 6: Categoria mas recurrente
SELECT
  c.id AS category_id,
  c.code AS category_code,
  c.name AS category_name,
  COUNT(i.id) AS total_incidents,
  COALESCE(
    ROUND(
      COUNT(i.id) * 100.0 / NULLIF((SELECT COUNT(*) FROM incidents), 0),
      2
    ),
    0.00
  ) AS percentage
FROM incidents i
INNER JOIN categories c ON c.id = i.category_id
GROUP BY c.id, c.code, c.name
ORDER BY total_incidents DESC, c.id ASC
LIMIT 1;

-- KPI 7: Distribucion de incidentes por nivel de prioridad
SELECT
  p.id AS priority_id,
  p.code AS priority_code,
  p.name AS priority_name,
  p.weight,
  p.sla_hours,
  COUNT(i.id) AS total_incidents,
  COALESCE(
    ROUND(
      COUNT(i.id) * 100.0 / NULLIF((SELECT COUNT(*) FROM incidents), 0),
      2
    ),
    0.00
  ) AS percentage
FROM priority_levels p
LEFT JOIN incidents i ON i.priority_id = p.id
GROUP BY p.id, p.code, p.name, p.weight, p.sla_hours
ORDER BY p.weight DESC, p.id ASC;

-- Auditoria directa via Stored Procedure consolidado
CALL sp_get_analytics_summary(NULL, NULL, NULL, NULL, 'weekly');
