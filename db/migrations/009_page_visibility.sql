ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS page_visibility JSONB NOT NULL DEFAULT '{"historia":true,"casamento":true,"pessoas":true,"traje":true,"rsvp":true,"mural":true}'::jsonb;

UPDATE wedding_settings
SET page_visibility = '{"historia":false,"casamento":true,"pessoas":false,"traje":true,"rsvp":true,"mural":true}'::jsonb
WHERE id = 1;
