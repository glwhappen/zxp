ALTER TABLE stages ADD COLUMN inline_required TEXT NOT NULL DEFAULT '[]';
ALTER TABLE course_stage_content ADD COLUMN inline_required TEXT;
ALTER TABLE course_version_stages ADD COLUMN inline_required TEXT;
ALTER TABLE submission_events ADD COLUMN item_key TEXT;
ALTER TABLE submission_events ADD COLUMN item_name TEXT;
CREATE INDEX submission_events_object ON submission_events(object_key) WHERE object_key IS NOT NULL;

CREATE TABLE inline_submissions (
  stage_id TEXT NOT NULL REFERENCES stages(id),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,
  format TEXT NOT NULL,
  value TEXT,
  object_key TEXT UNIQUE,
  filename TEXT,
  mime_type TEXT,
  PRIMARY KEY(stage_id, user_id, item_key)
);
