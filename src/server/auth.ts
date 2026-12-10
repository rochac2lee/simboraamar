import { randomBytes } from "node:crypto";
import { query } from "./db";

const SESSION_COOKIE = "wedding_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function getSessionCookieName() {
  return SESSION_COOKIE;
}

export async function createAdminSession() {
  const id = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await query("INSERT INTO admin_sessions (id, expires_at) VALUES ($1, $2)", [id, expiresAt.toISOString()]);
  return { id, expiresAt };
}

export async function destroyAdminSession(sessionId: string) {
  await query("DELETE FROM admin_sessions WHERE id = $1", [sessionId]);
}

export async function isValidAdminSession(sessionId: string | undefined | null) {
  if (!sessionId) return false;
  const result = await query<{ expires_at: Date }>(
    "SELECT expires_at FROM admin_sessions WHERE id = $1 AND expires_at > NOW()",
    [sessionId],
  );
  return Boolean(result.rowCount);
}

const ADMIN_EMAILS = new Set([
  "cleberlee.rocha@gmail.com",
  "mendesyan03@gmail.com",
]);

function verifyAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return password === expected;
}

export function verifyAdminLogin(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  if (!ADMIN_EMAILS.has(normalized)) return false;
  return verifyAdminPassword(password);
}

export function parseCookies(header: string | null) {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (!key) continue;
    cookies[key] = decodeURIComponent(rest.join("="));
  }
  return cookies;
}

function secureCookieSuffix() {
  const raw = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (raw === "1" || raw === "true" || raw === "yes") return "; Secure";
  return "";
}

export function sessionCookieHeader(sessionId: string, expiresAt: Date) {
  return `${SESSION_COOKIE}=${encodeURIComponent(sessionId)}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}${secureCookieSuffix()}`;
}

export function clearSessionCookieHeader() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureCookieSuffix()}`;
}

export async function requireAdmin(request: Request) {
  const cookies = parseCookies(request.headers.get("cookie"));
  const sessionId = cookies[SESSION_COOKIE];
  const valid = await isValidAdminSession(sessionId);
  if (!valid) {
    return Response.json({ error: "Não autorizado" }, { status: 401 });
  }
  return null;
}
