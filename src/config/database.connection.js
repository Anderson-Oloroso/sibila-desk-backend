import mysql from 'mysql2/promise';
import { AppConfig } from './app.config.js';

export class DatabaseConnection {
  static #instance = null;
  #config
  constructor() {
    if (DatabaseConnection.#instance) {
      return DatabaseConnection.#instance;
    }
    this.#config = AppConfig.getInstance();
    this.pool = mysql.createPool({
      host: this.#config.get('DB_HOST'),
      port: this.#config.get('DB_PORT'),
      database: this.#config.get('DB_NAME'),
      user: this.#config.get('DB_USER'),
      password: this.#config.get('DB_PASSWORD'),
      waitForConnections: true,
      connectionLimit: 10, 
      maxIdle: 10,    
      idleTimeout: 60000,  
      queueLimit: 0,      
      enableKeepAlive: true,  
      keepAliveInitialDelay: 0
    });

    DatabaseConnection.#instance = this;
  }

  static getInstance() {
    if (!DatabaseConnection.#instance) {
      DatabaseConnection.#instance = new DatabaseConnection();
    }
    return DatabaseConnection.#instance;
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
  async withTransaction(callback) {
    const connection = await this.getConnection();
    await connection.beginTransaction();
    try {
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  }
  async close() {
    await this.pool.end();
  }
}

export default DatabaseConnection.getInstance();
