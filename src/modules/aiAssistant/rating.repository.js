import { BaseRepository } from '../../core/base.repository.js';

export class RatingRepository extends BaseRepository {
  async create({ responseId, userId, score, comment }) {
    const sql = `
      INSERT INTO ratings (response_id, user_id, score, comment)
      VALUES (?, ?, ?, ?)
    `;
    const result = await this.query(sql, [responseId, userId, score, comment]);
    return result.insertId;
  }

  async findById(id) {
    const sql = `
      SELECT id, response_id, user_id, score, comment, created_at
      FROM ratings
      WHERE id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [id]);
    return rows[0] || null;
  }

  async findByResponseId(responseId) {
    const sql = `
      SELECT id, response_id, user_id, score, comment, created_at
      FROM ratings
      WHERE response_id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [responseId]);
    return rows[0] || null;
  }
}
