import { ExternalServiceError } from '../errors/externalService.error.js';

const DEFAULT_INDEX_TIMEOUT_MS = 15000;
const DEFAULT_RAG_TIMEOUT_MS = 30000;

export class N8nWebhookAdapter {
  #baseUrl;
  #indexWebhookPath;
  #ragWebhookPath;
  #internalKey;
  #indexTimeoutMs;
  #ragTimeoutMs;

  constructor({
    baseUrl,
    indexWebhookPath,
    ragWebhookPath,
    internalKey,
    indexTimeoutMs = DEFAULT_INDEX_TIMEOUT_MS,
    ragTimeoutMs = DEFAULT_RAG_TIMEOUT_MS
  }) {
    this.#baseUrl = baseUrl?.replace(/\/$/, '') || 'http://n8n:5678';
    this.#indexWebhookPath = indexWebhookPath || '/webhook/sibila-index-article';
    this.#ragWebhookPath = ragWebhookPath || '/webhook/sibila-rag-assist';
    this.#internalKey = internalKey;
    this.#indexTimeoutMs = Number(indexTimeoutMs) > 0 ? Number(indexTimeoutMs) : DEFAULT_INDEX_TIMEOUT_MS;
    this.#ragTimeoutMs = Number(ragTimeoutMs) > 0 ? Number(ragTimeoutMs) : DEFAULT_RAG_TIMEOUT_MS;
  }

  /**
   * Flow 1: Notifica a n8n para generar embeddings con Gemini e indexar en Qdrant Cloud.
   */
  async triggerArticleIndexing(articlePayload) {
    const url = `${this.#baseUrl}${this.#indexWebhookPath}`;
    return await this.#sendWebhook(url, articlePayload, this.#indexTimeoutMs);
  }

  /**
   * Flow 2: Envía consulta técnica a n8n para recuperación RAG.
   */
  async triggerRagAssist(ragPayload) {
    const url = `${this.#baseUrl}${this.#ragWebhookPath}`;
    return await this.#sendWebhook(url, ragPayload, this.#ragTimeoutMs);
  }

  async #sendWebhook(url, payload, timeoutMs) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-sibila-internal-key': this.#internalKey || ''
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!response.ok) {
        const mappedStatus = response.status === 503 ? 503 : 502;
        throw new ExternalServiceError(
          `El servicio de flujos n8n respondio con estado HTTP ${response.status}`,
          mappedStatus
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo de comunicacion al conectar con el servicio de flujos n8n',
        503
      );
    }
  }
}
