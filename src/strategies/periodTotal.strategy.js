import { AnalyticsStrategy } from './analytics.strategy.js';

export class PeriodTotalStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'periodTotal');
  }

  async execute(filters) {
    const row = await this.repository.getPeriodTotals(filters);
    return {
      totalIncidents: Number(row?.total_incidents ?? 0),
      resolvedIncidents: Number(row?.resolved_incidents ?? 0),
      openIncidents: Number(row?.open_incidents ?? 0)
    };
  }
}
