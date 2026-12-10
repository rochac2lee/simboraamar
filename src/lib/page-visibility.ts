export type PageVisibilityKey = "historia" | "casamento" | "pessoas" | "traje" | "rsvp" | "mural";

export type PageVisibility = Record<PageVisibilityKey, boolean>;

export const DEFAULT_PAGE_VISIBILITY: PageVisibility = {
  historia: true,
  casamento: true,
  pessoas: true,
  traje: true,
  rsvp: true,
  mural: true,
};

export const PAGE_VISIBILITY_LABELS: Record<PageVisibilityKey, string> = {
  historia: "Nossa História",
  casamento: "O casamento",
  pessoas: "Pessoas Especiais",
  traje: "Traje",
  rsvp: "Confirmação de presença",
  mural: "Mural & FAQ",
};

const PAGE_PATHS: Record<PageVisibilityKey, string> = {
  historia: "/historia",
  casamento: "/casamento",
  pessoas: "/pessoas",
  traje: "/traje",
  rsvp: "/rsvp",
  mural: "/mural",
};

export function parsePageVisibility(value: unknown): PageVisibility {
  const visibility = { ...DEFAULT_PAGE_VISIBILITY };
  if (!value || typeof value !== "object" || Array.isArray(value)) return visibility;
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_PAGE_VISIBILITY) as PageVisibilityKey[]) {
    if (typeof record[key] === "boolean") visibility[key] = record[key];
  }
  return visibility;
}

export function isPageVisible(visibility: PageVisibility, path: string) {
  const entry = (Object.entries(PAGE_PATHS) as Array<[PageVisibilityKey, string]>).find(([, pagePath]) => pagePath === path);
  if (!entry) return true;
  return visibility[entry[0]];
}
