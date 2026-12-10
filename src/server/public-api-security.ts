export const RSVP_SUBMIT_RATE_LIMIT = 5;
export const RSVP_SUBMIT_RATE_WINDOW_MS = 60_000;

export class PublicApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PublicApiError";
    this.status = status;
  }
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function isSameOriginRequest(request: Request): boolean {
  const host = request.headers.get("host");
  if (!host) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return false;
}

export function enforceRateLimit(key: string, limit = RSVP_SUBMIT_RATE_LIMIT, windowMs = RSVP_SUBMIT_RATE_WINDOW_MS) {
  const now = Date.now();
  const entry = rateBuckets.get(key);

  if (!entry || now >= entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (entry.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return Response.json(
      { error: "Muitas tentativas. Aguarde um minuto e tente novamente." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      },
    );
  }

  entry.count += 1;
  return null;
}

export async function readStrictJsonObject(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    throw new PublicApiError(415, "Não foi possível processar a confirmação. Verifique os dados e tente novamente.");
  }

  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    throw new PublicApiError(400, "Não foi possível processar a confirmação. Verifique os dados e tente novamente.");
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new PublicApiError(400, "Não foi possível processar a confirmação. Verifique os dados e tente novamente.");
  }

  return parsed as Record<string, unknown>;
}
