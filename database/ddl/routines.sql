-- Sibila Desk - Triggers & Stored Procedures

USE sibila_desk;

DELIMITER $$

-- Triggers (2)

DROP TRIGGER IF EXISTS trg_incidents_before_update_status$$
CREATE TRIGGER trg_incidents_before_update_status
BEFORE UPDATE ON incidents
FOR EACH ROW
BEGIN
  DECLARE v_is_final TINYINT(1) DEFAULT 0;

  IF NEW.status_id <> OLD.status_id THEN
    SELECT is_final INTO v_is_final
    FROM incident_statuses
    WHERE id = NEW.status_id;

    IF v_is_final = 1 THEN
      IF NEW.resolved_at IS NULL THEN
        SET NEW.resolved_at = NOW();
      END IF;
    ELSE
      SET NEW.resolved_at = NULL;
    END IF;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_articles_before_update_sync$$
CREATE TRIGGER trg_articles_before_update_sync
BEFORE UPDATE ON knowledge_articles
FOR EACH ROW
BEGIN
  IF NOT (NEW.title <=> OLD.title)
    OR NOT (NEW.problem <=> OLD.problem)
    OR NOT (NEW.symptoms <=> OLD.symptoms)
    OR NOT (NEW.cause <=> OLD.cause)
    OR NOT (NEW.solution <=> OLD.solution)
    OR NOT (NEW.category_id <=> OLD.category_id)
    OR NOT (NEW.is_active <=> OLD.is_active)
    OR NOT (NEW.is_verified <=> OLD.is_verified) THEN
    SET NEW.sync_pending = 1;
    SET NEW.updated_at = NOW();
  END IF;
END$$

-- Stored Procedures (3)

DROP PROCEDURE IF EXISTS sp_get_analytics_summary$$
CREATE PROCEDURE sp_get_analytics_summary(
  IN p_start_date DATETIME,
  IN p_end_date DATETIME,
  IN p_category_id BIGINT UNSIGNED,
  IN p_priority_id BIGINT UNSIGNED,
  IN p_granularity VARCHAR(16)
)
BEGIN
  SELECT
    COUNT(*) AS total_incidents,
    COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) AS resolved_incidents,
    COALESCE(SUM(CASE WHEN s.is_final = 0 THEN 1 ELSE 0 END), 0) AS open_incidents,
    ROUND(
      COALESCE(SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END), 0) * 100.0 / NULLIF(COUNT(*), 0),
      2
    ) AS resolution_rate,
    ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.created_at, i.resolved_at)) / 60, 2) AS avg_resolution_hours,
    (
      SELECT COUNT(*)
      FROM ai_queries q
      INNER JOIN incidents inc ON inc.id = q.incident_id
      WHERE (p_start_date IS NULL OR inc.created_at >= p_start_date)
        AND (p_end_date IS NULL OR inc.created_at <= p_end_date)
        AND (p_category_id IS NULL OR inc.category_id = p_category_id)
        AND (p_priority_id IS NULL OR inc.priority_id = p_priority_id)
    ) AS total_ai_queries,
    (
      SELECT ROUND(AVG(r.score), 2)
      FROM ratings r
      INNER JOIN ai_responses resp ON resp.id = r.response_id
      INNER JOIN ai_queries q ON q.id = resp.query_id
      INNER JOIN incidents inc ON inc.id = q.incident_id
      WHERE (p_start_date IS NULL OR inc.created_at >= p_start_date)
        AND (p_end_date IS NULL OR inc.created_at <= p_end_date)
        AND (p_category_id IS NULL OR inc.category_id = p_category_id)
        AND (p_priority_id IS NULL OR inc.priority_id = p_priority_id)
    ) AS avg_ai_rating,
    p_granularity AS granularity
  FROM incidents i
  INNER JOIN incident_statuses s ON s.id = i.status_id
  WHERE (p_start_date IS NULL OR i.created_at >= p_start_date)
    AND (p_end_date IS NULL OR i.created_at <= p_end_date)
    AND (p_category_id IS NULL OR i.category_id = p_category_id)
    AND (p_priority_id IS NULL OR i.priority_id = p_priority_id);
END$$

DROP PROCEDURE IF EXISTS sp_close_ai_query$$
CREATE PROCEDURE sp_close_ai_query(
  IN p_query_id BIGINT UNSIGNED,
  IN p_status_code VARCHAR(40),
  IN p_response_text LONGTEXT,
  IN p_steps_json JSON,
  IN p_threshold DECIMAL(4,3),
  IN p_model VARCHAR(80)
)
BEGIN
  DECLARE v_status_id BIGINT UNSIGNED;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT id INTO v_status_id
  FROM ai_query_statuses
  WHERE code = p_status_code
  LIMIT 1;

  IF v_status_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid ai_query_status code';
  END IF;

  UPDATE ai_queries
  SET ai_status_id = v_status_id
  WHERE id = p_query_id;

  IF p_response_text IS NOT NULL THEN
    INSERT INTO ai_responses (query_id, response_text, steps_json, applied_threshold, model_used)
    VALUES (p_query_id, p_response_text, COALESCE(p_steps_json, JSON_ARRAY()), p_threshold, p_model);
  END IF;

  COMMIT;
END$$

DROP PROCEDURE IF EXISTS sp_mark_article_synced$$
CREATE PROCEDURE sp_mark_article_synced(
  IN p_article_id BIGINT UNSIGNED
)
BEGIN
  UPDATE knowledge_articles
  SET sync_pending = 0
  WHERE id = p_article_id;
END$$

DELIMITER ;