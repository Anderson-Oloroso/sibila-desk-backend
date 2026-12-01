import { QdrantClient } from '@qdrant/js-client-rest';
import { ExternalServiceError } from '../errors/externalService.error.js';

const DEFAULT_SCROLL_LIMIT = 100;

export class QdrantSyncAdapter {
  #url;
  #apiKey;
  #collectionName;
  #client;

  constructor({ url, apiKey, collectionName }) {
    this.#url = url?.replace(/\/$/, '') || '';
    this.#apiKey = apiKey || '';
    this.#collectionName = collectionName || 'sibila_knowledge_articles';
    this.#client = this.#url
      ? new QdrantClient({ url: this.#url, apiKey: this.#apiKey })
      : null;
  }

  #ensureClient() {
    if (!this.#client) {
      throw new ExternalServiceError(
        'Configuracion de Qdrant Cloud incompleta (QDRANT_URL no definida)',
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
        503,
        error.message
      );
    }
  }

  /**
   * Recupera todos los identificadores de puntos almacenados en Qdrant Cloud Web.
   */
  async getPointIds(pageSize = DEFAULT_SCROLL_LIMIT) {
    try {
      const client = this.#ensureClient();
      const collectedIds = [];
      let nextOffset = undefined;

      do {
        const response = await client.scroll(this.#collectionName, {
          limit: pageSize,
          offset: nextOffset,
          with_payload: false,
          with_vector: false
        });

        const points = Array.isArray(response?.points) ? response.points : [];
        for (const point of points) {
          collectedIds.push(Number(point.id));
        }

        nextOffset = response?.next_page_offset ?? null;
      } while (nextOffset !== null && nextOffset !== undefined);

      return collectedIds.sort((a, b) => a - b);
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo al listar los puntos de la coleccion en Qdrant Cloud',
        503,
        error.message
      );
    }
  }

  /**
   * Obtiene el payload espejo de un articulo especifico por su ID entero 1:1.
   */
  async getPointById(articleId) {
    try {
      const client = this.#ensureClient();
      const points = await client.retrieve(this.#collectionName, {
        ids: [Number(articleId)],
        with_payload: true,
        with_vector: false
      });
      return points[0] || null;
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        `Fallo al consultar el punto ${articleId} en Qdrant Cloud`,
        503,
        error.message
      );
    }
  }

  /**
   * Audita la paridad 1:1 entre los IDs de MySQL 8 y los puntos en Qdrant Cloud Web.
   */
  async auditParity(mysqlArticleIds, syncPendingIds = []) {
    const qdrantPointIds = await this.getPointIds();
    const normalizedMysqlIds = mysqlArticleIds.map((id) => Number(id)).sort((a, b) => a - b);
    const mysqlSet = new Set(normalizedMysqlIds);
    const qdrantSet = new Set(qdrantPointIds);

    const missingInQdrant = normalizedMysqlIds.filter((id) => !qdrantSet.has(id));
    const orphanInQdrant = qdrantPointIds.filter((id) => !mysqlSet.has(id));
    const normalizedPending = syncPendingIds.map((id) => Number(id)).sort((a, b) => a - b);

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
