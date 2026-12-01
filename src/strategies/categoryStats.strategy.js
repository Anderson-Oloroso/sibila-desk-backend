import { AnalyticsStrategy } from './analytics.strategy.js';

export class CategoryStatsStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'categoryStats');
  }

  async execute(filters) {
    const rows = await this.repository.getCategoryStats(filters);
    return rows.map((row) => ({
      categoryId: Number(row.category_id),
      categoryCode: row.category_code,
      categoryName: row.category_name,
      totalIncidents: Number(row.total_incidents ?? 0),
      percentage: Number(row.percentage ?? 0)
    }));
  }
}
