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

  #toIsoTimestamp(value) {
    if (!value) {
      return new Date().toISOString();
    }
    return value instanceof Date ? value.toISOString() : String(value);
  }

  #buildUpsertPayload(article) {
    return {
      mode: 'upsert',
      article: {
        article_id: Number(article.id),
        title: article.title,
        problem: article.problem,
        symptoms: article.symptoms || '',
        cause: article.cause || '',
        solution: article.solution,
        category_id: Number(article.category_id),
        category_code: article.category_code,
        category_name: article.category_name,
        is_active: Boolean(article.is_active),
        is_verified: Boolean(article.is_verified),
        created_at: this.#toIsoTimestamp(article.created_at),
        updated_at: this.#toIsoTimestamp(article.updated_at)
      }
    };
  }

  #buildSyncStatePayload(article) {
    return {
      mode: 'sync_state',
      article: {
        article_id: Number(article.id),
        is_active: Boolean(article.is_active),
        is_verified: Boolean(article.is_verified),
        updated_at: this.#toIsoTimestamp(article.updated_at)
      }
    };
  }

  async #syncArticleToN8n(article, mode = 'upsert') {
    const payload = mode === 'sync_state'
      ? this.#buildSyncStatePayload(article)
      : this.#buildUpsertPayload(article);

    try {
      const response = await this.#n8nAdapter.triggerArticleIndexing(payload);
      if (response && response.ok === false) {
        return false;
      }
      await this.#articleRepository.markSynced(article.id);
      return true;
    } catch (e) {
      // Queda sync_pending = 1 para reconciliación posterior
      return false;
    }
  }

  async createArticle(createDto) {
    const articleId = await this.#articleRepository.create(createDto.toJSON());
    const newArticle = await this.#articleRepository.findById(articleId);

    const synced = await this.#syncArticleToN8n(newArticle, 'upsert');
    if (synced) {
      newArticle.sync_pending = 0;
    }

    return new ArticleResponseDto(newArticle).toJSON();
  }

  async updateArticle(id, updateDto) {
    await this.getArticleById(id);
    await this.#articleRepository.update(id, updateDto.toJSON());
    const updated = await this.#articleRepository.findById(id);

    const synced = await this.#syncArticleToN8n(updated, 'upsert');
    if (synced) {
      updated.sync_pending = 0;
    }

    return new ArticleResponseDto(updated).toJSON();
  }

  async toggleState(id, toggleDto) {
    await this.getArticleById(id);
    await this.#articleRepository.updateState(id, toggleDto.toJSON());
    const updated = await this.#articleRepository.findById(id);

    const synced = await this.#syncArticleToN8n(updated, 'sync_state');
    if (synced) {
      updated.sync_pending = 0;
    }

    return new ArticleResponseDto(updated).toJSON();
  }

  async syncPendingArticles() {
    const pendingArticles = await this.#articleRepository.findPendingSync();
    const synced = [];

    for (const article of pendingArticles) {
      const ok = await this.#syncArticleToN8n(article, 'upsert');
      if (ok) {
        synced.push(article.id);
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