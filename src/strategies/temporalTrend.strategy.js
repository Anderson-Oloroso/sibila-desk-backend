import { AnalyticsStrategy } from './analytics.strategy.js';

export class TemporalTrendStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'temporalTrend');
  }

  async execute(filters) {
    const granularity = filters.granularity === 'daily' ? 'daily' : 'weekly';
    const rows = await this.repository.getTemporalTrend(filters, granularity);
    return {
      granularity,
      series: rows.map((row) => ({
        period: row.period_label,
        totalIncidents: Number(row.total_incidents ?? 0),
        resolvedIncidents: Number(row.resolved_incidents ?? 0)
      }))
    };
  }
}
