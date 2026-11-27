ALTER TABLE submissions ADD COLUMN course_id TEXT;
ALTER TABLE submissions ADD COLUMN note TEXT NOT NULL DEFAULT '';

CREATE TABLE submission_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stage_id TEXT NOT NULL REFERENCES stages(id),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK(kind IN ('answer', 'screenshot', 'file')),
  answer TEXT,
  object_key TEXT,
  filename TEXT,
  mime_type TEXT,
  note TEXT NOT NULL,
  submitted_at TEXT NOT NULL
);

CREATE INDEX submission_events_learner ON submission_events(stage_id, user_id, id DESC);
CREATE INDEX submission_events_course ON submission_events(stage_id, course_id, id DESC);

INSERT INTO submission_events (stage_id, user_id, kind, answer, object_key, filename, mime_type, note, submitted_at)
SELECT stage_id, user_id, kind, answer, object_key, filename, mime_type, '', updated_at
FROM submissions ORDER BY updated_at;

CREATE TRIGGER record_submission_insert AFTER INSERT ON submissions BEGIN
  INSERT INTO submission_events (stage_id, user_id, course_id, kind, answer, object_key, filename, mime_type, note, submitted_at)
  VALUES (NEW.stage_id, NEW.user_id, NEW.course_id, NEW.kind, NEW.answer, NEW.object_key, NEW.filename,
    NEW.mime_type, NEW.note, NEW.updated_at);
END;

CREATE TRIGGER record_submission_replace AFTER UPDATE ON submissions BEGIN
  INSERT INTO submission_events (stage_id, user_id, course_id, kind, answer, object_key, filename, mime_type, note, submitted_at)
  VALUES (NEW.stage_id, NEW.user_id, NEW.course_id, NEW.kind, NEW.answer, NEW.object_key, NEW.filename,
    NEW.mime_type, NEW.note, NEW.updated_at);
END;
