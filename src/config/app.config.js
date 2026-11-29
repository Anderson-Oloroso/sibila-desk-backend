export class AppConfig {
  static #instance = null;
  constructor() {
    if (AppConfig.#instance) {
      return AppConfig.#instance;
    }
    // Carga el archivo .env de forma nativa (Node v20.6.0+)
    try {
      process.loadEnvFile(); 
    } catch (error) {
      console.warn('No se encontró archivo .env, usando variables del sistema.');
    }

    this.env = Object.freeze({
      // Aplicación
      NODE_ENV: process.env.NODE_ENV || 'development',
      PORT: Number(process.env.PORT) || 3000,
      APP_VERSION: process.env.APP_VERSION || null,
      CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:8080',

      // MySQL 8 (InnoDB)
      DB_HOST: process.env.DB_HOST || 'mysql',
      DB_PORT: Number(process.env.DB_PORT) || 3306,
      DB_NAME: process.env.DB_NAME || 'sibila_desk',
      DB_USER: process.env.DB_USER || 'sibila_user',
      DB_PASSWORD: process.env.DB_PASSWORD || 'sibila_dev_pass',
      DB_ROOT_PASSWORD: process.env.DB_ROOT_PASSWORD || 'sibila_root_pass',

      // JWT Authentication
      JWT_SECRET: process.env.JWT_SECRET || null,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',

      // n8n Local (Docker sibila-net)
      N8N_BASE_URL: process.env.N8N_BASE_URL || 'http://n8n:5678',
      N8N_INDEX_WEBHOOK_PATH: process.env.N8N_INDEX_WEBHOOK_PATH || '/webhook/sibila-index-article',
      N8N_RAG_WEBHOOK_PATH: process.env.N8N_RAG_WEBHOOK_PATH || '/webhook/sibila-rag-assist',
      SIBILA_INTERNAL_KEY: process.env.SIBILA_INTERNAL_KEY || null,

      // Qdrant Cloud Web (HTTPS)
      QDRANT_URL: process.env.QDRANT_URL || null,
      QDRANT_API_KEY: process.env.QDRANT_API_KEY || null,
      QDRANT_COLLECTION: process.env.QDRANT_COLLECTION || 'sibila_knowledge_articles',
      RAG_SIMILARITY_THRESHOLD: Number(process.env.RAG_SIMILARITY_THRESHOLD) || 0.72
    });

    AppConfig.#instance = this;
  }

  static getInstance() {
    if (!AppConfig.#instance) {
      AppConfig.#instance = new AppConfig();
    }
    return AppConfig.#instance;
  }

  get(key) {
    return this.env[key];
  }
}

export default AppConfig.getInstance();
