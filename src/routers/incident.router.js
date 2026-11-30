import { BaseRouter } from '../core/base.router.js';
import { IncidentValidator } from '../modules/incidents/incident.validator.js';

export class IncidentRouter extends BaseRouter {
  #incidentController;
  #authMiddleware;

  constructor(incidentController, authMiddleware) {
    super();
    this.#incidentController = incidentController;
    this.#authMiddleware = authMiddleware;
    this._initializeRoutes();
  }

  _initializeRoutes() {
    this.router.use(this.#authMiddleware.authenticate());
    this.router.get( '/', IncidentValidator.queryFilterRules(), this.#incidentController.getIncidents );
    this.router.get( '/:id', this.#incidentController.getIncidentById);
    this.router.post( '/', IncidentValidator.createRules(), this.#incidentController.createIncident );
    this.router.put( '/:id', this.#incidentController.updateIncident );
    this.router.patch( '/:id/status', this.#authMiddleware.authorizeRoles('ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH'), IncidentValidator.updateStatusRules(), this.#incidentController.updateIncidentStatus );
  }
}