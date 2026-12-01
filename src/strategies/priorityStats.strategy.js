import { AnalyticsStrategy } from './analytics.strategy.js';

export class PriorityStatsStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'priorityStats');
  }

  async execute(filters) {
    const rows = await this.repository.getPriorityStats(filters);
    return rows.map((row) => ({
      priorityId: Number(row.priority_id),
      priorityCode: row.priority_code,
      priorityName: row.priority_name,
      weight: Number(row.weight ?? 0),
      slaHours: Number(row.sla_hours ?? 0),
      totalIncidents: Number(row.total_incidents ?? 0),
      percentage: Number(row.percentage ?? 0)
    }));
  }
}
