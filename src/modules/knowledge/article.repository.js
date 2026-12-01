import { BaseRepository } from '../../core/base.repository.js';

export class ArticleRepository extends BaseRepository {
  async findAll({ categoryId, search, isActive, isVerified, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('a.category_id = ?');
      params.push(categoryId);
    }
    if (isActive !== undefined) {
      conditions.push('a.is_active = ?');
      params.push(isActive ? 1 : 0);
    }
    if (isVerified !== undefined) {
      conditions.push('a.is_verified = ?');
      params.push(isVerified ? 1 : 0);
    }
    if (search) {
      conditions.push('(a.title LIKE ? OR a.problem LIKE ? OR a.symptoms LIKE ?)');
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM knowledge_articles a ${whereClause}`;
    const countRows = await this.query(countSql, params);
    const total = countRows[0]?.total || 0;

    const dataSql = `
      SELECT 
        a.id, a.title, a.problem, a.symptoms, a.cause, a.solution,
        a.is_active, a.is_verified, a.sync_pending, a.created_at, a.updated_at,
        c.id AS category_id, c.code AS category_code, c.name AS category_name
      FROM knowledge_articles a
      INNER JOIN categories c ON c.id = a.category_id
      ${whereClause}
      ORDER BY a.created_at DESC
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
        a.id, a.title, a.problem, a.symptoms, a.cause, a.solution,
        a.is_active, a.is_verified, a.sync_pending, a.created_at, a.updated_at,
        c.id AS category_id, c.code AS category_code, c.name AS category_name
      FROM knowledge_articles a
      INNER JOIN categories c ON c.id = a.category_id
      WHERE a.id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [id]);
    return rows[0] || null;
  }

  async findPendingSync() {
    const sql = `
      SELECT 
        a.id, a.title, a.problem, a.symptoms, a.cause, a.solution,
        a.is_active, a.is_verified, a.sync_pending, a.created_at, a.updated_at,
        c.id AS category_id, c.code AS category_code, c.name AS category_name
      FROM knowledge_articles a
      INNER JOIN categories c ON c.id = a.category_id
      WHERE a.sync_pending = 1
      ORDER BY a.id ASC
    `;
    return await this.query(sql);
  }

  async create({ title, problem, symptoms, cause, solution, categoryId }) {
    const sql = `
      INSERT INTO knowledge_articles (title, problem, symptoms, cause, solution, category_id, is_active, is_verified, sync_pending)
      VALUES (?, ?, ?, ?, ?, ?, 1, 0, 1)
    `;
    const result = await this.query(sql, [title, problem, symptoms, cause, solution, categoryId]);
    return result.insertId;
  }

  async update(id, { title, problem, symptoms, cause, solution, categoryId }) {
    const fields = [];
    const params = [];

    if (title) { fields.push('title = ?'); params.push(title); }
    if (problem) { fields.push('problem = ?'); params.push(problem); }
    if (symptoms) { fields.push('symptoms = ?'); params.push(symptoms); }
    if (cause) { fields.push('cause = ?'); params.push(cause); }
    if (solution) { fields.push('solution = ?'); params.push(solution); }
    if (categoryId) { fields.push('category_id = ?'); params.push(categoryId); }

    if (fields.length === 0) return;

    params.push(id);
    // El trigger trg_articles_before_update_sync fijará sync_pending = 1 automáticamente
    const sql = `UPDATE knowledge_articles SET ${fields.join(', ')} WHERE id = ?`;
    await this.query(sql, params);
  }

  async updateState(id, { isActive, isVerified }) {
    const fields = [];
    const params = [];

    if (isActive !== undefined) { fields.push('is_active = ?'); params.push(isActive ? 1 : 0); }
    if (isVerified !== undefined) { fields.push('is_verified = ?'); params.push(isVerified ? 1 : 0); }

    if (fields.length === 0) return;

    params.push(id);
    const sql = `UPDATE knowledge_articles SET ${fields.join(', ')} WHERE id = ?`;
    await this.query(sql, params);
  }

  async markSynced(id) {
    await this.callProcedure('sp_mark_article_synced', [id]);
  }

  async findAllSyncSnapshot() {
    const sql = `
      SELECT id, sync_pending
      FROM knowledge_articles
      ORDER BY id ASC
    `;
    return await this.query(sql);
  }
}