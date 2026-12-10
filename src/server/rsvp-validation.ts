import type { RsvpSubmitInput } from "./types";

export const RSVP_GUEST_NAME_MIN = 2;
export const RSVP_GUEST_NAME_MAX = 100;

const ALLOWED_SUBMIT_KEYS = new Set(["guestName", "attending", "companions", "companionNames", "menuOption"]);

export class RsvpValidationError extends Error {
  readonly status = 400;

  constructor() {
    super("Não foi possível processar a confirmação. Verifique os dados e tente novamente.");
    this.name = "RsvpValidationError";
  }
}

const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;

export function normalizeGuestName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR");
}

export function assertValidGuestName(raw: string): string {
  if (typeof raw !== "string") throw new RsvpValidationError();
  const guestName = normalizeGuestName(raw);
  if (guestName.length < RSVP_GUEST_NAME_MIN || guestName.length > RSVP_GUEST_NAME_MAX) {
    throw new RsvpValidationError();
  }
  if (CONTROL_CHAR_PATTERN.test(guestName)) {
    throw new RsvpValidationError();
  }
  return guestName;
}

export function parseCompanionNames(raw: unknown): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new RsvpValidationError();
  return raw.map((name) => assertValidGuestName(name as string));
}

export function assertValidCompanionNames(attending: boolean, companions: number, companionNames: string[]) {
  if (!attending || companions === 0) {
    if (companionNames.length !== 0) throw new RsvpValidationError();
    return;
  }
  if (companionNames.length !== companions) throw new RsvpValidationError();
}

export function parseRsvpSubmitBody(body: Record<string, unknown>): RsvpSubmitInput {
  const extraKeys = Object.keys(body).filter((key) => !ALLOWED_SUBMIT_KEYS.has(key));
  if (extraKeys.length > 0) throw new RsvpValidationError();

  const guestName = assertValidGuestName(body.guestName as string);

  if (typeof body.attending !== "boolean") throw new RsvpValidationError();

  if (body.menuOption !== undefined && body.menuOption !== null) {
    throw new RsvpValidationError();
  }

  const attending = body.attending;
  let companions = 0;

  if (body.companions !== undefined) {
    if (typeof body.companions !== "number" || !Number.isInteger(body.companions)) {
      throw new RsvpValidationError();
    }
    companions = body.companions;
  }

  let companionNames = parseCompanionNames(body.companionNames);

  if (!attending) {
    companions = 0;
    companionNames = [];
  } else if (companions < 0) {
    throw new RsvpValidationError();
  } else {
    assertValidCompanionNames(attending, companions, companionNames);
  }

  return {
    guestName,
    attending,
    companions,
    companionNames,
    menuOption: null,
  };
}

export function assertValidCompanions(attending: boolean, companions: number, maxCompanions: number) {
  if (!Number.isInteger(companions) || companions < 0) throw new RsvpValidationError();
  if (!attending && companions !== 0) throw new RsvpValidationError();
  if (attending && companions > maxCompanions) throw new RsvpValidationError();
}
