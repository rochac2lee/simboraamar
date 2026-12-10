import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { json } from "@/server/http";
import { deleteRsvpResponse, listRsvpResponses } from "@/server/rsvp";

export const Route = createFileRoute("/api/admin/rsvp-responses/$id")({
  server: {
    handlers: {
      DELETE: async ({ request, params }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;

        const id = Number(params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return json({ error: "ID inválido" }, { status: 400 });
        }

        const deleted = await deleteRsvpResponse(id);
        if (!deleted) {
          return json({ error: "Resposta não encontrada" }, { status: 404 });
        }

        const rsvpResponses = await listRsvpResponses();
        return json({ ok: true, rsvpResponses });
      },
    },
  },
});
