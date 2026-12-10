import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getWeddingContent, reorderFaq } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/faq")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ items: Array<{ question: string; answer: string }> }>(request);
        await reorderFaq(body.items);
        const content = await getWeddingContent(true);
        return json({ faq: content?.faq ?? [] });
      },
    },
  },
});
