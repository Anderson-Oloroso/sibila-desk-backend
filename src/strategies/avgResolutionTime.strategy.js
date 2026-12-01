import { AnalyticsStrategy } from './analytics.strategy.js';

export class AvgResolutionTimeStrategy extends AnalyticsStrategy {
  constructor(repository) {
    super(repository, 'avgResolutionTime');
  }

  async execute(filters) {
    const [globalRow, byCategoryRows] = await Promise.all([
      this.repository.getGlobalAvgResolutionTime(filters),
      this.repository.getAvgResolutionTimeByCategory(filters)
    ]);

    return {
      overallAvgHours: Number(globalRow?.avg_resolution_hours ?? 0),
      resolvedCount: Number(globalRow?.resolved_count ?? 0),
      byCategory: byCategoryRows.map((row) => ({
        categoryId: Number(row.category_id),
        categoryCode: row.category_code,
        categoryName: row.category_name,
        resolvedCount: Number(row.resolved_count ?? 0),
        avgResolutionHours: Number(row.avg_resolution_hours ?? 0)
      }))
    };
  }
}
