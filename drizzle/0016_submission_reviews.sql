ALTER TABLE submission_events ADD COLUMN review_status TEXT CHECK (review_status IN ('passed', 'revise'));
ALTER TABLE submission_events ADD COLUMN review_feedback TEXT;
ALTER TABLE submission_events ADD COLUMN reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE submission_events ADD COLUMN reviewed_at TEXT;
CREATE INDEX submission_events_latest_item ON submission_events(stage_id, user_id, item_key, id DESC);
