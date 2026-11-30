import { ExternalServiceError } from '../errors/externalService.error.js';

export class N8nWebhookAdapter {
  #baseUrl;
  #indexWebhookPath;
  #ragWebhookPath;
  #internalKey;

  constructor({ baseUrl, indexWebhookPath, ragWebhookPath, internalKey }) {
    this.#baseUrl = baseUrl?.replace(/\/$/, '') || 'http://n8n:5678';
    this.#indexWebhookPath = indexWebhookPath || '/webhook/sibila-index-article';
    this.#ragWebhookPath = ragWebhookPath || '/webhook/sibila-rag-assist';
    this.#internalKey = internalKey;
  }

  /**
   * Flow 1: Notifica a n8n para generar embeddings con Gemini e indexar en Qdrant Cloud.
   */
  async triggerArticleIndexing(articlePayload) {
    const url = `${this.#baseUrl}${this.#indexWebhookPath}`;
    return await this.#sendWebhook(url, articlePayload);
  }

  /**
   * Flow 2: Envía consulta técnica a n8n para recuperación RAG.
   */
  async triggerRagAssist(ragPayload) {
    const url = `${this.#baseUrl}${this.#ragWebhookPath}`;
    return await this.#sendWebhook(url, ragPayload);
  }

  async #sendWebhook(url, payload) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-sibila-internal-key': this.#internalKey || ''
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000) // Timeout estricto de 15s
      });

      if (!response.ok) {
        throw new ExternalServiceError(
          `n8n webhook respondió con código HTTP ${response.status}`,
          502
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        throw error;
      }
      throw new ExternalServiceError(
        'Fallo de comunicación al conectar con el servicio de flujos n8n',
        503,
        error.message
      );
    }
  }
}