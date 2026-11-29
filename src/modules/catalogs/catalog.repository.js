import { BaseRepository } from '../../core/base.repository.js';

export class CatalogRepository extends BaseRepository {
  async getAllActiveCatalogs() {
    const [areas, roles, categories, statuses, priorities] = await Promise.all([
      this.query('SELECT id, code, name, description FROM areas WHERE is_active = 1 ORDER BY id ASC'),
      this.query('SELECT id, code, name, description FROM roles WHERE is_active = 1 ORDER BY id ASC'),
      this.query('SELECT id, code, name, description FROM categories WHERE is_active = 1 ORDER BY id ASC'),
      this.query('SELECT id, code, name, description, is_final, sort_order FROM incident_statuses ORDER BY sort_order ASC'),
      this.query('SELECT id, code, name, description, weight, sla_hours FROM priority_levels ORDER BY weight ASC')
    ]);

    return {
      areas,
      roles,
      categories,
      incidentStatuses: statuses,
      priorityLevels: priorities
    };
  }
}