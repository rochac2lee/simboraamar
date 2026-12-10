-- Direct RSVP: responses store guest_name; invite_id becomes optional.
-- Existing invite rows and DEMO data are preserved.

ALTER TABLE rsvp_responses ADD COLUMN IF NOT EXISTS guest_name TEXT;

UPDATE rsvp_responses r
SET guest_name = i.guest_name
FROM rsvp_invites i
WHERE r.invite_id = i.id
  AND (r.guest_name IS NULL OR r.guest_name = '');

UPDATE rsvp_responses
SET guest_name = 'Convidado'
WHERE guest_name IS NULL OR TRIM(guest_name) = '';

ALTER TABLE rsvp_responses ALTER COLUMN guest_name SET NOT NULL;

ALTER TABLE rsvp_responses DROP CONSTRAINT IF EXISTS rsvp_responses_invite_id_key;

ALTER TABLE rsvp_responses ALTER COLUMN invite_id DROP NOT NULL;
