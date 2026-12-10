ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS hero_object_position TEXT,
  ADD COLUMN IF NOT EXISTS story_object_position TEXT,
  ADD COLUMN IF NOT EXISTS chapel_object_position TEXT,
  ADD COLUMN IF NOT EXISTS reception_object_position TEXT;

ALTER TABLE gallery_images
  ADD COLUMN IF NOT EXISTS object_position TEXT;

ALTER TABLE people
  ADD COLUMN IF NOT EXISTS photo_object_position TEXT;

ALTER TABLE dress_code_images
  ADD COLUMN IF NOT EXISTS object_position TEXT;
