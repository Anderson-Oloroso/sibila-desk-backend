import { BaseService } from '../../core/base.service.js';
import { AnalyticsSummaryDto } from '../../dtos/analytics/analyticsSummary.dto.js';

export class AnalyticsService extends BaseService {
  #analyticsRepository;
  #strategies;
  #trendStrategy;

  constructor({ analyticsRepository, strategies, trendStrategy }) {
    super();
    this.#analyticsRepository = analyticsRepository;
    this.#strategies = strategies;
    this.#trendStrategy = trendStrategy;
  }

  async getSummary(filterDto) {
    const filters = filterDto.toJSON();

    const [strategyResults, aiMetrics] = await Promise.all([
      Promise.all(
        this.#strategies.map(async (strategy) => [strategy.key, await strategy.execute(filters)])
      ),
      this.#analyticsRepository.getStoredProcedureSummary(filters)
    ]);

    const kpiMap = Object.fromEntries(strategyResults);

    return new AnalyticsSummaryDto({
      filters,
      periodTotal: kpiMap.periodTotal,
      categoryStats: kpiMap.categoryStats,
      temporalTrend: kpiMap.temporalTrend,
      resolutionRate: kpiMap.resolutionRate,
      avgResolutionTime: kpiMap.avgResolutionTime,
      topCategory: kpiMap.topCategory,
      priorityStats: kpiMap.priorityStats,
      aiMetrics
    }).toJSON();
  }

  async getTrend(filterDto) {
    const filters = filterDto.toJSON();
    const trend = await this.#trendStrategy.execute(filters);
    return {
      appliedFilters: filters,
      ...trend
    };
  }
}
