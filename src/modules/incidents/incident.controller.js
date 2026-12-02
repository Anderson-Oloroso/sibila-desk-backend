import { BaseController } from '../../core/base.controller.js';
import { CreateIncidentDto } from '../../dtos/incidents/createIncident.dto.js';
import { UpdateIncidentDto } from '../../dtos/incidents/updateIncident.dto.js';
import { UpdateIncidentStatusDto } from '../../dtos/incidents/updateIncidentStatus.dto.js';

export class IncidentController extends BaseController {
  #incidentService;

  constructor(incidentService) {
    super();
    this.#incidentService = incidentService;
    this.getIncidentById = this.getIncidentById.bind(this);
    this.getIncidents = this.getIncidents.bind(this);
    this.createIncident = this.createIncident.bind(this);
    this.updateIncident = this.updateIncident.bind(this);
    this.updateIncidentStatus = this.updateIncidentStatus.bind(this);
  }

   async getIncidents (req, res, next) {
    try {
      const filters = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
        categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
        priorityId: req.query.priorityId ? Number(req.query.priorityId) : undefined,
        statusId: req.query.statusId ? Number(req.query.statusId) : undefined,
        startDate: req.query.startDate,
        endDate: req.query.endDate
      };

      const result = await this.#incidentService.getIncidents(filters, req.user);
      return this.ok(res, result, 'Incidentes recuperados exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async getIncidentById (req, res, next){
    try {
      const incident = await this.#incidentService.getIncidentById(Number(req.params.id), req.user);
      return this.ok(res, incident, 'Detalle del incidente obtenido');
    } catch (error) {
      next(error);
    }
  };

  async createIncident (req, res, next){
    try {
      const createDto = new CreateIncidentDto(req.body);
      const newIncident = await this.#incidentService.createIncident(createDto, req.user);
      return this.created(res, newIncident, 'Incidente reportado exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async updateIncident (req, res, next) {
    try {
      const updateDto = new UpdateIncidentDto(req.body);
      const updated = await this.#incidentService.updateIncident(Number(req.params.id), updateDto, req.user);
      return this.ok(res, updated, 'Incidente actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async updateIncidentStatus (req, res, next) {
    try {
      const updateStatusDto = new UpdateIncidentStatusDto(req.body);
      const updated = await this.#incidentService.updateIncidentStatus(Number(req.params.id), updateStatusDto, req.user);
      return this.ok(res, updated, 'Estado del incidente actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  };
}