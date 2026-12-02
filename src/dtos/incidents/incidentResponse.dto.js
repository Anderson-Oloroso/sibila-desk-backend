import { BaseDto } from '../../core/base.dto.js';

export class IncidentResponseDto extends BaseDto {
  #data;

  constructor(incident) {
    super();
    this.#data = {
      id: incident.id,
      title: incident.title,
      description: incident.description,
      createdAt: incident.created_at,
      updatedAt: incident.updated_at,
      resolvedAt: incident.resolved_at || null,
      category: {
        id: incident.category_id,
        code: incident.category_code,
        name: incident.category_name
      },
      priority: {
        id: incident.priority_id,
        code: incident.priority_code,
        name: incident.priority_name,
        weight: incident.priority_weight,
        slaHours: incident.sla_hours
      },
      status: {
        id: incident.status_id,
        code: incident.status_code,
        name: incident.status_name,
        isFinal: Boolean(incident.is_final)
      },
      user: {
        id: incident.user_id,
        fullName: incident.user_full_name,
        email: incident.user_email,
        area: {
          id: incident.user_area_id,
          code: incident.user_area_code,
          name: incident.user_area_name
        }
      }
    };
  }

  toJSON() {
    return this.#data;
  }
}