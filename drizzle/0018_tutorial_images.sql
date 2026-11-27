CREATE TABLE tutorial_images (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL
);
CREATE INDEX tutorial_images_scope ON tutorial_images(course_id, stage_id);

CREATE TABLE tutorial_image_cleanup (object_key TEXT PRIMARY KEY);
CREATE TRIGGER queue_tutorial_image_cleanup AFTER DELETE ON tutorial_images BEGIN
  INSERT OR IGNORE INTO tutorial_image_cleanup VALUES (OLD.object_key);
END;
