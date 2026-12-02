import { BaseDto } from '../../core/base.dto.js';

const ALLOWED_GRANULARITIES = new Set(['daily', 'weekly']);

export class AnalyticsFilterDto extends BaseDto {
  #startDate;
  #endDate;
  #categoryId;
  #priorityId;
  #granularity;

  constructor({ startDate, endDate, categoryId, priorityId, granularity } = {}) {
    super();
    this.#startDate = this.#normalizeStartDate(startDate);
    this.#endDate = this.#normalizeEndDate(endDate);
    this.#categoryId = this.#normalizePositiveInt(categoryId);
    this.#priorityId = this.#normalizePositiveInt(priorityId);
    const normalizedGranularity = typeof granularity === 'string'
      ? granularity.trim().toLowerCase()
      : 'weekly';
    this.#granularity = ALLOWED_GRANULARITIES.has(normalizedGranularity)
      ? normalizedGranularity
      : 'weekly';
  }

  #normalizeStartDate(value) {
    if (typeof value !== 'string' || !value.trim()) {
      return null;
    }
    const trimmed = value.trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed} 00:00:00` : trimmed;
  }

  #normalizeEndDate(value) {
    if (typeof value !== 'string' || !value.trim()) {
      return null;
    }
    const trimmed = value.trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed} 23:59:59` : trimmed;
  }

  #normalizePositiveInt(value) {
    if (value === undefined || value === null || value === '') {
      return null;
    }
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }

  get startDate() { return this.#startDate; }
  get endDate() { return this.#endDate; }
  get categoryId() { return this.#categoryId; }
  get priorityId() { return this.#priorityId; }
  get granularity() { return this.#granularity; }

  toJSON() {
    return {
      startDate: this.#startDate,
      endDate: this.#endDate,
      categoryId: this.#categoryId,
      priorityId: this.#priorityId,
      granularity: this.#granularity
    };
  }
}
