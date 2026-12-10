import { createFileRoute } from "@tanstack/react-router";
import { getWeddingContent } from "@/server/content";
import { json } from "@/server/http";

export const Route = createFileRoute("/api/wedding")({
  server: {
    handlers: {
      GET: async () => {
        const content = await getWeddingContent();
        if (!content) return json({ error: "Conteúdo indisponível" }, { status: 404 });
        return json({ ...content, travelItems: [] });
      },
    },
  },
});
