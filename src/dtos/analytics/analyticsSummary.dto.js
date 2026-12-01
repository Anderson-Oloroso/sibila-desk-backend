import { BaseDto } from '../../core/base.dto.js';

export class AnalyticsSummaryDto extends BaseDto {
  #data;

  constructor({
    filters,
    periodTotal,
    categoryStats,
    temporalTrend,
    resolutionRate,
    avgResolutionTime,
    topCategory,
    priorityStats,
    aiMetrics = null
  }) {
    super();
    this.#data = {
      appliedFilters: filters,
      kpis: {
        periodTotal,
        categoryStats,
        temporalTrend,
        resolutionRate,
        avgResolutionTime,
        topCategory,
        priorityStats
      },
      aiMetrics: aiMetrics || {
        totalAiQueries: 0,
        avgAiRating: 0
      },
      generatedAt: new Date().toISOString()
    };
  }

  toJSON() {
    return this.#data;
  }
}
