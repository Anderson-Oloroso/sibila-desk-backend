-- Sibila Desk - Triggers & Stored Procedures

USE sibila_desk;

DELIMITER $$

-- Triggers (2)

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
      SET NEW.resolved_at = NOW();
    ELSE
      SET NEW.resolved_at = NULL;
    END IF;
  END IF;
END$$

CREATE TRIGGER trg_articles_before_update_sync
BEFORE UPDATE ON knowledge_articles
FOR EACH ROW
BEGIN
  IF NEW.title <> OLD.title
    OR NEW.problem <> OLD.problem
    OR NEW.symptoms <> OLD.symptoms
    OR NEW.cause <> OLD.cause
    OR NEW.solution <> OLD.solution
    OR NEW.category_id <> OLD.category_id
    OR NEW.is_active <> OLD.is_active
    OR NEW.is_verified <> OLD.is_verified THEN
    SET NEW.sync_pending = 1;
    SET NEW.updated_at = NOW();
  END IF;
END$$

-- Stored Procedures (3)

CREATE PROCEDURE sp_get_analytics_summary(
  IN p_start DATETIME,
  IN p_end DATETIME,
  IN p_cat_id BIGINT UNSIGNED,
  IN p_prio_id BIGINT UNSIGNED,
  IN p_gran VARCHAR(16)
)
BEGIN
  SELECT
    COUNT(*) AS total_incidents,
    SUM(CASE WHEN s.is_final = 1 THEN 1 ELSE 0 END) AS resolved_incidents,
    SUM(CASE WHEN s.is_final = 0 THEN 1 ELSE 0 END) AS open_incidents,
    ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.created_at, i.resolved_at)) / 60, 2) AS avg_resolution_hours,
    (
      SELECT COUNT(*)
      FROM ai_queries q
      INNER JOIN incidents inc ON inc.id = q.incident_id
      WHERE inc.created_at BETWEEN p_start AND p_end
        AND (p_cat_id IS NULL OR inc.category_id = p_cat_id)
        AND (p_prio_id IS NULL OR inc.priority_id = p_prio_id)
    ) AS total_ai_queries,
    (
      SELECT ROUND(AVG(r.score), 2)
      FROM ratings r
      INNER JOIN ai_responses resp ON resp.id = r.response_id
      INNER JOIN ai_queries q ON q.id = resp.query_id
      INNER JOIN incidents inc ON inc.id = q.incident_id
      WHERE inc.created_at BETWEEN p_start AND p_end
        AND (p_cat_id IS NULL OR inc.category_id = p_cat_id)
        AND (p_prio_id IS NULL OR inc.priority_id = p_prio_id)
    ) AS avg_ai_rating,
    p_gran AS granularity
  FROM incidents i
  INNER JOIN incident_statuses s ON s.id = i.status_id
  WHERE i.created_at BETWEEN p_start AND p_end
    AND (p_cat_id IS NULL OR i.category_id = p_cat_id)
    AND (p_prio_id IS NULL OR i.priority_id = p_prio_id);
END$$

CREATE PROCEDURE sp_close_ai_query(
  IN p_query_id BIGINT UNSIGNED,
  IN p_status_code VARCHAR(40),
  IN p_text LONGTEXT,
  IN p_steps JSON,
  IN p_thr DECIMAL(4,3),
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

  UPDATE ai_queries
  SET ai_status_id = v_status_id
  WHERE id = p_query_id;

  IF p_text IS NOT NULL THEN
    INSERT INTO ai_responses (query_id, response_text, steps_json, applied_threshold, model_used)
    VALUES (p_query_id, p_text, p_steps, p_thr, p_model);
  END IF;

  COMMIT;
END$$

CREATE PROCEDURE sp_mark_article_synced(
  IN p_article_id BIGINT UNSIGNED
)
BEGIN
  UPDATE knowledge_articles
  SET sync_pending = 0
  WHERE id = p_article_id;
END$$

DELIMITER ;