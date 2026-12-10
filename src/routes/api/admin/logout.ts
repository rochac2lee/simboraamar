import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookieHeader, destroyAdminSession, parseCookies, getSessionCookieName } from "@/server/auth";
import { json } from "@/server/http";

export const Route = createFileRoute("/api/admin/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const cookies = parseCookies(request.headers.get("cookie"));
        const sessionId = cookies[getSessionCookieName()];
        if (sessionId) await destroyAdminSession(sessionId);
        return json(
          { ok: true },
          {
            headers: {
              "Set-Cookie": clearSessionCookieHeader(),
            },
          },
        );
      },
    },
  },
});
