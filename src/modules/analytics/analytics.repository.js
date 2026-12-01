import { BaseRepository } from '../../core/base.repository.js';

const GRANULARITY_SQL_FORMATS = Object.freeze({
  daily: '%Y-%m-%d',
  weekly: '%x-W%v'
});

export class AnalyticsRepository extends BaseRepository {
  #buildIncidentConditions(filters, alias = 'i') {
    const conditions = [];
    const params = [];

    if (filters.startDate) {
      conditions.push(`${alias}.created_at >= ?`);
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      conditions.push(`${alias}.created_at <= ?`);
      params.push(filters.endDate);
    }
    if (filters.categoryId) {
      conditions.push(`${alias}.category_id = ?`);
      params.push(filters.categoryId);
    }
    if (filters.priorityId) {
      conditions.push(`${alias}.priority_id = ?`);
      params.push(filters.priorityId);
    }

    return {
      whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
      joinAndClause: conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : '',
      params
    };
  }

  async getPeriodTotals(filters) {
    const { whereClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
      SELECT
        COUNT(*) AS total_incidents,
        COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents,
        COALESCE(SUM(CASE WHEN s.is_final = 0 THEN 1 ELSE 0 END), 0) AS open_incidents
      FROM incidents i
      INNER JOIN incident_statuses s ON s.id = i.status_id
      ${whereClause}
    `;
    const rows = await this.query(sql, params);
    return rows[0] || { total_incidents: 0, resolved_incidents: 0, open_incidents: 0 };
  }

  async getCategoryStats(filters) {
    const { whereClause, joinAndClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
      SELECT
        c.id AS category_id,
        c.code AS category_code,
        c.name AS category_name,
        COUNT(i.id) AS total_incidents,
        COALESCE(
          ROUND(
            COUNT(i.id) * 100.0 / NULLIF(
              (SELECT COUNT(*) FROM incidents i ${whereClause}),
              0
            ),
            2
          ),
          0.00
        ) AS percentage
      FROM categories c
      LEFT JOIN incidents i
        ON i.category_id = c.id
        ${joinAndClause}
      GROUP BY c.id, c.code, c.name
      ORDER BY total_incidents DESC, c.id ASC
    `;
    return await this.query(sql, [...params, ...params]);
  }

  async getTemporalTrend(filters, granularity = 'weekly') {
    const sqlFormat = GRANULARITY_SQL_FORMATS[granularity] || GRANULARITY_SQL_FORMATS.weekly;
    const { whereClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
      SELECT
        DATE_FORMAT(i.created_at, ?) AS period_label,
        COUNT(*) AS total_incidents,
        COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents
      FROM incidents i
      INNER JOIN incident_statuses s ON s.id = i.status_id
      ${whereClause}
      GROUP BY period_label
      ORDER BY period_label ASC
    `;
    return await this.query(sql, [sqlFormat, ...params]);
  }

  async getResolutionRate(filters) {
    const { whereClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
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
      INNER JOIN incident_statuses s ON s.id = i.status_id
      ${whereClause}
    `;
    const rows = await this.query(sql, params);
    return rows[0] || { total_incidents: 0, resolved_incidents: 0, resolution_rate: 0 };
  }

  async getGlobalAvgResolutionTime(filters) {
    const { whereClause, params } = this.#buildIncidentConditions(filters, 'i');
    const resolvedClause = whereClause
      ? `${whereClause} AND i.resolved_at IS NOT NULL`
      : 'WHERE i.resolved_at IS NOT NULL';

    const sql = `
      SELECT
        COUNT(*) AS resolved_count,
        COALESCE(
          ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.created_at, i.resolved_at) / 60.0), 2),
          0.00
        ) AS avg_resolution_hours
      FROM incidents i
      ${resolvedClause}
    `;
    const rows = await this.query(sql, params);
    return rows[0] || { resolved_count: 0, avg_resolution_hours: 0 };
  }

  async getAvgResolutionTimeByCategory(filters) {
    const { joinAndClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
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
        ${joinAndClause}
      GROUP BY c.id, c.code, c.name
      ORDER BY avg_resolution_hours DESC, c.id ASC
    `;
    return await this.query(sql, params);
  }

  async getTopCategory(filters) {
    const { whereClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
      SELECT
        c.id AS category_id,
        c.code AS category_code,
        c.name AS category_name,
        COUNT(i.id) AS total_incidents,
        COALESCE(
          ROUND(
            COUNT(i.id) * 100.0 / NULLIF(
              (SELECT COUNT(*) FROM incidents i ${whereClause}),
              0
            ),
            2
          ),
          0.00
        ) AS percentage
      FROM incidents i
      INNER JOIN categories c ON c.id = i.category_id
      ${whereClause}
      GROUP BY c.id, c.code, c.name
      ORDER BY total_incidents DESC, c.id ASC
      LIMIT 1
    `;
    const rows = await this.query(sql, [...params, ...params]);
    return rows[0] || null;
  }

  async getPriorityStats(filters) {
    const { whereClause, joinAndClause, params } = this.#buildIncidentConditions(filters, 'i');
    const sql = `
      SELECT
        p.id AS priority_id,
        p.code AS priority_code,
        p.name AS priority_name,
        p.weight,
        p.sla_hours,
        COUNT(i.id) AS total_incidents,
        COALESCE(
          ROUND(
            COUNT(i.id) * 100.0 / NULLIF(
              (SELECT COUNT(*) FROM incidents i ${whereClause}),
              0
            ),
            2
          ),
          0.00
        ) AS percentage
      FROM priority_levels p
      LEFT JOIN incidents i
        ON i.priority_id = p.id
        ${joinAndClause}
      GROUP BY p.id, p.code, p.name, p.weight, p.sla_hours
      ORDER BY p.weight DESC, p.id ASC
    `;
    return await this.query(sql, [...params, ...params]);
  }

  async getStoredProcedureSummary(filters) {
    const rows = await this.callProcedure('sp_get_analytics_summary', [
      filters.startDate || null,
      filters.endDate || null,
      filters.categoryId || null,
      filters.priorityId || null,
      filters.granularity || 'weekly'
    ]);
    const row = Array.isArray(rows) ? rows[0] : null;
    return {
      totalAiQueries: Number(row?.total_ai_queries ?? 0),
      avgAiRating: Number(row?.avg_ai_rating ?? 0)
    };
  }
}
