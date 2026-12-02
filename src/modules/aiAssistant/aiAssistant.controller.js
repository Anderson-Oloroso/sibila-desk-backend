import { BaseController } from '../../core/base.controller.js';
import { AssistRequestDto } from '../../dtos/aiAssistant/assistRequest.dto.js';
import { CreateRatingDto } from '../../dtos/aiAssistant/createRating.dto.js';

export class AiAssistantController extends BaseController {
  #aiAssistantService;

  constructor(aiAssistantService) {
    super();
    this.#aiAssistantService = aiAssistantService;
    this.chatAssist = this.chatAssist.bind(this);
    this.requestAssistance = this.requestAssistance.bind(this);
    this.getIncidentHistory = this.getIncidentHistory.bind(this);
    this.rateResponse = this.rateResponse.bind(this);
  }

  async chatAssist(req, res, next) {
    try {
      const assistDto = new AssistRequestDto(req.body);
      const result = await this.#aiAssistantService.chatAssist(assistDto);
      return this.ok(res, result, 'Consulta RAG procesada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  async requestAssistance(req, res, next) {
    try {
      const incidentId = Number(req.params.id);
      const assistDto = new AssistRequestDto(req.body);
      const result = await this.#aiAssistantService.requestAssistance(incidentId, assistDto, req.user);
      return this.ok(res, result, 'Asistencia tecnica RAG procesada exitosamente');
    } catch (error) {
      next(error);
    }
  }

  async getIncidentHistory(req, res, next) {
    try {
      const incidentId = Number(req.params.id);
      const history = await this.#aiAssistantService.getIncidentHistory(incidentId);
      return this.ok(res, history, 'Historial de asistencias IA recuperado exitosamente');
    } catch (error) {
      next(error);
    }
  }

  async rateResponse(req, res, next) {
    try {
      const responseId = Number(req.params.id);
      const ratingDto = new CreateRatingDto(req.body);
      const created = await this.#aiAssistantService.rateResponse(responseId, ratingDto, req.user);
      return this.created(res, created, 'Calificacion registrada exitosamente');
    } catch (error) {
      next(error);
    }
  }
}
