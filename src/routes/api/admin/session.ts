import { createFileRoute } from "@tanstack/react-router";
import { getSessionCookieName, isValidAdminSession, parseCookies } from "@/server/auth";
import { json } from "@/server/http";

export const Route = createFileRoute("/api/admin/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cookies = parseCookies(request.headers.get("cookie"));
        const valid = await isValidAdminSession(cookies[getSessionCookieName()]);
        return json({ authenticated: valid });
      },
    },
  },
});
