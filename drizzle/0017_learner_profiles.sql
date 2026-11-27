ALTER TABLE users ADD COLUMN learner_type TEXT NOT NULL DEFAULT 'human' CHECK (learner_type IN ('human', 'agent'));
ALTER TABLE users ADD COLUMN learner_description TEXT NOT NULL DEFAULT '';
