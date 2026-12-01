import { AnalyticsStrategy } from './analytics.strategy.js';

export class ResolutionRateStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'resolutionRate');
  }

  async execute(filters) {
    const row = await this.repository.getResolutionRate(filters);
    return {
      totalIncidents: Number(row?.total_incidents ?? 0),
      resolvedIncidents: Number(row?.resolved_incidents ?? 0),
      resolutionRate: Number(row?.resolution_rate ?? 0)
    };
  }
}
