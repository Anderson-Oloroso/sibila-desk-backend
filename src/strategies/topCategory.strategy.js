import { AnalyticsStrategy } from './analytics.strategy.js';

export class TopCategoryStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'topCategory');
  }

  async execute(filters) {
    const row = await this.repository.getTopCategory(filters);
    if (!row) {
      return null;
    }
    return {
      categoryId: Number(row.category_id),
      categoryCode: row.category_code,
      categoryName: row.category_name,
      totalIncidents: Number(row.total_incidents ?? 0),
      percentage: Number(row.percentage ?? 0)
    };
  }
}
