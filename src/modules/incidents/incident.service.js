import { BaseService } from '../../core/base.service.js';
import { NotFoundError } from '../../errors/notFound.error.js';
import { ForbiddenError } from '../../errors/forbidden.error.js';
import { IncidentResponseDto } from '../../dtos/incidents/incidentResponse.dto.js';

export class IncidentService extends BaseService {
  #incidentRepository;

  constructor(incidentRepository) {
    super();
    this.#incidentRepository = incidentRepository;
  }

  async getIncidents(filters, user) {
    const areaId = user.roleCode === 'REQUESTER' ? user.areaId : null;

    const result = await this.#incidentRepository.findAll({
      ...filters,
      areaId
    });

    return {
      items: result.items.map((row) => new IncidentResponseDto(row).toJSON()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    };
  }

  async getIncidentById(id, user) {
    const row = await this.#incidentRepository.findById(id);
    if (!row) {
      throw new NotFoundError(`No se encontro el incidente con identificador ${id}`);
    }

    if (user.roleCode === 'REQUESTER' && row.user_area_id !== user.areaId) {
      throw new ForbiddenError('No tienes autorizacion para acceder a incidentes de otra area');
    }

    return new IncidentResponseDto(row).toJSON();
  }

  async createIncident(createDto, user) {
    const incidentId = await this.#incidentRepository.create({
      title: createDto.title,
      description: createDto.description,
      categoryId: createDto.categoryId,
      priorityId: createDto.priorityId,
      userId: user.id
    });

    const newIncident = await this.#incidentRepository.findById(incidentId);
    return new IncidentResponseDto(newIncident).toJSON();
  }

  async updateIncident(id, updateDto, user) {
    const existing = await this.getIncidentById(id, user);

    if (user.roleCode === 'REQUESTER' && existing.user.id !== user.id) {
      throw new ForbiddenError('Solo puedes editar incidentes reportados por ti mismo');
    }

    await this.#incidentRepository.update(id, updateDto);
    const updated = await this.#incidentRepository.findById(id);
    return new IncidentResponseDto(updated).toJSON();
  }

  async updateIncidentStatus(id, updateStatusDto, user) {
    if (user.roleCode === 'REQUESTER') {
      throw new ForbiddenError('Los usuarios de tipo Requester no tienen permisos para cambiar el estado de incidentes');
    }

    const existing = await this.#incidentRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`No se encontro el incidente con identificador ${id}`);
    }

    await this.#incidentRepository.updateStatus(id, updateStatusDto.statusId);
    const updated = await this.#incidentRepository.findById(id);
    return new IncidentResponseDto(updated).toJSON();
  }
}