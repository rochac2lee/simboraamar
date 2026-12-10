import { query } from "./db";
import { assertValidCompanions, assertValidCompanionNames, assertValidGuestName } from "./rsvp-validation";
import type { AdminRsvpResponse, RsvpSubmitInput } from "./types";

function parseCompanionNamesColumn(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((name) => String(name));
}

export async function submitRsvp(input: RsvpSubmitInput) {
  const guestName = assertValidGuestName(input.guestName);

  const settings = await query<{ rsvp_max_companions: number }>(
    "SELECT rsvp_max_companions FROM wedding_settings WHERE id = 1",
  );
  const maxCompanions = Number(settings.rows[0]?.rsvp_max_companions ?? 5);
  const companions = input.attending ? Math.max(0, input.companions) : 0;
  const companionNames = input.attending ? input.companionNames : [];

  assertValidCompanions(input.attending, companions, maxCompanions);
  assertValidCompanionNames(input.attending, companions, companionNames);

  const existing = await query<{ id: number }>(
    `SELECT id FROM rsvp_responses WHERE LOWER(TRIM(guest_name)) = LOWER(TRIM($1)) LIMIT 1`,
    [guestName],
  );

  if (existing.rowCount) {
    await query(
      `UPDATE rsvp_responses
       SET attending = $2, companions = $3, companion_names = $4::jsonb, menu_option = $5, dietary_notes = $6, submitted_at = NOW()
       WHERE id = $1`,
      [existing.rows[0].id, input.attending, companions, JSON.stringify(companionNames), null, ""],
    );
    return;
  }

  await query(
    `INSERT INTO rsvp_responses (invite_id, guest_name, attending, companions, companion_names, menu_option, dietary_notes)
     VALUES (NULL, $1, $2, $3, $4::jsonb, $5, $6)`,
    [guestName, input.attending, companions, JSON.stringify(companionNames), null, ""],
  );
}

export async function deleteRsvpResponse(id: number): Promise<boolean> {
  if (!Number.isInteger(id) || id <= 0) return false;
  const result = await query("DELETE FROM rsvp_responses WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function listRsvpResponses(): Promise<AdminRsvpResponse[]> {
  const result = await query<Record<string, unknown>>(
    `SELECT id, guest_name, attending, companions, companion_names, submitted_at
     FROM rsvp_responses
     ORDER BY submitted_at DESC`,
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    guestName: String(row.guest_name),
    attending: Boolean(row.attending),
    companions: Number(row.companions),
    companionNames: parseCompanionNamesColumn(row.companion_names),
    submittedAt: new Date(String(row.submitted_at)).toISOString(),
  }));
}
