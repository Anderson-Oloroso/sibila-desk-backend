export class BaseRepository {
  #pool;

  constructor(pool) {
    if (new.target === BaseRepository) {
      throw new TypeError('No se puede crear instancias de la base padre BaseRepository');
    }
    if (!pool) {
      throw new Error('Base repository necesita el pool de conexiones');
    }
    this.#pool = pool;
  }
  async query(sql, params = []) {
    const [rows] = await this.#pool.execute(sql, params);
    return rows;
  }

  async callProcedure(procedureName, params = []) {
    const placeholders = params.map(() => '?').join(', ');
    const sql = `CALL ${procedureName}(${placeholders})`;
    const [result] = await this.#pool.query(sql, params);
    return result[0];
  }

  get pool() {
    return this.#pool;
  }
}