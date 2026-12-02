import { BaseRepository } from '../../core/base.repository.js';

export class IncidentRepository extends BaseRepository {
  async findAll({ categoryId, priorityId, statusId, startDate, endDate, areaId, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('i.category_id = ?');
      params.push(categoryId);
    }
    if (priorityId) {
      conditions.push('i.priority_id = ?');
      params.push(priorityId);
    }
    if (statusId) {
      conditions.push('i.status_id = ?');
      params.push(statusId);
    }
    if (startDate) {
      conditions.push('i.created_at >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('i.created_at <= ?');
      params.push(endDate);
    }
    // Aislamiento por Área para REQUESTER
    if (areaId) {
      conditions.push('u.area_id = ?');
      params.push(areaId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `
      SELECT COUNT(*) AS total
      FROM incidents i
      INNER JOIN users u ON u.id = i.user_id
      ${whereClause}
    `;
    const countRows = await this.query(countSql, params);
    const total = countRows[0]?.total || 0;

    const dataSql = `
      SELECT 
        i.id, i.title, i.description, i.created_at, i.updated_at, i.resolved_at,
        c.id AS category_id, c.code AS category_code, c.name AS category_name,
        p.id AS priority_id, p.code AS priority_code, p.name AS priority_name, p.weight AS priority_weight, p.sla_hours,
        s.id AS status_id, s.code AS status_code, s.name AS status_name, s.is_final,
        u.id AS user_id, u.full_name AS user_full_name, u.email AS user_email,
        a.id AS user_area_id, a.code AS user_area_code, a.name AS user_area_name
      FROM incidents i
      INNER JOIN categories c ON c.id = i.category_id
      INNER JOIN priority_levels p ON p.id = i.priority_id
      INNER JOIN incident_statuses s ON s.id = i.status_id
      INNER JOIN users u ON u.id = i.user_id
      INNER JOIN areas a ON a.id = u.area_id
      ${whereClause}
      ORDER BY i.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const rows = await this.query(dataSql, [...params, limit, offset]);

    return {
      items: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findById(id) {
    const sql = `
      SELECT 
        i.id, i.title, i.description, i.created_at, i.updated_at, i.resolved_at,
        c.id AS category_id, c.code AS category_code, c.name AS category_name,
        p.id AS priority_id, p.code AS priority_code, p.name AS priority_name, p.weight AS priority_weight, p.sla_hours,
        s.id AS status_id, s.code AS status_code, s.name AS status_name, s.is_final,
        u.id AS user_id, u.full_name AS user_full_name, u.email AS user_email,
        a.id AS user_area_id, a.code AS user_area_code, a.name AS user_area_name
      FROM incidents i
      INNER JOIN categories c ON c.id = i.category_id
      INNER JOIN priority_levels p ON p.id = i.priority_id
      INNER JOIN incident_statuses s ON s.id = i.status_id
      INNER JOIN users u ON u.id = i.user_id
      INNER JOIN areas a ON a.id = u.area_id
      WHERE i.id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [id]);
    return rows[0] || null;
  }

  async create({ title, description, categoryId, priorityId, userId }) {
    const defaultStatusId = 1; // 1 = OPEN
    const sql = `
      INSERT INTO incidents (title, description, category_id, priority_id, status_id, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await this.query(sql, [title, description, categoryId, priorityId, defaultStatusId, userId]);
    return result.insertId;
  }

  async update(id, { title, description, categoryId, priorityId }) {
    const fields = [];
    const params = [];

    if (title) { fields.push('title = ?'); params.push(title); }
    if (description) { fields.push('description = ?'); params.push(description); }
    if (categoryId) { fields.push('category_id = ?'); params.push(categoryId); }
    if (priorityId) { fields.push('priority_id = ?'); params.push(priorityId); }

    if (fields.length === 0) return;

    params.push(id);
    const sql = `UPDATE incidents SET ${fields.join(', ')} WHERE id = ?`;
    await this.query(sql, params);
  }

  async updateStatus(id, statusId) {
    // Solo actualizamos status_id: el trigger trg_incidents_before_update_status calcula resolved_at automáticamente
    const sql = `UPDATE incidents SET status_id = ? WHERE id = ?`;
    await this.query(sql, [statusId, id]);
  }
}