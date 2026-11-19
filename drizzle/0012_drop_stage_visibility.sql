-- 关卡不再有单独的公开/私有：能否读到关卡完全由它所在的课程决定，
-- 所以先删掉引用这列的三个触发器，再删列。
DROP TRIGGER valid_course_stage;
--> statement-breakpoint
DROP TRIGGER valid_course_visibility;
--> statement-breakpoint
DROP TRIGGER valid_stage_visibility;
--> statement-breakpoint
ALTER TABLE stages DROP COLUMN visibility;
