import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { deleteMessage, getAdminMessages, updateMessageStatus } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/messages")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const messages = await getAdminMessages();
        return json({ messages });
      },
      PATCH: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ id?: number; status?: "approved" | "rejected" | "pending"; deleteId?: number }>(request);
        if (body.deleteId) {
          await deleteMessage(body.deleteId);
        } else if (body.id && body.status) {
          await updateMessageStatus(body.id, body.status);
        } else {
          return json({ error: "Dados inválidos" }, { status: 400 });
        }
        const messages = await getAdminMessages();
        return json({ messages });
      },
    },
  },
});
