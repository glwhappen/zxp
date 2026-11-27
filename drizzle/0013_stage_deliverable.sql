ALTER TABLE stages ADD COLUMN deliverable TEXT NOT NULL DEFAULT 'null' CHECK (json_valid(deliverable));
