import mysql from 'mysql2/promise';
import envConfig from './app.config.js';

class Database {
  static #instance = null;

  constructor() {
    if (Database.#instance) {
      return Database.#instance;
    }

    this.pool = mysql.createPool({
      host: envConfig.get('DB_HOST'),
      port: envConfig.get('DB_PORT'),
      database: envConfig.get('DB_NAME'),
      user: envConfig.get('DB_USER'),
      password: envConfig.get('DB_PASSWORD'),
      waitForConnections: true,
      connectionLimit: 10, 
      maxIdle: 10,    
      idleTimeout: 60000,  
      queueLimit: 0,      
      enableKeepAlive: true,  
      keepAliveInitialDelay: 0
    });

    Database.#instance = this;
  }

  static getInstance() {
    if (!Database.#instance) {
      Database.#instance = new Database();
    }
    return Database.#instance;
  }

  // simple queries
  async query(sql, params) {
    const [results] = await this.pool.execute(sql, params);
    return results;
  }

  // Conexion dedicada
  async getConnection() {
    return await this.pool.getConnection();
  }

  // Salud de arranque
  async healthCheck() {
    const connection = await this.pool.getConnection();
    try {
      await connection.ping();
      return true;
    } finally {
      connection.release(); // Siempre libera la conexión de vuelta al pool
    }
  }

  async close() {
    await this.pool.end();
  }
}

export default Database.getInstance();
