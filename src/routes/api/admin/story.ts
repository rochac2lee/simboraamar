import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getWeddingContent, replaceOrderedItems } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/story")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ chapters: Array<{ year: string; title: string; description: string }> }>(request);
        await replaceOrderedItems(
          "story_chapters",
          body.chapters.map((item) => ({ year_label: item.year, title: item.title, description: item.description })),
          ["year_label", "title", "description"],
        );
        const content = await getWeddingContent(true);
        return json({ storyChapters: content?.storyChapters ?? [] });
      },
    },
  },
});
