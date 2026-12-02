import { BaseService } from '../../core/base.service.js';
import { NotFoundError } from '../../errors/notFound.error.js';
import { ConflictError } from '../../errors/conflict.error.js';
import { ExternalServiceError } from '../../errors/externalService.error.js';
import { AssistResponseDto } from '../../dtos/aiAssistant/assistResponse.dto.js';

const NO_RESULTS_FALLBACK_MESSAGE =
  'No se encontraron articulos activos y verificados en la base de conocimiento con similitud suficiente para este incidente. Se recomienda escalar el caso a soporte especializado y documentar la solucion una vez resuelto.';

export class AiAssistantService extends BaseService {
  #incidentRepository;
  #aiQueryRepository;
  #aiResponseRepository;
  #ratingRepository;
  #n8nAdapter;
  #defaultThreshold;

  constructor({
    incidentRepository,
    aiQueryRepository,
    aiResponseRepository,
    ratingRepository,
    n8nAdapter,
    defaultThreshold = 0.65
  }) {
    super();
    this.#incidentRepository = incidentRepository;
    this.#aiQueryRepository = aiQueryRepository;
    this.#aiResponseRepository = aiResponseRepository;
    this.#ratingRepository = ratingRepository;
    this.#n8nAdapter = n8nAdapter;
    this.#defaultThreshold = Number(defaultThreshold) || 0.65;
  }

  async #filterActiveVerifiedSources(rawSources) {
    if (!Array.isArray(rawSources) || rawSources.length === 0) {
      return [];
    }

    const scoreByArticleId = new Map();
    for (const source of rawSources) {
      const articleId = Number(source.articleId ?? source.article_id);
      const score = Number(source.similarityScore ?? source.similarity_score ?? 0);
      if (Number.isInteger(articleId) && articleId > 0) {
        const previous = scoreByArticleId.get(articleId);
        if (previous === undefined || score > previous) {
          scoreByArticleId.set(articleId, score);
        }
      }
    }

    const uniqueIds = Array.from(scoreByArticleId.keys());
    if (uniqueIds.length === 0) {
      return [];
    }

    const activeRows = await this.#aiResponseRepository.findActiveVerifiedArticlesByIds(uniqueIds);
    return activeRows
      .map((row) => ({
        articleId: Number(row.article_id),
        title: row.title,
        categoryCode: row.category_code,
        categoryName: row.category_name,
        similarityScore: scoreByArticleId.get(Number(row.article_id)) ?? 0
      }))
      .sort((a, b) => b.similarityScore - a.similarityScore);
  }

  async chatAssist(assistDto) {
    const payload = assistDto.toJSON();
    const resolvedTitle = payload.title || '';
    const questionText = resolvedTitle
      ? `${resolvedTitle}: ${payload.description}`
      : payload.description;

    let ragResult;
    try {
      ragResult = await this.#n8nAdapter.triggerRagAssist({
        ...payload,
        title: resolvedTitle
      });
    } catch {
      throw new ExternalServiceError(
        'El servicio de asistencia inteligente no se encuentra disponible temporalmente. Intenta nuevamente mas tarde.',
        503
      );
    }

    const appliedThreshold = Number(ragResult?.appliedThreshold ?? this.#defaultThreshold);
    const status = String(ragResult?.status || '').toUpperCase();

    if (status === 'ERROR' || (status !== 'ANSWERED' && status !== 'NO_RESULTS')) {
      throw new ExternalServiceError(
        'El servicio de asistencia inteligente no pudo procesar la consulta en este momento.',
        503
      );
    }

    if (status === 'NO_RESULTS') {
      const noResultsText = ragResult.suggestedSolution || NO_RESULTS_FALLBACK_MESSAGE;
      return new AssistResponseDto({
        queryId: null,
        responseId: null,
        incidentId: null,
        status: 'NO_RESULTS',
        question: questionText,
        suggestedSolution: noResultsText,
        recommendedSteps: [],
        sources: [],
        appliedThreshold,
        modelUsed: ragResult.modelUsed || 'none',
        createdAt: new Date().toISOString()
      }).toJSON();
    }

    const verifiedSources = await this.#filterActiveVerifiedSources(ragResult.sources);
    if (verifiedSources.length === 0) {
      return new AssistResponseDto({
        queryId: null,
        responseId: null,
        incidentId: null,
        status: 'NO_RESULTS',
        question: questionText,
        suggestedSolution: NO_RESULTS_FALLBACK_MESSAGE,
        recommendedSteps: [],
        sources: [],
        appliedThreshold,
        modelUsed: 'none',
        createdAt: new Date().toISOString()
      }).toJSON();
    }

    const recommendedSteps = Array.isArray(ragResult.recommendedSteps)
      ? ragResult.recommendedSteps
      : [];

    return new AssistResponseDto({
      queryId: null,
      responseId: null,
      incidentId: null,
      status: 'ANSWERED',
      question: questionText,
      suggestedSolution: ragResult.suggestedSolution || '',
      recommendedSteps,
      sources: verifiedSources,
      appliedThreshold,
      modelUsed: ragResult.modelUsed || 'gemini-2.5-flash',
      createdAt: new Date().toISOString()
    }).toJSON();
  }

  async requestAssistance(incidentId, assistDto, user) {
    const incident = await this.#incidentRepository.findById(incidentId);
    if (!incident) {
      throw new NotFoundError(`No se encontro el incidente con identificador ${incidentId}`);
    }

    const payload = assistDto.toJSON();
    const resolvedTitle = payload.title || incident.title || '';
    const questionText = resolvedTitle
      ? `${resolvedTitle}: ${payload.description}`
      : payload.description;

    const queryId = await this.#aiQueryRepository.createPending({
      incidentId,
      userId: user.id,
      question: questionText
    });

    let ragResult;
    try {
      ragResult = await this.#n8nAdapter.triggerRagAssist({
        ...payload,
        title: resolvedTitle
      });
    } catch {
      await this.#aiQueryRepository.closeQuery({
        queryId,
        statusCode: 'ERROR',
        responseText: null,
        stepsJson: null,
        threshold: this.#defaultThreshold,
        model: 'none'
      });
      throw new ExternalServiceError(
        'El servicio de asistencia inteligente no se encuentra disponible temporalmente. Intenta nuevamente mas tarde.',
        503
      );
    }

    const appliedThreshold = Number(ragResult?.appliedThreshold ?? this.#defaultThreshold);
    const status = String(ragResult?.status || '').toUpperCase();

    if (status === 'ERROR' || (status !== 'ANSWERED' && status !== 'NO_RESULTS')) {
      await this.#aiQueryRepository.closeQuery({
        queryId,
        statusCode: 'ERROR',
        responseText: null,
        stepsJson: null,
        threshold: appliedThreshold,
        model: ragResult?.modelUsed || 'none'
      });
      throw new ExternalServiceError(
        'El servicio de asistencia inteligente no pudo procesar la consulta en este momento.',
        503
      );
    }

    if (status === 'NO_RESULTS') {
      const noResultsText = ragResult.suggestedSolution || NO_RESULTS_FALLBACK_MESSAGE;
      await this.#aiQueryRepository.closeQuery({
        queryId,
        statusCode: 'NO_RESULTS',
        responseText: noResultsText,
        stepsJson: [],
        threshold: appliedThreshold,
        model: ragResult.modelUsed || 'none'
      });
      const savedResponse = await this.#aiResponseRepository.findByQueryId(queryId);

      return new AssistResponseDto({
        queryId,
        responseId: savedResponse?.id ?? null,
        incidentId,
        status: 'NO_RESULTS',
        question: questionText,
        suggestedSolution: noResultsText,
        recommendedSteps: [],
        sources: [],
        appliedThreshold,
        modelUsed: ragResult.modelUsed || 'none',
        createdAt: savedResponse?.created_at ?? new Date().toISOString()
      }).toJSON();
    }

    // Doble validacion en MySQL: solo fuentes activas y verificadas (Prueba #6)
    const verifiedSources = await this.#filterActiveVerifiedSources(ragResult.sources);
    if (verifiedSources.length === 0) {
      await this.#aiQueryRepository.closeQuery({
        queryId,
        statusCode: 'NO_RESULTS',
        responseText: NO_RESULTS_FALLBACK_MESSAGE,
        stepsJson: [],
        threshold: appliedThreshold,
        model: 'none'
      });
      const savedResponse = await this.#aiResponseRepository.findByQueryId(queryId);

      return new AssistResponseDto({
        queryId,
        responseId: savedResponse?.id ?? null,
        incidentId,
        status: 'NO_RESULTS',
        question: questionText,
        suggestedSolution: NO_RESULTS_FALLBACK_MESSAGE,
        recommendedSteps: [],
        sources: [],
        appliedThreshold,
        modelUsed: 'none',
        createdAt: savedResponse?.created_at ?? new Date().toISOString()
      }).toJSON();
    }

    const recommendedSteps = Array.isArray(ragResult.recommendedSteps)
      ? ragResult.recommendedSteps
      : [];
    const modelUsed = ragResult.modelUsed || 'gemini-2.5-flash';

    await this.#aiQueryRepository.closeQuery({
      queryId,
      statusCode: 'ANSWERED',
      responseText: ragResult.suggestedSolution || '',
      stepsJson: recommendedSteps,
      threshold: appliedThreshold,
      model: modelUsed
    });

    const savedResponse = await this.#aiResponseRepository.findByQueryId(queryId);
    if (savedResponse) {
      await this.#aiResponseRepository.saveSources(savedResponse.id, verifiedSources);
    }

    return new AssistResponseDto({
      queryId,
      responseId: savedResponse?.id ?? null,
      incidentId,
      status: 'ANSWERED',
      question: questionText,
      suggestedSolution: ragResult.suggestedSolution || '',
      recommendedSteps,
      sources: verifiedSources,
      appliedThreshold,
      modelUsed,
      createdAt: savedResponse?.created_at ?? new Date().toISOString()
    }).toJSON();
  }

  async getIncidentHistory(incidentId) {
    const incident = await this.#incidentRepository.findById(incidentId);
    if (!incident) {
      throw new NotFoundError(`No se encontro el incidente con identificador ${incidentId}`);
    }

    const rows = await this.#aiQueryRepository.findByIncidentId(incidentId);
    const responseIds = rows
      .map((row) => row.response_id)
      .filter((id) => id !== null && id !== undefined);

    const allSources = await this.#aiResponseRepository.findSourcesByResponseIds(responseIds);
    const sourcesByResponse = new Map();
    for (const source of allSources) {
      const key = Number(source.response_id);
      if (!sourcesByResponse.has(key)) {
        sourcesByResponse.set(key, []);
      }
      sourcesByResponse.get(key).push(source);
    }

    return rows.map((row) => new AssistResponseDto({
      queryId: row.query_id,
      responseId: row.response_id,
      incidentId: row.incident_id,
      status: row.status_code,
      question: row.question,
      suggestedSolution: row.response_text || '',
      recommendedSteps: row.steps_json || [],
      sources: row.response_id ? (sourcesByResponse.get(Number(row.response_id)) || []) : [],
      appliedThreshold: row.applied_threshold ?? this.#defaultThreshold,
      modelUsed: row.model_used || 'none',
      rating: row.rating_id
        ? {
            id: row.rating_id,
            score: row.rating_score,
            comment: row.rating_comment,
            userId: row.rating_user_id,
            createdAt: row.rating_created_at
          }
        : null,
      createdAt: row.query_created_at
    }).toJSON());
  }

  async rateResponse(responseId, createRatingDto, user) {
    const aiResponse = await this.#aiResponseRepository.findById(responseId);
    if (!aiResponse) {
      throw new NotFoundError(`No se encontro la respuesta IA con identificador ${responseId}`);
    }

    const existing = await this.#ratingRepository.findByResponseId(responseId);
    if (existing) {
      throw new ConflictError('Esta respuesta IA ya cuenta con una calificacion registrada');
    }

    const { score, comment } = createRatingDto.toJSON();
    const ratingId = await this.#ratingRepository.create({
      responseId,
      userId: user.id,
      score,
      comment
    });

    const created = await this.#ratingRepository.findById(ratingId);
    return {
      id: Number(created.id),
      responseId: Number(created.response_id),
      userId: Number(created.user_id),
      score: Number(created.score),
      comment: created.comment || null,
      createdAt: created.created_at
    };
  }
}
