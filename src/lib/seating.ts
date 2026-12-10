import type { AdminRsvpResponse } from "@/lib/wedding-types";

export type SeatingGuest = { id: string; name: string };
export type SeatTable = {
  id: string;
  name: string;
  seats: (string | null)[];
  /** Cadeira de bebê ao lado de cada lugar — não conta nos 4 lugares da mesa. */
  babySeats: (string | null)[];
};

export const SEATS_PER_TABLE = 4;

/** Nomes gerados automaticamente (Mesa 1, Mesa 2, …). Nomes editados pelo admin não entram. */
const DEFAULT_TABLE_NAME = /^Mesa\s+\d+$/i;

export function renumberDefaultTableNames(tables: SeatTable[]): SeatTable[] {
  let seq = 0;
  return tables.map((table) => {
    if (!DEFAULT_TABLE_NAME.test(table.name.trim())) return table;
    seq += 1;
    return { ...table, name: `Mesa ${seq}` };
  });
}

export type SeatingPlan = {
  tables: SeatTable[];
  nextTableId: number;
};

export const EMPTY_SEATING_PLAN: SeatingPlan = { tables: [], nextTableId: 1 };

export function emptyBabySeats(): (string | null)[] {
  return Array<string | null>(SEATS_PER_TABLE).fill(null);
}

export function firstName(name: string) {
  const part = name.trim().split(/\s+/)[0] ?? "";
  if (!part) return "";
  return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export type Location =
  | { kind: "list" }
  | { kind: "seat"; tableId: string; seat: number }
  | { kind: "baby"; tableId: string; seat: number };

function normalizeSeatRow(seats: unknown): (string | null)[] {
  const base = Array.isArray(seats) ? seats : [];
  const normalized = base.slice(0, SEATS_PER_TABLE).map((s) => (typeof s === "string" && s ? s : null));
  while (normalized.length < SEATS_PER_TABLE) normalized.push(null);
  return normalized;
}

export function ensureTableShape(table: SeatTable): SeatTable {
  return {
    ...table,
    seats: normalizeSeatRow(table.seats),
    babySeats: normalizeSeatRow(table.babySeats),
  };
}

function stripGuestFromTables(tables: SeatTable[], guestId: string): SeatTable[] {
  return tables.map((t) => {
    const table = ensureTableShape(t);
    return {
      ...table,
      seats: table.seats.map((s) => (s === guestId ? null : s)),
      babySeats: table.babySeats.map((s) => (s === guestId ? null : s)),
    };
  });
}

/** Move a guest to a target. Occupied seat: swap when coming from a seat, otherwise the occupant returns to the list. */
export function moveGuest(tables: SeatTable[], guestId: string, target: Location): SeatTable[] {
  const normalized = tables.map(ensureTableShape);

  if (target.kind === "list") {
    return stripGuestFromTables(normalized, guestId);
  }

  if (target.kind === "baby") {
    const table = normalized.find((t) => t.id === target.tableId);
    const parentGuest = table?.seats[target.seat] ?? null;
    if (!parentGuest || parentGuest === guestId) {
      return normalized;
    }
    const stripped = stripGuestFromTables(normalized, guestId);
    return stripped.map((t) => {
      if (t.id !== target.tableId) return t;
      const babySeats = [...t.babySeats];
      babySeats[target.seat] = guestId;
      return { ...t, babySeats };
    });
  }

  let from: { tableId: string; seat: number } | null = null;
  for (const t of normalized) {
    const i = t.seats.indexOf(guestId);
    if (i >= 0) from = { tableId: t.id, seat: i };
  }

  const stripped = stripGuestFromTables(normalized, guestId);
  const targetTable = stripped.find((t) => t.id === target.tableId);
  const occupant = targetTable?.seats[target.seat] ?? null;
  if (occupant === guestId) return stripped;

  return stripped.map((t) => {
    const seats = t.seats.map((s, i) => {
      if (t.id === target.tableId && i === target.seat) return guestId;
      if (from && t.id === from.tableId && i === from.seat) return occupant;
      return s;
    });
    const babySeats = t.babySeats.map((s, i) => {
      if (t.id === target.tableId && i === target.seat && s === guestId) return null;
      return s;
    });
    return { ...t, seats, babySeats };
  });
}

export function guestsFromRsvpResponses(responses: AdminRsvpResponse[]): SeatingGuest[] {
  const guests: SeatingGuest[] = [];
  for (const response of responses) {
    if (!response.attending) continue;
    guests.push({ id: `r-${response.id}`, name: response.guestName });
    response.companionNames.forEach((name, index) => {
      guests.push({ id: `r-${response.id}-c-${index}`, name });
    });
  }
  return guests.sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }));
}

export function parseSeatingPlan(value: unknown): SeatingPlan {
  if (!value || typeof value !== "object") return { ...EMPTY_SEATING_PLAN };
  const record = value as Record<string, unknown>;
  const tablesRaw = Array.isArray(record.tables) ? record.tables : [];
  const tables: SeatTable[] = tablesRaw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    const name = typeof row.name === "string" ? row.name : "Mesa";
    if (!id) return [];
    return [
      ensureTableShape({
        id,
        name,
        seats: normalizeSeatRow(row.seats),
        babySeats: normalizeSeatRow(row.babySeats),
      }),
    ];
  });
  const nextTableId = typeof record.nextTableId === "number" && record.nextTableId > 0
    ? Math.floor(record.nextTableId)
    : 1;
  return { tables, nextTableId };
}

export function sanitizeSeatingPlan(plan: SeatingPlan, validGuestIds: Set<string>): SeatingPlan {
  return {
    nextTableId: plan.nextTableId,
    tables: renumberDefaultTableNames(
      plan.tables.map((table) => {
      const base = ensureTableShape(table);
      return {
        ...base,
        seats: base.seats.map((seat) => (seat && validGuestIds.has(seat) ? seat : null)),
        babySeats: base.babySeats.map((seat, index) => {
          const parent = base.seats[index];
          if (!seat || !validGuestIds.has(seat) || !parent) return null;
          if (seat === parent) return null;
          return seat;
        }),
      };
      }),
    ),
  };
}

export function removeTable(plan: SeatingPlan, tableId: string): SeatingPlan {
  return {
    ...plan,
    tables: renumberDefaultTableNames(plan.tables.filter((t) => t.id !== tableId)),
  };
}

export function createTable(plan: SeatingPlan, name?: string): SeatingPlan {
  const id = `t${plan.nextTableId}`;
  const table: SeatTable = {
    id,
    name: name ?? `Mesa ${plan.nextTableId}`,
    seats: emptyBabySeats(),
    babySeats: emptyBabySeats(),
  };
  const tables = name ? [...plan.tables, table] : renumberDefaultTableNames([...plan.tables, table]);
  return {
    nextTableId: plan.nextTableId + 1,
    tables,
  };
}

export function collectSeatedGuestIds(tables: SeatTable[]): Set<string> {
  const ids = new Set<string>();
  for (const table of tables.map(ensureTableShape)) {
    for (const seat of [...table.seats, ...table.babySeats]) {
      if (seat) ids.add(seat);
    }
  }
  return ids;
}