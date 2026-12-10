import { createIsomorphicFn } from "@tanstack/react-start";
import type { WeddingContent } from "@/lib/wedding-types";
import { fetchWeddingContent } from "@/lib/wedding-api";

function publicWeddingPayload(content: WeddingContent): WeddingContent {
  return { ...content, travelItems: [] };
}

export const weddingContentQueryFn = createIsomorphicFn()
  .server(async () => {
    const { getWeddingContent } = await import("@/server/content");
    const content = await getWeddingContent();
    if (!content) throw new Error("Conteúdo indisponível");
    return publicWeddingPayload(content);
  })
  .client(async () => fetchWeddingContent());
