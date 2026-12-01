import { QdrantClient } from '@qdrant/js-client-rest';
import { ExternalServiceError } from '../errors/externalService.error.js';
import { ValidationError } from '../errors/validation.error.js';

const DEFAULT_SCROLL_LIMIT = 100;
const MAX_SCROLL_LIMIT = 500;
const MAX_SCROLL_PAGES = 100;
const DEFAULT_TIMEOUT_MS = 15000;

export class QdrantSyncAdapter {
  #url;
  #apiKey;
  #collectionName;
  #timeoutMs;
  #client;

  constructor({ url, apiKey, collectionName, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
    this.#url = typeof url === 'string' ? url.trim().replace(/\/$/, '') : '';
    this.#apiKey = typeof apiKey === 'string' ? apiKey.trim() : '';
    this.#collectionName = typeof collectionName === 'string' && collectionName.trim()
      ? collectionName.trim()
      : 'sibila_knowledge_articles';
    const parsedTimeout = Number(timeoutMs);
    this.#timeoutMs = Number.isFinite(parsedTimeout) && parsedTimeout > 0
      ? parsedTimeout
      : DEFAULT_TIMEOUT_MS;

    const hasValidProtocol = /^https?:\/\//i.test(this.#url);
    this.#client = hasValidProtocol && this.#apiKey
      ? new QdrantClient({
          url: this.#url,
          apiKey: this.#apiKey,
          timeout: this.#timeoutMs
        })
      : null;
  }

  #ensureClient() {
    if (!this.#client) {
      throw new ExternalServiceError(
        'Configuracion de Qdrant Cloud incompleta o invalida (QDRANT_URL / QDRANT_API_KEY)',
        503
      );
    }
    return this.#client;
  }

  /**
   * Verifica la disponibilidad y conteo de puntos de la coleccion en Qdrant Cloud Web.
   */
  async checkCollectionHealth() {
    try {
      const client = this.#ensureClient();
      const info = await client.getCollection(this.#collectionName);
      return {
        collectionName: this.#collectionName,
        status: info.status || 'unknown',
        pointsCount: Number(info.points_count ?? 0),
        vectorSize: Number(info.config?.params?.vectors?.size ?? 0),
        distance: info.config?.params?.vectors?.distance || 'Cosine'
      };
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo al consultar el estado de la coleccion en Qdrant Cloud',
        503
      );
    }
  }

  /**
   * Recupera todos los identificadores enteros de puntos almacenados en Qdrant Cloud Web.
   */
  async getPointIds(pageSize = DEFAULT_SCROLL_LIMIT) {
    const safePageSize = Number.isInteger(pageSize) && pageSize >= 1 && pageSize <= MAX_SCROLL_LIMIT
      ? pageSize
      : DEFAULT_SCROLL_LIMIT;

    try {
      const client = this.#ensureClient();
      const collectedIds = [];
      let nextOffset = undefined;
      let pagesFetched = 0;

      do {
        if (pagesFetched >= MAX_SCROLL_PAGES) {
          break;
        }
        pagesFetched += 1;

        const response = await client.scroll(this.#collectionName, {
          limit: safePageSize,
          offset: nextOffset,
          with_payload: false,
          with_vector: false
        });

        const points = Array.isArray(response?.points) ? response.points : [];
        for (const point of points) {
          const parsedId = Number(point.id);
          if (Number.isInteger(parsedId) && parsedId > 0) {
            collectedIds.push(parsedId);
          }
        }

        nextOffset = response?.next_page_offset ?? null;
      } while (nextOffset !== null && nextOffset !== undefined);

      return Array.from(new Set(collectedIds)).sort((a, b) => a - b);
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo al listar los puntos de la coleccion en Qdrant Cloud',
        503
      );
    }
  }

  /**
   * Obtiene el payload espejo de un articulo especifico por su ID entero 1:1.
   */
  async getPointById(articleId) {
    const parsedId = Number(articleId);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      throw new ValidationError('El identificador del articulo debe ser un entero positivo');
    }

    try {
      const client = this.#ensureClient();
      const points = await client.retrieve(this.#collectionName, {
        ids: [parsedId],
        with_payload: true,
        with_vector: false
      });
      return points[0] || null;
    } catch (error) {
      if (error instanceof ExternalServiceError || error instanceof ValidationError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo al consultar el punto solicitado en Qdrant Cloud',
        503
      );
    }
  }

  /**
   * Audita la paridad 1:1 entre los IDs de MySQL 8 y los puntos en Qdrant Cloud Web.
   */
  async auditParity(mysqlArticleIds = [], syncPendingIds = []) {
    if (!Array.isArray(mysqlArticleIds) || !Array.isArray(syncPendingIds)) {
      throw new ValidationError('Los parametros de auditoria deben ser arreglos de identificadores');
    }

    const qdrantPointIds = await this.getPointIds();
    const normalizedMysqlIds = Array.from(
      new Set(
        mysqlArticleIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    ).sort((a, b) => a - b);

    const normalizedPending = Array.from(
      new Set(
        syncPendingIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    ).sort((a, b) => a - b);

    const mysqlSet = new Set(normalizedMysqlIds);
    const qdrantSet = new Set(qdrantPointIds);

    const missingInQdrant = normalizedMysqlIds.filter((id) => !qdrantSet.has(id));
    const orphanInQdrant = qdrantPointIds.filter((id) => !mysqlSet.has(id));

    const isInSync =
      normalizedMysqlIds.length === qdrantPointIds.length &&
      missingInQdrant.length === 0 &&
      orphanInQdrant.length === 0 &&
      normalizedPending.length === 0;

    return {
      collectionName: this.#collectionName,
      mysqlCount: normalizedMysqlIds.length,
      qdrantCount: qdrantPointIds.length,
      missingInQdrant,
      orphanInQdrant,
      syncPendingIds: normalizedPending,
      isInSync,
      auditedAt: new Date().toISOString()
    };
  }
}
