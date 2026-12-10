import { createFileRoute } from "@tanstack/react-router";
import { createAdminSession, sessionCookieHeader, verifyAdminLogin } from "@/server/auth";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await readJson<{ email?: string; password?: string }>(request);
        if (!verifyAdminLogin(body.email ?? "", body.password ?? "")) {
          return json({ error: "Senha incorreta" }, { status: 401 });
        }
        const session = await createAdminSession();
        return json(
          { ok: true },
          {
            headers: {
              "Set-Cookie": sessionCookieHeader(session.id, session.expiresAt),
            },
          },
        );
      },
    },
  },
});
