import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getAdminMessages, getAdminStats, getWeddingContent, updateSettings } from "@/server/content";
import { listRsvpResponses } from "@/server/rsvp";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/content")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const [content, stats, messages, rsvpResponses] = await Promise.all([
          getWeddingContent(true),
          getAdminStats(),
          getAdminMessages(),
          listRsvpResponses(),
        ]);
        return json({ content, stats, messages, rsvpResponses });
      },
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ settings?: Record<string, unknown> }>(request);
        if (body.settings) await updateSettings(body.settings);
        const content = await getWeddingContent(true);
        return json({ content });
      },
    },
  },
});
