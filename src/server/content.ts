import { mergePublicCopy } from "@/lib/public-copy";
import { parsePageVisibility } from "@/lib/page-visibility";
import { formatWeddingDateLabel } from "@/lib/wedding-date";
import { query } from "./db";
import type {
  AdminMessage,
  AdminStats,
  DressCodeColor,
  DressCodeImage,
  DressCodeTip,
  FaqItem,
  GalleryImage,
  Person,
  PublicMessage,
  ScheduleItem,
  StoryChapter,
  TravelItem,
  WeddingContent,
} from "./types";

function normalizeImageUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function parseDressCodeColors(value: unknown): DressCodeColor[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const name = String(record.name ?? "").trim();
    const hex = String(record.hex ?? "").trim();
    if (!name || !hex) return [];
    return [{ name, hex }];
  });
}

function mapSettings(row: Record<string, unknown>) {
  return {
    couple: String(row.couple),
    dateIso: String(row.date_iso),
    dateLabel: formatWeddingDateLabel(String(row.date_iso)),
    welcome: String(row.welcome),
    dressCodeTitle: String(row.dress_code_title),
    dressCodeDescription: String(row.dress_code_description),
    dressCodeWomen: row.dress_code_women != null ? String(row.dress_code_women) : "",
    dressCodeMen: row.dress_code_men != null ? String(row.dress_code_men) : "",
    dressCodeWomenColors: parseDressCodeColors(row.dress_code_women_colors),
    dressCodeMenColors: parseDressCodeColors(row.dress_code_men_colors),
    published: Boolean(row.published),
    palette: Array.isArray(row.palette) ? row.palette.map(String) : [],
    heroImageUrl: normalizeImageUrl(row.hero_image_url),
    heroObjectPosition: row.hero_object_position ? String(row.hero_object_position) : null,
    storyImageUrl: normalizeImageUrl(row.story_image_url),
    storyObjectPosition: row.story_object_position ? String(row.story_object_position) : null,
    chapelImageUrl: normalizeImageUrl(row.chapel_image_url),
    chapelObjectPosition: row.chapel_object_position ? String(row.chapel_object_position) : null,
    receptionImageUrl: normalizeImageUrl(row.reception_image_url),
    receptionObjectPosition: row.reception_object_position ? String(row.reception_object_position) : null,
    ceremony: {
      name: String(row.ceremony_name),
      time: String(row.ceremony_time),
      address: String(row.ceremony_address),
      lat: Number(row.ceremony_lat),
      lng: Number(row.ceremony_lng),
    },
    reception: {
      name: String(row.reception_name),
      time: String(row.reception_time),
      address: String(row.reception_address),
      lat: Number(row.reception_lat),
      lng: Number(row.reception_lng),
    },
    rsvpMaxCompanions: Number(row.rsvp_max_companions),
    rsvpMenuOptions: Array.isArray(row.rsvp_menu_options) ? row.rsvp_menu_options.map(String) : [],
    rsvpSuccessMessage: String(row.rsvp_success_message),
    locationLabel: row.location_label != null ? String(row.location_label) : "Curitiba, PR",
    metaDescription: row.meta_description != null ? String(row.meta_description) : "Todos os detalhes para celebrar este dia conosco.",
    publicCopy: mergePublicCopy(row.public_copy),
    pageVisibility: parsePageVisibility(row.page_visibility),
  };
}

export async function getWeddingContent(includeUnpublished = false): Promise<WeddingContent | null> {
  const settingsResult = await query("SELECT * FROM wedding_settings WHERE id = 1");
  if (!settingsResult.rowCount) return null;
  const settingsRow = settingsResult.rows[0] as Record<string, unknown>;
  if (!includeUnpublished && !settingsRow.published) return null;

  const [schedule, story, gallery, people, tips, dressImages, travel, messages, faq] = await Promise.all([
    query<Record<string, unknown>>("SELECT id, time_label, title, description, sort_order FROM schedule_items ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, year_label, title, description, sort_order FROM story_chapters ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, url, caption, object_position, sort_order FROM gallery_images ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, name, role, description, photo_url, photo_object_position, sort_order FROM people ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, text, sort_order FROM dress_code_tips ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, url, object_position, sort_order FROM dress_code_images ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, category, name, location, note, link_url, sort_order FROM travel_items ORDER BY sort_order"),
    query<Record<string, unknown>>("SELECT id, author, text, created_at FROM messages WHERE status = 'approved' ORDER BY created_at DESC"),
    query<Record<string, unknown>>("SELECT id, question, answer, sort_order FROM faq_items ORDER BY sort_order"),
  ]);

  return {
    settings: mapSettings(settingsRow),
    schedule: schedule.rows.map((row) => ({
      id: Number(row.id),
      time: String(row.time_label),
      title: String(row.title ?? ""),
      description: String(row.description),
      sortOrder: Number(row.sort_order),
    })) satisfies ScheduleItem[],
    storyChapters: story.rows.map((row) => ({
      id: Number(row.id),
      year: String(row.year_label),
      title: String(row.title),
      description: String(row.description),
      sortOrder: Number(row.sort_order),
    })) satisfies StoryChapter[],
    galleryImages: gallery.rows.map((row) => ({
      id: Number(row.id),
      url: String(row.url),
      caption: String(row.caption),
      objectPosition: row.object_position ? String(row.object_position) : null,
      sortOrder: Number(row.sort_order),
    })) satisfies GalleryImage[],
    people: people.rows.map((row) => ({
      id: Number(row.id),
      name: String(row.name),
      role: String(row.role),
      description: String(row.description),
      photoUrl: row.photo_url ? String(row.photo_url) : null,
      photoObjectPosition: row.photo_object_position ? String(row.photo_object_position) : null,
      sortOrder: Number(row.sort_order),
    })) satisfies Person[],
    dressCodeTips: tips.rows.map((row) => ({
      id: Number(row.id),
      text: String(row.text),
      sortOrder: Number(row.sort_order),
    })) satisfies DressCodeTip[],
    dressCodeImages: dressImages.rows.map((row) => ({
      id: Number(row.id),
      url: String(row.url),
      objectPosition: row.object_position ? String(row.object_position) : null,
      sortOrder: Number(row.sort_order),
    })) satisfies DressCodeImage[],
    travelItems: travel.rows.map((row) => ({
      id: Number(row.id),
      category: String(row.category),
      name: String(row.name),
      location: String(row.location),
      note: String(row.note),
      linkUrl: row.link_url ? String(row.link_url) : null,
      sortOrder: Number(row.sort_order),
    })) satisfies TravelItem[],
    messages: messages.rows.map((row) => ({
      id: Number(row.id),
      author: String(row.author),
      text: String(row.text),
      createdAt: new Date(String(row.created_at)).toISOString(),
    })) satisfies PublicMessage[],
    faq: faq.rows.map((row) => ({
      id: Number(row.id),
      question: String(row.question),
      answer: String(row.answer),
      sortOrder: Number(row.sort_order),
    })) satisfies FaqItem[],
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  const [rsvp, messages, settings] = await Promise.all([
    query<{ total: string; confirmed: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE attending = TRUE)::text AS confirmed
       FROM rsvp_responses`,
    ),
    query<{ total: string; pending: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status = 'pending')::text AS pending
       FROM messages`,
    ),
    query("SELECT * FROM wedding_settings WHERE id = 1"),
  ]);

  const filledFields = [
    settings.rows[0]?.couple,
    settings.rows[0]?.welcome,
    settings.rows[0]?.hero_image_url,
    settings.rows[0]?.ceremony_name,
    settings.rows[0]?.reception_name,
  ].filter(Boolean).length;

  return {
    rsvpTotal: Number(rsvp.rows[0]?.total ?? 0),
    rsvpConfirmed: Number(rsvp.rows[0]?.confirmed ?? 0),
    messagesTotal: Number(messages.rows[0]?.total ?? 0),
    messagesPending: Number(messages.rows[0]?.pending ?? 0),
    contentFilledPercent: Math.round((filledFields / 5) * 100),
  };
}

export async function getAdminMessages(): Promise<AdminMessage[]> {
  const result = await query<Record<string, unknown>>(
    "SELECT id, author, text, status, created_at FROM messages ORDER BY created_at DESC",
  );
  return result.rows.map((row) => ({
    id: Number(row.id),
    author: String(row.author),
    text: String(row.text),
    status: String(row.status) as AdminMessage["status"],
    createdAt: new Date(String(row.created_at)).toISOString(),
  }));
}

export async function updateSettings(input: Record<string, unknown>) {
  if (typeof input.dateIso === "string") {
    input.dateLabel = formatWeddingDateLabel(input.dateIso);
  }

  const assignments: Array<{ column: string; value: unknown }> = [];
  const scalarFields: Record<string, string> = {
    couple: "couple",
    dateIso: "date_iso",
    dateLabel: "date_label",
    welcome: "welcome",
    dressCodeTitle: "dress_code_title",
    dressCodeDescription: "dress_code_description",
    dressCodeWomen: "dress_code_women",
    dressCodeMen: "dress_code_men",
    published: "published",
    locationLabel: "location_label",
    metaDescription: "meta_description",
    rsvpMaxCompanions: "rsvp_max_companions",
    rsvpSuccessMessage: "rsvp_success_message",
    heroImageUrl: "hero_image_url",
    storyImageUrl: "story_image_url",
    chapelImageUrl: "chapel_image_url",
    receptionImageUrl: "reception_image_url",
    heroObjectPosition: "hero_object_position",
    storyObjectPosition: "story_object_position",
    chapelObjectPosition: "chapel_object_position",
    receptionObjectPosition: "reception_object_position",
  };

  for (const [key, column] of Object.entries(scalarFields)) {
    if (!(key in input)) continue;
    const value = key.endsWith("ImageUrl")
      ? normalizeImageUrl(input[key])
      : input[key] ?? null;
    assignments.push({ column, value });
  }

  if ("palette" in input) {
    assignments.push({ column: "palette", value: JSON.stringify(input.palette ?? []) });
  }
  if ("dressCodeWomenColors" in input) {
    assignments.push({ column: "dress_code_women_colors", value: JSON.stringify(input.dressCodeWomenColors ?? []) });
  }
  if ("dressCodeMenColors" in input) {
    assignments.push({ column: "dress_code_men_colors", value: JSON.stringify(input.dressCodeMenColors ?? []) });
  }
  if ("rsvpMenuOptions" in input) {
    assignments.push({ column: "rsvp_menu_options", value: JSON.stringify(input.rsvpMenuOptions ?? []) });
  }
  if ("publicCopy" in input) {
    assignments.push({ column: "public_copy", value: JSON.stringify(input.publicCopy ?? {}) });
  }
  if ("pageVisibility" in input) {
    assignments.push({ column: "page_visibility", value: JSON.stringify(parsePageVisibility(input.pageVisibility)) });
  }

  if ("ceremony" in input && input.ceremony && typeof input.ceremony === "object") {
    const ceremony = input.ceremony as Record<string, unknown>;
    assignments.push(
      { column: "ceremony_name", value: ceremony.name ?? null },
      { column: "ceremony_time", value: ceremony.time ?? null },
      { column: "ceremony_address", value: ceremony.address ?? null },
      { column: "ceremony_lat", value: ceremony.lat ?? null },
      { column: "ceremony_lng", value: ceremony.lng ?? null },
    );
  }

  if ("reception" in input && input.reception && typeof input.reception === "object") {
    const reception = input.reception as Record<string, unknown>;
    assignments.push(
      { column: "reception_name", value: reception.name ?? null },
      { column: "reception_time", value: reception.time ?? null },
      { column: "reception_address", value: reception.address ?? null },
      { column: "reception_lat", value: reception.lat ?? null },
      { column: "reception_lng", value: reception.lng ?? null },
    );
  }

  if (assignments.length === 0) return;

  const setClause = assignments.map((assignment, index) => `${assignment.column} = $${index + 1}`).join(", ");
  const values = assignments.map((assignment) => assignment.value);
  await query(`UPDATE wedding_settings SET ${setClause} WHERE id = 1`, values);
}

export async function replaceOrderedItems(
  table: "schedule_items" | "story_chapters" | "gallery_images" | "people" | "dress_code_tips" | "dress_code_images" | "travel_items" | "faq_items",
  items: Array<Record<string, unknown>>,
  columns: string[],
) {
  await query(`DELETE FROM ${table}`);
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const values = columns.map((col) => item[col] ?? null);
    const placeholders = values.map((_, idx) => `$${idx + 1}`).join(", ");
    await query(
      `INSERT INTO ${table} (${columns.join(", ")}, sort_order) VALUES (${placeholders}, $${values.length + 1})`,
      [...values, i + 1],
    );
  }
}

export async function upsertPerson(person: { id?: number; name: string; role: string; description: string; photoUrl?: string | null; photoObjectPosition?: string | null; sortOrder: number }) {
  if (person.id) {
    await query(
      "UPDATE people SET name = $1, role = $2, description = $3, photo_url = $4, photo_object_position = $5, sort_order = $6 WHERE id = $7",
      [person.name, person.role, person.description, person.photoUrl ?? null, person.photoObjectPosition ?? null, person.sortOrder, person.id],
    );
    return person.id;
  }
  const result = await query<{ id: number }>(
    "INSERT INTO people (name, role, description, photo_url, photo_object_position, sort_order) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
    [person.name, person.role, person.description, person.photoUrl ?? null, person.photoObjectPosition ?? null, person.sortOrder],
  );
  return result.rows[0].id;
}

export async function deletePerson(id: number) {
  await query("DELETE FROM people WHERE id = $1", [id]);
}

export async function createMessage(author: string, text: string) {
  const result = await query<{ id: number }>(
    "INSERT INTO messages (author, text, status) VALUES ($1, $2, 'pending') RETURNING id",
    [author, text],
  );
  return result.rows[0].id;
}

export async function updateMessageStatus(id: number, status: "approved" | "rejected" | "pending") {
  await query("UPDATE messages SET status = $1 WHERE id = $2", [status, id]);
}

export async function deleteMessage(id: number) {
  await query("DELETE FROM messages WHERE id = $1", [id]);
}

export async function reorderFaq(items: Array<{ id?: number; question: string; answer: string }>) {
  await replaceOrderedItems(
    "faq_items",
    items.map((item) => ({ question: item.question, answer: item.answer })),
    ["question", "answer"],
  );
}
