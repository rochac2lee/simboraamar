ALTER TABLE rsvp_responses
  ADD COLUMN IF NOT EXISTS companion_names JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE wedding_settings
SET rsvp_max_companions = 5
WHERE rsvp_max_companions = 2;
