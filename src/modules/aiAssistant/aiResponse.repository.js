import { BaseRepository } from '../../core/base.repository.js';

export class AiResponseRepository extends BaseRepository {
  async findById(id) {
    const sql = `
      SELECT id, query_id, response_text, steps_json, applied_threshold, model_used, created_at
      FROM ai_responses
      WHERE id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [id]);
    return rows[0] || null;
  }

  async findByQueryId(queryId) {
    const sql = `
      SELECT id, query_id, response_text, steps_json, applied_threshold, model_used, created_at
      FROM ai_responses
      WHERE query_id = ?
      LIMIT 1
    `;
    const rows = await this.query(sql, [queryId]);
    return rows[0] || null;
  }

  async findActiveVerifiedArticlesByIds(articleIds) {
    if (!Array.isArray(articleIds) || articleIds.length === 0) {
      return [];
    }
    const placeholders = articleIds.map(() => '?').join(', ');
    const sql = `
      SELECT
        a.id AS article_id,
        a.title,
        c.code AS category_code,
        c.name AS category_name
      FROM knowledge_articles a
      INNER JOIN categories c ON c.id = a.category_id
      WHERE a.id IN (${placeholders})
        AND a.is_active = 1
        AND a.is_verified = 1
    `;
    return await this.query(sql, articleIds);
  }

  async saveSources(responseId, sources) {
    if (!Array.isArray(sources) || sources.length === 0) {
      return;
    }
    const sql = `
      INSERT INTO response_sources (response_id, article_id, similarity_score)
      VALUES (?, ?, ?)
    `;
    for (const source of sources) {
      await this.query(sql, [
        responseId,
        Number(source.articleId),
        Number(source.similarityScore)
      ]);
    }
  }

  async findSourcesByResponseIds(responseIds) {
    if (!Array.isArray(responseIds) || responseIds.length === 0) {
      return [];
    }
    const placeholders = responseIds.map(() => '?').join(', ');
    const sql = `
      SELECT
        rs.response_id,
        rs.article_id,
        rs.similarity_score,
        a.title,
        c.code AS category_code,
        c.name AS category_name
      FROM response_sources rs
      INNER JOIN knowledge_articles a ON a.id = rs.article_id
      INNER JOIN categories c ON c.id = a.category_id
      WHERE rs.response_id IN (${placeholders})
      ORDER BY rs.similarity_score DESC
    `;
    return await this.query(sql, responseIds);
  }
}
