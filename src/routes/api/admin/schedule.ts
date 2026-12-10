import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getWeddingContent, replaceOrderedItems } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/schedule")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ items: Array<{ time: string; title: string; description: string }> }>(request);
        await replaceOrderedItems(
          "schedule_items",
          body.items.map((item) => ({
            time_label: item.time,
            title: item.title,
            description: item.description,
          })),
          ["time_label", "title", "description"],
        );
        const content = await getWeddingContent(true);
        return json({ schedule: content?.schedule ?? [] });
      },
    },
  },
});
