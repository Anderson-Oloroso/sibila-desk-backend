import { BaseService } from '../../core/base.service.js';
import { NotFoundError } from '../../errors/notFound.error.js';
import { ArticleResponseDto } from '../../dtos/knowledge/articleResponse.dto.js';

export class ArticleService extends BaseService {
  #articleRepository;
  #n8nAdapter;
  #qdrantSyncAdapter;

  constructor(articleRepository, n8nAdapter, qdrantSyncAdapter = null) {
    super();
    this.#articleRepository = articleRepository;
    this.#n8nAdapter = n8nAdapter;
    this.#qdrantSyncAdapter = qdrantSyncAdapter;
  }

  async getArticles(filters, user) {
    // Si es REQUESTER, solo ve artículos activos y verificados
    const isRequester = user.roleCode === 'REQUESTER';
    const result = await this.#articleRepository.findAll({
      ...filters,
      isActive: isRequester ? true : filters.isActive,
      isVerified: isRequester ? true : filters.isVerified
    });

    return {
      items: result.items.map((row) => new ArticleResponseDto(row).toJSON()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    };
  }

  async getArticleById(id) {
    const article = await this.#articleRepository.findById(id);
    if (!article) {
      throw new NotFoundError(`No se encontro el articulo con identificador ${id}`);
    }
    return new ArticleResponseDto(article).toJSON();
  }

  async createArticle(createDto) {
    const articleId = await this.#articleRepository.create(createDto.toJSON());
    const newArticle = await this.#articleRepository.findById(articleId);

    // Notificación en segundo plano a n8n para indexar
    try {
      await this.#n8nAdapter.triggerArticleIndexing({
        articleId,
        title: newArticle.title,
        problem: newArticle.problem,
        symptoms: newArticle.symptoms,
        cause: newArticle.cause,
        solution: newArticle.solution,
        categoryCode: newArticle.category_code
      });
      await this.#articleRepository.markSynced(articleId);
    } catch (e) {
      // Queda sync_pending = 1 para reconciliación posterior
    }

    return new ArticleResponseDto(newArticle).toJSON();
  }

  async updateArticle(id, updateDto) {
    await this.getArticleById(id);
    await this.#articleRepository.update(id, updateDto.toJSON());
    const updated = await this.#articleRepository.findById(id);
    return new ArticleResponseDto(updated).toJSON();
  }

  async toggleState(id, toggleDto) {
    await this.getArticleById(id);
    await this.#articleRepository.updateState(id, toggleDto.toJSON());
    const updated = await this.#articleRepository.findById(id);
    return new ArticleResponseDto(updated).toJSON();
  }

  async syncPendingArticles() {
    const pendingArticles = await this.#articleRepository.findPendingSync();
    const synced = [];

    for (const article of pendingArticles) {
      try {
        await this.#n8nAdapter.triggerArticleIndexing({
          articleId: article.id,
          title: article.title,
          problem: article.problem,
          symptoms: article.symptoms,
          cause: article.cause,
          solution: article.solution,
          categoryCode: article.category_code
        });
        await this.#articleRepository.markSynced(article.id);
        synced.push(article.id);
      } catch (e) {
        // Continúa con el siguiente
      }
    }

    return {
      totalPending: pendingArticles.length,
      syncedCount: synced.length,
      syncedIds: synced
    };
  }

  async auditQdrantParity() {
    if (!this.#qdrantSyncAdapter) {
      throw new NotFoundError('El adaptador de auditoria Qdrant no esta configurado');
    }

    const rows = await this.#articleRepository.findAllSyncSnapshot();
    const mysqlIds = rows.map((row) => Number(row.id));
    const syncPendingIds = rows
      .filter((row) => Boolean(row.sync_pending))
      .map((row) => Number(row.id));

    const [collection, parity] = await Promise.all([
      this.#qdrantSyncAdapter.checkCollectionHealth(),
      this.#qdrantSyncAdapter.auditParity(mysqlIds, syncPendingIds)
    ]);

    return {
      collection,
      parity
    };
  }
}