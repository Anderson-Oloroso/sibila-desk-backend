import { BaseController } from '../../core/base.controller.js';
import { CreateArticleDto } from '../../dtos/knowledge/createArticle.dto.js';
import { UpdateArticleDto } from '../../dtos/knowledge/updateArticle.dto.js';
import { ToggleArticleStateDto } from '../../dtos/knowledge/toggleArticleState.dto.js';

export class ArticleController extends BaseController {
  #articleService;

  constructor(articleService) {
    super();
    this.#articleService = articleService;
    this.getArticleById = this.getArticleById.bind(this);
    this.getArticles = this.getArticles.bind(this);
    this.createArticle = this.createArticle.bind(this);
    this.updateArticle = this.updateArticle.bind(this);
    this.toggleState = this.toggleState.bind(this);
    this.syncQdrant = this.syncQdrant.bind(this);
    this.auditQdrant = this.auditQdrant.bind(this);
  }

  async getArticles (req, res, next){
    try {
      const filters = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
        categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
        search: req.query.search
      };
      const result = await this.#articleService.getArticles(filters, req.user);
      return this.ok(res, result, 'Articulos de conocimiento recuperados exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async getArticleById (req, res, next){
    try {
      const article = await this.#articleService.getArticleById(Number(req.params.id));
      return this.ok(res, article, 'Detalle del articulo obtenido');
    } catch (error) {
      next(error);
    }
  };

  async createArticle (req, res, next){
    try {
      const createDto = new CreateArticleDto(req.body);
      const newArticle = await this.#articleService.createArticle(createDto);
      return this.created(res, newArticle, 'Articulo de conocimiento creado');
    } catch (error) {
      next(error);
    }
  };

  async updateArticle (req, res, next){
    try {
      const updateDto = new UpdateArticleDto(req.body);
      const updated = await this.#articleService.updateArticle(Number(req.params.id), updateDto);
      return this.ok(res, updated, 'Articulo actualizado exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async toggleState (req, res, next){
    try {
      const toggleDto = new ToggleArticleStateDto(req.body);
      const updated = await this.#articleService.toggleState(Number(req.params.id), toggleDto);
      return this.ok(res, updated, 'Estado del articulo modificado exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async syncQdrant (req, res, next){
    try {
      const result = await this.#articleService.syncPendingArticles();
      return this.ok(res, result, 'Proceso de sincronizacion con Qdrant Cloud ejecutado');
    } catch (error) {
      next(error);
    }
  };

  async auditQdrant (req, res, next){
    try {
      const result = await this.#articleService.auditQdrantParity();
      return this.ok(res, result, 'Auditoria de paridad 1:1 con Qdrant Cloud ejecutada');
    } catch (error) {
      next(error);
    }
  };
}