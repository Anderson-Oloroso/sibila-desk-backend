import { BaseRepository } from '../../core/base.repository.js';

export class AiQueryRepository extends BaseRepository {
  async createPending({ incidentId, userId, question }) {
    const sql = `
      INSERT INTO ai_queries (incident_id, user_id, ai_status_id, question)
      VALUES (
        ?,
        ?,
        (SELECT id FROM ai_query_statuses WHERE code = 'PENDING' LIMIT 1),
        ?
      )
    `;
    const result = await this.query(sql, [incidentId, userId, question]);
    return result.insertId;
  }

  async closeQuery({ queryId, statusCode, responseText = null, stepsJson = null, threshold = 0.72, model = 'none' }) {
    const serializedSteps = stepsJson !== null && stepsJson !== undefined
      ? JSON.stringify(stepsJson)
      : null;

    await this.callProcedure('sp_close_ai_query', [
      queryId,
      statusCode,
      responseText,
      serializedSteps,
      Number(threshold),
      model
    ]);
  }

  async findByIncidentId(incidentId) {
    const sql = `
      SELECT
        q.id AS query_id,
        q.incident_id,
        q.user_id,
        q.question,
        q.created_at AS query_created_at,
        s.code AS status_code,
        r.id AS response_id,
        r.response_text,
        r.steps_json,
        r.applied_threshold,
        r.model_used,
        r.created_at AS response_created_at,
        rt.id AS rating_id,
        rt.score AS rating_score,
        rt.comment AS rating_comment,
        rt.user_id AS rating_user_id,
        rt.created_at AS rating_created_at
      FROM ai_queries q
      INNER JOIN ai_query_statuses s ON s.id = q.ai_status_id
      LEFT JOIN ai_responses r ON r.query_id = q.id
      LEFT JOIN ratings rt ON rt.response_id = r.id
      WHERE q.incident_id = ?
      ORDER BY q.created_at DESC, q.id DESC
    `;
    return await this.query(sql, [incidentId]);
  }
}
