import { createFileRoute } from "@tanstack/react-router";
import { createMessage, getWeddingContent } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/messages")({
  server: {
    handlers: {
      GET: async () => {
        const content = await getWeddingContent();
        return json(content?.messages ?? []);
      },
      POST: async ({ request }) => {
        const body = await readJson<{ author?: string; text?: string }>(request);
        const author = body.author?.trim() ?? "";
        const text = body.text?.trim() ?? "";
        if (author.length < 2 || text.length < 5) {
          return json({ error: "Dados inválidos" }, { status: 400 });
        }
        const id = await createMessage(author, text);
        return json({ id, status: "pending" }, { status: 201 });
      },
    },
  },
});
