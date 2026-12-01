import { BaseDto } from '../../core/base.dto.js';

export class AssistResponseDto extends BaseDto {
  #data;

  constructor({
    queryId,
    responseId = null,
    incidentId,
    status,
    question = null,
    suggestedSolution = '',
    recommendedSteps = [],
    sources = [],
    appliedThreshold = 0.72,
    modelUsed = 'none',
    rating = null,
    createdAt = null
  }) {
    super();

    let normalizedSteps = [];
    if (Array.isArray(recommendedSteps)) {
      normalizedSteps = recommendedSteps;
    } else if (typeof recommendedSteps === 'string' && recommendedSteps.trim()) {
      try {
        const parsed = JSON.parse(recommendedSteps);
        normalizedSteps = Array.isArray(parsed) ? parsed : [];
      } catch {
        normalizedSteps = [];
      }
    }

    const normalizedSources = Array.isArray(sources)
      ? sources.map((source) => ({
          articleId: Number(source.articleId ?? source.article_id),
          title: source.title || null,
          categoryCode: source.categoryCode ?? source.category_code ?? null,
          categoryName: source.categoryName ?? source.category_name ?? null,
          similarityScore: Number(source.similarityScore ?? source.similarity_score ?? 0)
        }))
      : [];

    this.#data = {
      queryId: Number(queryId),
      responseId: responseId !== null && responseId !== undefined ? Number(responseId) : null,
      incidentId: Number(incidentId),
      status,
      question,
      suggestedSolution: suggestedSolution || '',
      recommendedSteps: normalizedSteps,
      sources: normalizedSources,
      appliedThreshold: Number(appliedThreshold),
      modelUsed: modelUsed || 'none',
      rating: rating
        ? {
            id: Number(rating.id),
            score: Number(rating.score),
            comment: rating.comment || null,
            userId: Number(rating.userId ?? rating.user_id),
            createdAt: rating.createdAt ?? rating.created_at ?? null
          }
        : null,
      createdAt
    };
  }

  toJSON() {
    return this.#data;
  }
}
