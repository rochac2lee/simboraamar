ALTER TABLE schedule_items
  ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';

UPDATE schedule_items
SET
  title = CASE
    WHEN POSITION(' — ' IN description) > 0 THEN TRIM(SPLIT_PART(description, ' — ', 1))
    ELSE TRIM(description)
  END,
  description = CASE
    WHEN POSITION(' — ' IN description) > 0 THEN
      CASE
        WHEN LENGTH(TRIM(SPLIT_PART(description, ' — ', 2))) = 0 THEN ''
        ELSE UPPER(LEFT(TRIM(SPLIT_PART(description, ' — ', 2)), 1))
          || SUBSTRING(TRIM(SPLIT_PART(description, ' — ', 2)) FROM 2)
      END
    ELSE ''
  END
WHERE title = '';
