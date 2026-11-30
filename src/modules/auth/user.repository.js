import { BaseRepository } from '../../core/base.repository.js';

export class UserRepository extends BaseRepository {
  async findByEmail(email) {
    const sql = `
      SELECT 
        u.id, u.full_name, u.email, u.password_hash, u.is_active,
        r.id AS role_id, r.code AS role_code, r.name AS role_name,
        a.id AS area_id, a.code AS area_code, a.name AS area_name
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      INNER JOIN areas a ON a.id = u.area_id
      WHERE u.email = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [email]);
    return rows[0] || null;
  }

  async findById(id) {
    const sql = `
      SELECT 
        u.id, u.full_name, u.email, u.is_active,
        r.id AS role_id, r.code AS role_code, r.name AS role_name,
        a.id AS area_id, a.code AS area_code, a.name AS area_name
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      INNER JOIN areas a ON a.id = u.area_id
      WHERE u.id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [id]);
    return rows[0] || null;
  }

  async create({ fullName, email, passwordHash, areaId, roleId }) {
    const sql = `
      INSERT INTO users (full_name, email, password_hash, area_id, role_id, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `;
    const result = await this.query(sql, [fullName, email, passwordHash, areaId, roleId]);
    return result.insertId;
  }
}