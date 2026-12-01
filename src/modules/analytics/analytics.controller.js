import { BaseController } from '../../core/base.controller.js';
import { AnalyticsFilterDto } from '../../dtos/analytics/analyticsFilter.dto.js';

export class AnalyticsController extends BaseController {
  #analyticsService;

  constructor(analyticsService) {
    super();
    this.#analyticsService = analyticsService;
    this.getSummary = this.getSummary.bind(this);
    this.getTrend = this.getTrend.bind(this);
  }

  async getSummary(req, res, next) {
    try {
      const filterDto = new AnalyticsFilterDto(req.query);
      const summary = await this.#analyticsService.getSummary(filterDto);
      return this.ok(res, summary, 'Resumen analitico de KPIs recuperado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  async getTrend(req, res, next) {
    try {
      const filterDto = new AnalyticsFilterDto(req.query);
      const trend = await this.#analyticsService.getTrend(filterDto);
      return this.ok(res, trend, 'Tendencia temporal de incidentes recuperada exitosamente');
    } catch (error) {
      next(error);
    }
  }
}
